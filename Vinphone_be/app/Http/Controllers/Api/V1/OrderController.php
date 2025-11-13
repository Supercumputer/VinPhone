<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\OrderRequest;
use App\Http\Requests\OrderUpdateRequest;
use App\Http\Resources\OrderCollection;
use App\Models\Order;
use App\Models\OrderStatus;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Status;
use App\Models\User;
use App\Models\Voucher;
use App\Services\EmailService;
use App\Services\OrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{

    protected $orderService;
    protected $emailService;
    protected $trackingNumber;

    public function __construct(OrderService $orderService, EmailService $emailService)
    {
        $this->orderService = $orderService;
        $this->emailService = $emailService;
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['id','user_id', 'user_name', 'note', 'user_email', 'user_phone', 'user_address', 'status_id', 'created_from', 'created_to', 'tracking_number']);


        $orders = $this->orderService->getOrders($filters, $per_page);
        // return $orders;
        return response()->json([
            'success' => true,
            'data' => new OrderCollection(resource: $orders)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function create()
    {
        // Lấy danh sách người dùng
        $users = User::pluck('name', 'id')->all();

        // Lấy danh sách trạng thái từ bảng `statuses`, KHÔNG phải `order_statuses`
        $statuses = Status::pluck('name', 'id')->all();

        // Lấy danh sách sản phẩm
        $products = Product::select('id', 'name', 'price')->get();

        // Lấy danh sách mã giảm giá (nếu có)
        $vouchers = Voucher::select('id', 'code', 'discount_value')->get();

        // Lấy danh sách biến thể sản phẩm kèm tên sản phẩm gốc
        $productVariants = ProductVariant::with('product:id,name')
            ->select('id', 'product_id', 'name', 'price')
            ->get()
            ->map(function ($variant) {
                return [
                    'id' => $variant->id,
                    'product_id' => $variant->product_id,
                    'product_name' => $variant->product?->name ?? 'Không xác định', // Xử lý lỗi nếu thiếu sản phẩm
                    'variant_name' => $variant->name,
                    'price' => $variant->price,
                ];
            });

        dd($productVariants);

        return response()->json([
            'success' => true,
            'data' => [
                'users' => $users,
                'statuses' => $statuses, // Đúng bảng status
                'products' => $products,
                'product_variants' => $productVariants,
                'vouchers' => $vouchers, // Mã giảm giá
            ]
        ]);
    }

    public function processOrder($tracking_number)
    {
        $order = Order::where('tracking_number', $tracking_number)
            ->with(['orderDetails.product', 'orderDetails.productVariant'])
            ->first();

        if (!$order) {
            return response()->json(['message' => 'Đơn hàng không tồn tại'], 404);
        }

        // Gửi email
        $this->emailService->sendOrderShippedEmail($order);

        return response()->json(['message' => 'Email xác nhận đã được gửi']);
    }

    /**
     * Display the specified resource.
     */
    // public function show(string $id)
    // {
    //     // $order = Order::with('orderDetails')->findOrFail($id);
    //     // $order = Order::with(['orderDetails', 'statuses'])->findOrFail($id);

    //     $order = Order::with([
    //         'orderDetails',
    //         'voucher', // Thêm voucher vào đây
    //         'statuses' => function ($query) {
    //             $query->latest('order_status.created_at')->limit(1); // Chỉ lấy trạng thái mới nhất
    //         }
    //     ])->findOrFail($id);

    //     return response()->json([
    //         'success' => true,
    //         'data' => $order
    //     ], 200);
    // }

    public function show(string $id)
    {
        $order = Order::with([
            'orderDetails.product',       // Lấy thông tin sản phẩm
            'orderDetails.productVariant', // Lấy thông tin biến thể sản phẩm
            'voucher',
            'statuses' => function ($query) {
                $query->latest('order_status.created_at')->limit(1);
            }
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $order
        ], 200);
    }




    public function getHistory($orderId)
    {
        $history = $this->orderService->getStatusHistoryByOrderId($orderId);

        return response()->json([
            'success' => true,
            'data' => $history
        ]);
    }



    /**
     * Update the specified resource in storage.
     */



    public function updateOrderStatus(OrderUpdateRequest $request)
    {
        // Gọi service để cập nhật trạng thái đơn hàng
        $updateOrderStatus = $this->orderService->updateOrderStatus($request->tracking_number, $request->validated());

        return response()->json([
            'success' => $updateOrderStatus['success'],
            'message' => $updateOrderStatus['message']
        ]);
    }

    public function updateOrderStatusUser(OrderUpdateRequest $request)
    {
        // Gọi service để cập nhật trạng thái đơn hàng
        $updateOrderStatusUser = $this->orderService->updateOrderStatusUser($request->tracking_number, $request->validated());

        return response()->json([
            'success' => $updateOrderStatusUser['success'],
            'message' => $updateOrderStatusUser['message']
        ]);
    }






    public function removeOrderErr($tracking_number)
    {

        $result = $this->orderService->removeOrderErr($tracking_number);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function createOrder(Request $request)
    {
        $data = $request->all();
        $result = $this->orderService->createOrder($data);

        // Nếu trong $result có 'success' => false (lỗi từ service)
        // if (!$result || (isset($result['success']) && $result['success'] === false)) {
        //     return response()->json([
        //         'success' => false,
        //         'message' => $result['message'] ?? 'Tạo đơn hàng thất bại',
        //     ], 500);
        // }

        // // Truy vấn lại Order
        // $order = Order::find($result['order_id']);
        // $trackingNumber = $result['tracking_number'] ?? uniqid('TRACK_');

        // $this->emailService->sendOrderShippedEmail($order, $trackingNumber);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
            'data' => $result,
            // 'tracking_number' => $trackingNumber,
            // 'order' => $order
        ], 200);
    }

    public function rollbackOrderFals(Request $request){
        $data = $request->all();

        $result = $this->orderService->rollbackOrderFal($data);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
        ], 200);
    }

    public function trackOrder($trackingNumber)
    {
        $order = Order::with(['statuses', 'orderDetails'])
            ->where('tracking_number', $trackingNumber)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => [
                'order' => $order,
                'current_status' => $order->statuses->last() // Trạng thái mới nhất
            ]
        ]);
    }

    public function getOrderByTrackingNumber($tracking_number)
    {
        $result = $this->orderService->getOrderByTrackingNumber($tracking_number);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
            'data' => $result['data'],
        ], 200);
    }
}
