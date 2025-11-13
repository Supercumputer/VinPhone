<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Resources\ReturnRequestResource;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\ReturnImage;
use App\Models\ReturnRequest;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class ReturnRequestController extends Controller
{
    // Danh sách yêu cầu trả hàng
    public function index(Request $request)
    {
        $query = ReturnRequest::with(['user', 'order', 'orderDetail'])
            ->filter($request->only('status', 'return_code', 'date_from', 'date_to', 'product_name', 'user_name', 'return_method'))
            ->latest();

        $returns = $query->paginate($request->get('per_page', 10));

        return ReturnRequestResource::collection($returns);
    }

    public function getUserReturnRequests(Request $request)
    {
        // Lấy thông tin người dùng từ token
        $user = $request->user(); // Giả sử token đã được xác thực và trả về user

        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Tạo query để lấy danh sách yêu cầu hoàn trả
        $query = ReturnRequest::with(['user', 'order', 'orderDetail'])
            ->where('user_id', $user->id) // Lọc theo user_id từ token
            ->filter($request->only('status', 'return_code', 'date_from', 'date_to', 'product_name', 'user_name', 'return_method'))
            ->latest();

        // Phân trang kết quả
        $returns = $query->paginate($request->get('per_page', 10));

        // Trả về dữ liệu dưới dạng resource collection
        return ReturnRequestResource::collection($returns);
    }

    public function submitReturnRequest(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'order_detail_id' => [
                'required',
                'exists:order_details,id',
                Rule::exists('order_details', 'id')->where('order_id', $request->order_id)
            ],
            'reason' => [
                'required',
                Rule::in(ReturnRequest::getReasons())
            ],
            'quantity' => 'required|integer|min:1', // Yêu cầu số lượng, model sẽ kiểm tra thêm
            'return_method' => [
                'required',
                Rule::in(ReturnRequest::getReturnMethods())
            ],
            'description' => 'nullable|string|max:500',
            'images.*' => 'nullable|image|max:2048',
        ]);

        $order = Order::with('statuses')->findOrFail($validated['order_id']);

        // Kiểm tra trạng thái giao hàng
        if (!$order->isDelivered()) {
            return response()->json(['error' => 'Chỉ được yêu cầu trả hàng khi đơn ở trạng thái "Đã giao hàng"'], 400);
        }

        // Kiểm tra thời hạn 7 ngày
        $deliveredStatus = $order->statusHistory()
            ->where('status_id', 4)
            ->latest('order_status.created_at')
            ->first();

        if (!$deliveredStatus || now()->diffInDays($deliveredStatus->pivot->created_at) > 7) {
            return response()->json(['error' => 'Quá thời hạn 7 ngày để trả hàng'], 400);
        }

        // Kiểm tra xem sản phẩm đã được yêu cầu hoàn trả chưa
        $existingReturn = ReturnRequest::where('order_detail_id', $validated['order_detail_id'])->first();
        if ($existingReturn) {
            return response()->json([
                'error' => 'Sản phẩm này đã được yêu cầu hoàn trả trước đó',
                'is_returned' => false,
                'existing_return' => [
                    'id' => $existingReturn->id,
                    'status' => $existingReturn->status,
                    'created_at' => $existingReturn->created_at,
                ]
            ], 400);
        }

        // Tạo đơn trả hàng
        $returnRequest = DB::transaction(function () use ($validated, $request) {
            $return = ReturnRequest::create([
                'order_id' => $validated['order_id'],
                'order_detail_id' => $validated['order_detail_id'],
                'user_id' => auth()->id(),
                'quantity' => $validated['quantity'], // Số lượng từ request, model sẽ kiểm tra
                'return_method' => $validated['return_method'],
                'reason' => $validated['reason'],
                'description' => $validated['description'],
                'status' => ReturnRequest::STATUS_PENDING
            ]);

            // Nếu có ảnh đính kèm
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $image) {
                    $path = $image->store('returns/' . $return->return_code, 'public');

                    ReturnImage::create([
                        'return_request_id' => $return->id,
                        'image_path' => $path,
                    ]);
                }
            }

            return $return;
        });

        return response()->json([
            'message' => 'Gửi yêu cầu trả hàng thành công',
            'is_returned' => true,
            'data' => new ReturnRequestResource($returnRequest->load('images'))
        ], 201);
    }

    // Tạo yêu cầu hoàn trả bởi admin
    public function createAdminReturnRequest(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'order_detail_id' => [
                'required',
                'exists:order_details,id',
                Rule::exists('order_details', 'id')->where('order_id', $request->order_id)
            ],
            'reason' => [
                'required',
                Rule::in(ReturnRequest::getReasons())
            ],
            'quantity' => 'required|integer|min:1', // Yêu cầu số lượng, model sẽ kiểm tra thêm
            'return_method' => [
                'required',
                Rule::in(ReturnRequest::getReturnMethods())
            ],
            'description' => 'nullable|string|max:500',
            'images.*' => 'nullable|image|max:2048',
        ]);

        $order = Order::with('statuses')->findOrFail($validated['order_id']);

        // Kiểm tra trạng thái giao hàng
        if (!$order->isDelivered()) {
            return response()->json(['error' => 'Chỉ được yêu cầu trả hàng khi đơn ở trạng thái "Đã giao hàng"'], 400);
        }

        // Kiểm tra thời hạn 7 ngày
        $deliveredStatus = $order->statusHistory()
            ->where('status_id', 4)
            ->latest('order_status.created_at')
            ->first();

        if (!$deliveredStatus || now()->diffInDays($deliveredStatus->pivot->created_at) > 7) {
            return response()->json(['error' => 'Quá thời hạn 7 ngày để trả hàng'], 400);
        }

        // Kiểm tra xem sản phẩm đã được yêu cầu hoàn trả chưa
        $existingReturn = ReturnRequest::where('order_detail_id', $validated['order_detail_id'])->first();
        if ($existingReturn) {
            return response()->json([
                'error' => 'Sản phẩm này đã được yêu cầu hoàn trả trước đó',
                'is_returned' => false,
                'existing_return' => [
                    'id' => $existingReturn->id,
                    'status' => $existingReturn->status,
                    'created_at' => $existingReturn->created_at,
                ]
            ], 400);
        }

        // Tạo đơn trả hàng
        $returnRequest = DB::transaction(function () use ($validated, $request) {
            $return = ReturnRequest::create([
                'order_id' => $validated['order_id'],
                'order_detail_id' => $validated['order_detail_id'],
                'user_id' => auth()->id(),
                'quantity' => $validated['quantity'], // Số lượng từ request, model sẽ kiểm tra
                'return_method' => $validated['return_method'],
                'reason' => $validated['reason'],
                'status' => ReturnRequest::STATUS_APPROVED
            ]);

            // Nếu có ảnh đính kèm
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $image) {
                    $path = $image->store('returns/' . $return->return_code, 'public');

                    ReturnImage::create([
                        'return_request_id' => $return->id,
                        'image_path' => $path,
                    ]);
                }
            }

            return $return;
        });

        // Gửi email sau khi tạo yêu cầu trả hàng
        try {
            $order = Order::with('user')->find($validated['order_id']);
            $userEmail = $order->user_email ?? $order->user->email ?? null;
            $userName = optional($order->user)->name ?? $order->user_name ?? 'Quý khách';
        
            Log::info("Chuẩn bị gửi email xác nhận hoàn trả", [
                'order_id' => $order->id,
                'user_email' => $userEmail,
                'user_name' => $userName,
            ]);
        
            if ($userEmail) {
                $subject = 'Yêu cầu hoàn trả đơn hàng đã được tạo';
            
                $content = "Kính gửi {$userName},\n\n" .
                    "Chúng tôi xin thông báo rằng yêu cầu hoàn trả sản phẩm cho đơn hàng của bạn đã được tạo bởi Admin. Dưới đây là thông tin chi tiết:\n\n" .
                    "- Mã đơn hàng: #{$order->id}\n" .
                    "- Lý do hoàn trả: " . $this->formatReason($validated['reason']) . "\n" .
                    "- Số lượng sản phẩm: {$validated['quantity']}\n" .
                    "- Phương thức hoàn trả: " . $this->formatReturnMethod($validated['return_method']) . "\n" .
                    "- Ngày yêu cầu: " . now()->format('d/m/Y H:i') . "\n\n" .
                    "Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất để hướng dẫn quy trình tiếp theo.\n\n" .
                    "Nếu bạn có bất kỳ thắc mắc hoặc cần hỗ trợ thêm, vui lòng liên hệ với chúng tôi qua thông tin trên website.\n\n" ;
            
                $emailItems = [
                    [
                        'email' => $userEmail,
                        'subject' => $subject,
                        'content' => $content,
                        'userName' => $userName,
                    ]
                ];
        
                app(\App\Services\EmailService::class)->sendPersonalizedEmails($emailItems);
            } else {
                Log::warning("Không tìm thấy email để gửi xác nhận hoàn trả", [
                    'order_id' => $order->id,
                    'user_id' => optional($order->user)->id,
                ]);
            }
        } catch (\Exception $e) {
            Log::error("Lỗi khi gửi email xác nhận hoàn trả: " . $e->getMessage(), [
                'return_id' => $returnRequest->id ?? null,
                'trace' => $e->getTraceAsString(),
            ]);
        }

        return response()->json([
            'message' => 'Gửi yêu cầu trả hàng thành công',
            'is_returned' => true,
            'data' => new ReturnRequestResource($returnRequest->load('images'))
        ], 201);

        
    }

    protected function formatReason($reason)
{
    $reasons = [
        'product_defect' => 'Sản phẩm lỗi',
        'wrong_item' => 'Gửi sai sản phẩm',
        'not_as_described' => 'Sản phẩm không như mô tả',
        'change_of_mind' => 'Thay đổi ý định',
    ];
    return $reasons[$reason] ?? $reason;
}

protected function formatReturnMethod($method)
{
    $methods = [
        'in_store' => 'Trả hàng tại cửa hàng',
        'shipped' => 'Gửi trả qua vận chuyển',
    ];
    return $methods[$method] ?? $method;
}
    // Xóa yêu cầu trả hàng
    public function cancel($id, Request $request)
    {
        $returnRequest = ReturnRequest::where('user_id', auth()->id())
            ->where('status', ReturnRequest::STATUS_PENDING)
            ->findOrFail($id);

        DB::transaction(function () use ($returnRequest) {
            $returnRequest->images()->delete();
            $returnRequest->delete();
        });

        return response()->json([
            'message' => 'Yêu cầu trả hàng đã được xóa thành công. Bạn có thể tạo yêu cầu mới nếu cần.'
        ]);
    }

    // Xem chi tiết đơn trả hàng
    public function show($id)
    {
        $returnRequest = ReturnRequest::with([
            'order:id,tracking_number,final_price,payment_method,created_at,user_name,user_email,user_phone,user_address',
            'orderDetail:id,product_id,total_price,meta_data',
            'images:id,return_request_id,image_path',
            'statusHistories:id,return_request_id,status,changed_by,changed_by_name,changed_by_email,changed_by_avatar,note,changed_at',
            'user:id,name',
            'processedBy:id,name',
        ])->findOrFail($id);

        return response()->json([
            'data' => $returnRequest
        ]);
    }

    // Cập nhật trạng thái
    public function updateStatus(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'status' => ['required', Rule::in([
                    ReturnRequest::STATUS_APPROVED,
                    ReturnRequest::STATUS_REJECTED,
                    ReturnRequest::STATUS_REFUNDED,
                ])],
                'refund_amount' => 'nullable|numeric|min:0',
                'refund_method' => 'nullable|in:bank_transfer,cash',
                'admin_note' => 'nullable|string|max:500',
            ]);

            $returnRequest = ReturnRequest::findOrFail($id);

            // Kiểm tra nếu trạng thái không thay đổi
            if ($returnRequest->status === $validated['status']) {
                Log::info('Update Return Status: No change in status', [
                    'id' => $id,
                    'status' => $validated['status'],
                ]);
                return response()->json([
                    'message' => 'Trạng thái không thay đổi',
                    'data' => $returnRequest
                ]);
            }

            $emailService = app(\App\Services\EmailService::class);

            if ($validated['status'] === ReturnRequest::STATUS_APPROVED) {
                if ($returnRequest->status !== ReturnRequest::STATUS_PENDING) {
                    return response()->json([
                        'error' => 'Chỉ có thể duyệt đơn ở trạng thái pending'
                    ], 400);
                }

                $returnRequest->update([
                    'status' => ReturnRequest::STATUS_APPROVED,
                    'processed_by' => auth()->id(),
                    'admin_note' => $validated['admin_note'],
                    'approved_at' => now(),
                ]);

                $emailService->sendReturnRequestStatusEmail($returnRequest, ReturnRequest::STATUS_APPROVED);
            } elseif ($validated['status'] === ReturnRequest::STATUS_REJECTED) {
                // if ($returnRequest->status !== ReturnRequest::STATUS_PENDING) {
                //     return response()->json([
                //         'error' => 'Chỉ có thể từ chối đơn ở trạng thái pending'
                //     ], 400);
                // }

                $returnRequest->update([
                    'status' => ReturnRequest::STATUS_REJECTED,
                    'admin_note' => $validated['admin_note'],
                    'processed_by' => auth()->id(),
                ]);

                $emailService->sendReturnRequestStatusEmail($returnRequest, ReturnRequest::STATUS_REJECTED);
            } elseif ($validated['status'] === ReturnRequest::STATUS_REFUNDED) {
                if ($returnRequest->status !== ReturnRequest::STATUS_APPROVED) {
                    return response()->json([
                        'error' => 'Chỉ có thể xác nhận hoàn tiền khi đơn đã được duyệt'
                    ], 400);
                }

                $returnRequest->update([
                    'status' => ReturnRequest::STATUS_REFUNDED,
                    'processed_by' => auth()->id(),
                    'refund_amount' => $validated['refund_amount'],
                    'refund_method' => $validated['refund_method'],
                    'admin_note' => $validated['admin_note'],
                    'refunded_at' => now(),
                ]);

                $emailService->sendReturnRequestStatusEmail($returnRequest, ReturnRequest::STATUS_REFUNDED);
            }

            // Gửi sự kiện Pusher
            $eventData = [
                'action' => 'status_updated',
                'return_id' => $returnRequest->id,
                'status' => $returnRequest->status,
            ];
            broadcast(new EntityUpdated('return_requests', 'status', $eventData));
            Log::info('Update Return Status: Success', $eventData);

            return response()->json([
                'message' => 'Cập nhật trạng thái thành công',
                'data' => $returnRequest
            ]);
        } catch (\Exception $e) {
            Log::error('Update Return Status: Failed', [
                'id' => $id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json([
                'error' => 'Đã xảy ra lỗi khi cập nhật trạng thái'
            ], 500);
        }
    }

    public function checkReturnStatus(Request $request, $orderId)
    {
        try {
            // Lấy đơn hàng cùng chi tiết đơn hàng
            $order = Order::with('orderDetails')->findOrFail($orderId);

            // Kiểm tra thời gian hoàn trả (7 ngày)
            $updatedAt = new \DateTime($order->updated_at);
            $currentDate = new \DateTime();
            $diff = $currentDate->diff($updatedAt);
            $withinReturnPeriod = $diff->days <= 7;

            // Lấy chi tiết đơn hàng và thông tin hoàn trả
            $orderDetails = $order->orderDetails->map(function ($detail) use ($withinReturnPeriod) {
                // Tìm yêu cầu hoàn trả liên quan đến chi tiết đơn hàng
                $returnRequest = ReturnRequest::where('order_detail_id', $detail->id)->first();

                return [
                    'order_detail_id' => $detail->id,
                    'product_id' => $detail->product_id,
                    'product_variant_id' => $detail->product_variant_id,
                    'quantity' => $detail->quantity,
                    'is_returned' => !is_null($returnRequest),
                    'can_return' => is_null($returnRequest) && $detail->status_id !== 5 && $withinReturnPeriod,
                    'return_status' => $returnRequest ? $returnRequest->status : null,
                    'return_quantity' => $returnRequest ? $returnRequest->quantity : null,
                    'return_reason' => $returnRequest ? $returnRequest->reason : null,
                    'refund_amount' => $returnRequest ? $returnRequest->refund_amount : null,
                    'refund_method' => $returnRequest ? $returnRequest->return_method : null,
                    'return_description' => $returnRequest ? $returnRequest->description : null,
                    'admin_note' => $returnRequest ? $returnRequest->admin_note : null,
                    'approved_at' => $returnRequest ? $returnRequest->approved_at : null,
                    'refunded_at' => $returnRequest ? $returnRequest->refunded_at : null,
                ];
            });

            return response()->json([
                'success' => true,
                'order_id' => $orderId,
                'within_return_period' => $withinReturnPeriod,
                'order_details' => $orderDetails,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Không thể kiểm tra trạng thái hoàn trả: ' . $e->getMessage(),
            ], 500);
        }
    }
}
