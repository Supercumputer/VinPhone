<?php

namespace App\Services;

use App\Events\EntityUpdated;
use App\Jobs\CancelOrderAfterDelay;
use App\Jobs\MarkOrderAsCompletedAfterDelay;
use App\Models\Album;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\OrderStatus;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Status;
use App\Models\VoucherOrder;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use App\Services\VoucherService;

class OrderService
{

    protected $voucherService;

    public function __construct(VoucherService $voucherService)
    {
        $this->voucherService = $voucherService; // Inject VoucherService
    }

    public function getOrders($filters, $perPage)
    {

        // return $filters;

        $orders = Order::with(['statuses', 'user'])
            ->withCount('orderDetails as product_count');
        if (!empty($filters['id'])) {
            $orders->where('id', $filters['id']);
        }


        if (!empty($filters['user_id'])) {
            $orders->where('user_id', $filters['user_id']);
        }

        if (!empty($filters['user_name'])) {
            $orders->where('user_name', 'like', '%' . $filters['user_name'] . '%');
        }

        if (!empty($filters['note'])) {
            $orders->where('note', 'like', '%' . $filters['note'] . '%');
        }

        if (!empty($filters['user_email'])) {
            $orders->where('user_email', 'like', '%' . $filters['user_email'] . '%');
        }

        if (!empty($filters['user_phone'])) {
            $orders->where('user_phone', 'like', '%' . $filters['user_phone'] . '%');
        }

        if (!empty($filters['user_address'])) {
            $orders->where('user_address', 'like', '%' . $filters['user_address'] . '%');
        }

        if (!empty($filters['status_id'])) {
            $orders->whereHas('statuses', function ($query) use ($filters) {
                $query->where('id', $filters['status_id']);
            });
        }
        if (!empty($filters['created_from'])) {
            $orders->whereDate('created_at', '>=', $filters['created_from']);
        }

        if (!empty($filters['created_to'])) {
            $orders->whereDate('created_at', '<=', $filters['created_to']);
        }

        if (!empty($filters['tracking_number'])) {
            $orders->where('tracking_number', 'like', '%' . $filters['tracking_number'] . '%');
        }



        $orders->orderBy('id', 'desc');

        return $orders->paginate($perPage);
    }


    public function createOrder(array $data)
    {

        try {
            return DB::transaction(function () use ($data) {
                $tracking = 'VP_ORD_' . now()->format('YmdHis') . uniqid();

                // 1️⃣ Kiểm tra và áp dụng voucher nếu có
                if (!empty($data['voucher_code'])) {
                    // Gọi VoucherService để xử lý voucher
                    $voucher = $this->voucherService->applyVoucher($data['voucher_code']);
                    // Cập nhật thông tin voucher vào order
                    $data['voucher_id'] = $voucher->id;
                    $data['voucher_value'] = $voucher->discount_value;
                }

                // 2️⃣ Tạo đơn hàng
                $order = Order::create([
                    'user_id' => Arr::get($data, 'user_id'),
                    'tracking_number' => $tracking,
                    'user_name' => $data['user_name'],
                    'user_email' => !empty($data['user_email']) ? $data['user_email'] : null,
                    'user_phone' => $data['user_phone'],
                    'user_address' => $data['user_address'],
                    'voucher_id' => Arr::get($data, 'voucher_id', null),
                    'voucher_code' => Arr::get($data, 'voucher_code', null),
                    'voucher_value' => Arr::get($data, 'voucher_value', null),
                    'voucher_type' => Arr::get($data, 'voucher_type', null),
                    'payment_method' => $data['payment_method'],
                    'payment_status' => $data['payment_status'],
                    'total_price' => $data['total_price'],
                    'final_price' => $data['final_price'],
                    'note' => Arr::get($data, 'note'),
                ]);

                // 3️⃣ Thêm chi tiết đơn hàng + Cập nhật số lượng sản phẩm
                foreach ($data['order_details'] as $detail) {
                    $isSimple = $detail['product']['type'] == 'simple';
                    $product = $detail['product'];
                    $variant = $detail['productVariant'] ?? null;

                    $price = $isSimple
                        ? getDiscountedPrice($product['price'], $product['sale_percent'], $product['sale_price'])
                        : getDiscountedPrice($variant['price'], $variant['sale_percent'], $variant['sale_price']);

                    // Xử lý thuộc tính của biến thể
                    $attributes = $variant && isset($variant['attribute_values'])
                        ? array_map(function ($attr) {
                            return [
                                'id' => $attr['id'],
                                'name' => $attr['name'],
                                'slug' => $attr['slug'],
                                'description' => $attr['description'],
                            ];
                        }, $variant['attribute_values'])
                        : [];

                    OrderDetail::create([
                        'order_id' => $order->id,
                        'product_id' => $detail['product_id'],
                        'product_variant_id' => $detail['product_variant_id'] ?? null,
                        'price' => $price,
                        'quantity' => $detail['quantity'],
                        'total_price' => $price * $detail['quantity'],
                        'meta_data' => json_encode([
                            'product' => Arr::only($product, ['id', 'sku','name', 'slug', 'price', 'img_path', 'brand', 'sale_price', 'sale_percent', 'short_description', 'categories', 'type', 'created_at']),
                            'product_variant' => $variant ? [
                                'id' => $variant['id'],
                                'price' => $variant['price'],
                                'sku' => $variant['sku'],
                                'attributes' => $attributes, // Thêm thuộc tính
                            ] : null,
                        ]),
                    ]);

                    // Cập nhật số lượng sản phẩm
                    if ($isSimple) {
                        $productModel = Product::find($detail['product_id']);
                        if ($productModel && $productModel->stock >= $detail['quantity']) {
                            $productModel->decrement('stock', $detail['quantity']);
                        } else {
                            throw new \Exception("Sản phẩm {$productModel->name} không đủ hàng.");
                        }
                    } else {
                        $variantModel = ProductVariant::find($detail['product_variant_id']);
                        if ($variantModel && $variantModel->stock >= $detail['quantity']) {
                            $variantModel->decrement('stock', $detail['quantity']);
                        } else {
                            throw new \Exception("Biến thể {$variantModel->name} không đủ hàng.");
                        }
                    }
                }

                // 4️⃣ Ghi nhận trạng thái đơn hàng
                OrderStatus::create([
                    'order_id' => $order->id,
                    'status_id' => 1, // "Chờ xác nhận"
                    'created_at' => now(),
                    'changed_by' => null,
                ]);

                if ($data['payment_method'] == 'vnp') {
                    CancelOrderAfterDelay::dispatch($order->id)->delay(now()->addMinutes(20));
                }

                return [
                    'success' => true,
                    'message' => 'Tạo đơn hàng thành công',
                    'order_id' => $order->id,
                    'tracking_number' => $order->tracking_number,
                ];
            });
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    // public function createOrder(array $data)
    // {
    //     // return $data;
    //     try {
    //         return DB::transaction(function () use ($data) {
    //             $tracking = 'VP_ORD_' . now()->format('YmdHis') . uniqid();

    //             // 1️⃣ Tạo đơn hàng
    //             $order = Order::create([
    //                 'user_id' => Arr::get($data, 'user_id'),
    //                 'tracking_number' => $tracking,
    //                 'user_name' => $data['user_name'],
    //                 'user_email' => $data['user_email'],
    //                 'user_phone' => $data['user_phone'],
    //                 'user_address' => $data['user_address'],
    //                 'voucher_id' => Arr::get($data, 'voucher_id', null),
    //                 'voucher_code' => Arr::get($data, 'voucher_code', null),
    //                 'voucher_value' => Arr::get($data, 'voucher_value', null),
    //                 'voucher_type' => Arr::get($data, 'voucher_type', null),
    //                 'payment_method' => $data['payment_method'],
    //                 'payment_status' => $data['payment_status'],
    //                 'total_price' => $data['total_price'],
    //                 'final_price' => $data['final_price'],
    //                 'note' => Arr::get($data, 'note'),
    //             ]);

    //             // 2️⃣ Thêm chi tiết đơn hàng
    //             foreach ($data['order_details'] as $detail) {
    //                 $isSimple = $detail['product']['type'] == 'simple';
    //                 $product = $detail['product'];
    //                 $variant = $detail['productVariant'] ?? null;

    //                 $price = $isSimple
    //                     ? getDiscountedPrice($product['price'], $product['sale_percent'], $product['sale_price'])
    //                     : getDiscountedPrice($variant['price'], $variant['sale_percent'], $variant['sale_price']);

    //                 OrderDetail::create([
    //                     'order_id' => $order->id,
    //                     'product_id' => $detail['product_id'],
    //                     'product_variant_id' => $detail['product_variant_id'] ?? null,
    //                     'price' => $price,
    //                     'quantity' => $detail['quantity'],
    //                     'total_price' => $price * $detail['quantity'],
    //                     'meta_data' => json_encode([
    //                         'product' => Arr::only($product, ['id', 'name', 'price', 'img_path']),
    //                         'product_variant' => $variant ? Arr::only($variant, ['id', 'name', 'price', 'sku']) : null,
    //                     ]),
    //                 ]);
    //             }

    //             // 4️⃣ Ghi nhận trạng thái ban đầu của đơn hàng
    //             OrderStatus::create([
    //                 'order_id' => $order->id,
    //                 'status_id' => 1, // "Chờ xác nhận"
    //                 'created_at' => now(),
    //                 'changed_by' => null,
    //             ]);

    //             return [
    //                 'order_id' => $order->id,
    //                 'tracking_number' => $order->tracking_number,
    //             ];
    //         });
    //     } catch (\Exception $e) {
    //         return [
    //             'success' => false,
    //             'message' => $e->getMessage(),
    //         ];
    //     }
    // }

    public function removeOrderErr($tracking_number)
    {
        try {
            $order = Order::where('tracking_number', $tracking_number)->first();

            if (!$order) {
                return [
                    'success' => false,
                    'message' => 'Đơn hàng không tồn tại',
                ];
            }

            // Xóa tất cả các chi tiết đơn hàng liên quan
            OrderDetail::where('order_id', $order->id)->delete();

            // Xóa trạng thái đơn hàng
            OrderStatus::where('order_id', $order->id)->delete();

            // Xóa đơn hàng
            $order->delete();

            return [
                'success' => true,
                'message' => 'Xóa đơn hàng thành công',
            ];
        } catch (\Throwable $th) {
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra khi xóa đơn hàng: ' . $th->getMessage(),
            ];
        }
    }

    public function rollbackOrderFal($data)
    {
        DB::beginTransaction();
        try {
            $errors = [];

            $listOrder = Order::with(['orderDetails' => function ($query) {
                $query->select('id', 'order_id', 'product_id', 'product_variant_id', 'quantity');
            }])->whereIn('id', $data)->get();

            foreach ($listOrder as $order) {
                $statusOrder = OrderStatus::where('order_id', $order->id)
                    ->orderBy('created_at', 'desc')
                    ->first();

                if ($statusOrder->status_id == 5 || ($order->payment_status == 'unpaid' && $order->payment_method == 'vnp' && $statusOrder->status_id == 1)) {
                    $order->orderDetails->each(function ($item) use (&$errors) {
                        if (!empty($item->product_variant_id)) {
                            $variant = ProductVariant::find($item->product_variant_id);
                            if ($variant) {
                                $variant->increment('stock', $item->quantity);
                            } else {
                                $errors[] = "Không tìm thấy biến thể ID: {$item->product_variant_id} (sản phẩm ID: {$item->product_id})";
                            }
                        } else {
                            $product = Product::find($item->product_id);
                            if ($product) {
                                $product->increment('stock', $item->quantity);
                            } else {
                                $errors[] = "Không tìm thấy sản phẩm ID: {$item->product_id}";
                            }
                        }
                    });

                    // Nếu không có lỗi, mới xóa
                    if (empty($errors)) {
                        OrderDetail::where('order_id', $order->id)->delete();
                        OrderStatus::where('order_id', $order->id)->delete();
                        $order->delete();
                    }
                }
            }

            if (!empty($errors)) {
                DB::rollBack();
                return [
                    'success' => false,
                    'message' => 'Có lỗi khi rollback đơn hàng',
                    'errors' => $errors
                ];
            }

            DB::commit();

            return [
                'success' => true,
                'message' => 'Rollback đơn hàng thành công'
            ];
        } catch (\Throwable $th) {
            DB::rollBack();
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $th->getMessage()
            ];
        }
    }


    public function updateOrderStatus(string $trackingNumber, array $data)
    {
        return DB::transaction(function () use ($trackingNumber, $data) {
            // Tìm đơn hàng theo tracking_number
            $order = Order::with('orderDetails')->where('tracking_number', $trackingNumber)->first();

            if (!$order) {
                return [
                    'success' => false,
                    'message' => 'Không tìm thấy đơn hàng với tracking_number này!'
                ];
            }

            // Lấy trạng thái gần nhất của đơn hàng từ bảng order_status
            $currentStatus = OrderStatus::where('order_id', $order->id)
                ->orderBy('created_at', 'desc')
                ->first();

            // Nếu không có trạng thái nào, cho phép cập nhật (đơn hàng mới)
            if (!$currentStatus) {
                $currentStatus = (object) ['status_id' => 0]; // Giả sử trạng thái 0 là trạng thái chưa xác định
            }

            // Kiểm tra xem trạng thái cũ có thể chuyển sang trạng thái mới hay không
            if ($data['status_id'] <= $currentStatus->status_id) {
                return [
                    'success' => false,
                    'message' => 'Trạng thái không thể quay lại trạng thái trước đó!'
                ];
            }

            // Kiểm tra xem status_id có hợp lệ không
            if (!Status::where('id', $data['status_id'])->exists()) {
                return [
                    'success' => false,
                    'message' => 'Trạng thái không hợp lệ!'
                ];
            }

            // ❌ Nếu đang ở trạng thái 3 hoặc 4 → không cho chuyển sang trạng thái 5 (hủy)
            if ($data['status_id'] == 5 && in_array($currentStatus->status_id, [3, 4])) {
                return [
                    'success' => false,
                    'message' => 'Không thể hủy đơn hàng khi đơn hàng đã được giao hoặc đang giao!'
                ];
            }

            // Chặn nếu cố hoàn thành khi chưa giao
            if ($data['status_id'] == 6) {
                if (!in_array($currentStatus->status_id, [3, 4])) {
                    return [
                        'success' => false,
                        'message' => 'Không thể hoàn thành đơn hàng khi chưa được giao hàng!'
                    ];
                }
            }

            if ($data['status_id'] == 5) {
                $order->orderDetails->each(function ($item) {
                    if (!empty($item->product_variant_id)) {
                        $variant = ProductVariant::find($item->product_variant_id);
                        if ($variant) {
                            $variant->increment('stock', $item->quantity);
                        }
                    } else {
                        $product = Product::find($item->product_id);
                        if ($product) {
                            $product->increment('stock', $item->quantity);
                        }
                    }
                });
            }

            // Lưu lịch sử thay đổi trạng thái vào bảng order_status
            $newStatus = OrderStatus::create([
                'order_id' => $order->id,
                'status_id' => $data['status_id'],
                'changed_by' => Auth::id(),
                'created_at' => now(),
            ]);
            // ✅ Nếu trạng thái đơn hàng là 4 → chuyển payment_status thành 'paid'
            if ($data['status_id'] == 4) {
                $order->payment_status = 'paid';
                $order->save();

                MarkOrderAsCompletedAfterDelay::dispatch($order->id)->delay(now()->addDays(7));
                // MarkOrderAsCompletedAfterDelay::dispatch($order->id)->delay(now()->addMinute(1));

            }

            event(new EntityUpdated(
                'orders',
                'updated',
                [
                    'id' => $order->id,
                    'tracking_number' => $order->tracking_number,
                    'status_id' => $newStatus->status_id,
                    'status_name' => $newStatus->status->name,
                    'changed_at' => $newStatus->created_at,
                    'action' => 'status_update'
                ]
            ));
            return [
                'success' => true,
                'message' => 'Cập nhật trạng thái đơn hàng thành công!',
                'new_status' => $newStatus
            ];
        });
    }


    public function updateOrderStatusUser(string $trackingNumber, array $data)
    {
        return DB::transaction(function () use ($trackingNumber, $data) {
            // Tìm đơn hàng theo tracking_number
            $order = Order::with('orderDetails')->where('tracking_number', $trackingNumber)->first();

            if (!$order) {
                return [
                    'success' => false,
                    'message' => 'Không tìm thấy đơn hàng với tracking_number này!'
                ];
            }

            // Lấy trạng thái gần nhất của đơn hàng từ bảng order_status
            $currentStatus = OrderStatus::where('order_id', $order->id)
                ->orderBy('created_at', 'desc')
                ->first();

            // Nếu không có trạng thái nào, gán mặc định
            if (!$currentStatus) {
                $currentStatus = (object) ['status_id' => 0];
            }

            // Kiểm tra status_id hợp lệ (chỉ cho phép 5 hoặc 6)
            if (!in_array($data['status_id'], [5, 6])) {
                return [
                    'success' => false,
                    'message' => 'Trạng thái không hợp lệ! Chỉ có thể hủy hoặc hoàn thành đơn hàng.'
                ];
            }

            // Kiểm tra xem status_id có tồn tại trong bảng Status
            if (!Status::where('id', $data['status_id'])->exists()) {
                return [
                    'success' => false,
                    'message' => 'Trạng thái không hợp lệ!'
                ];
            }

            // Kiểm tra logic trạng thái dựa trên giao diện
            if ($data['status_id'] == 5 && !in_array($currentStatus->status_id, [1, 2])) {
                return [
                    'success' => false,
                    'message' => 'Không thể hủy đơn hàng ở trạng thái hiện tại!'
                ];
            }

            if ($data['status_id'] == 6 && $currentStatus->status_id != 4) {
                return [
                    'success' => false,
                    'message' => 'Không thể hoàn thành đơn hàng ở trạng thái hiện tại!'
                ];
            }

            $order->orderDetails->each(function ($item) {
                if (!empty($item->product_variant_id)) {
                    $variant = ProductVariant::find($item->product_variant_id);
                    if ($variant) {
                        $variant->increment('stock', $item->quantity);
                    }
                } else {
                    $product = Product::find($item->product_id);
                    if ($product) {
                        $product->increment('stock', $item->quantity);
                    }
                }
            });

            // Lưu lịch sử thay đổi trạng thái vào bảng order_status
            $newStatus = OrderStatus::create([
                'order_id' => $order->id,
                'status_id' => $data['status_id'],
                'changed_by' => Auth::id(),
                'created_at' => now(),
            ]);

            // Kích hoạt sự kiện EntityUpdated
            event(new EntityUpdated(
                'orders',
                'updated',
                [
                    'id' => $order->id,
                    'tracking_number' => $order->tracking_number,
                    'status_id' => $newStatus->status_id,
                    'status_name' => $newStatus->status->name,
                    'changed_at' => $newStatus->created_at,
                    'action' => 'status_update'
                ]
            ));

            return [
                'success' => true,
                'message' => 'Cập nhật trạng thái đơn hàng thành công!',
                'new_status' => $newStatus
            ];
        });
    }

































    public function getOrderByTrackingNumber($trackingNumber)
    {
        try {
            $order = Order::with(['statuses', 'orderDetails.product', 'orderDetails.productVariant'])
                ->where('tracking_number', $trackingNumber)
                ->firstOrFail();

            if ($order) {
                return [
                    'success' => true,
                    'message' => 'Lấy thông tin đơn hàng thành công',
                    'data' => $order
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Không tìm thấy đơn hàng với mã theo dõi này',
                ];
            }
        } catch (\Throwable $th) {
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra khi lấy thông tin đơn hàng: ' . $th->getMessage(),
            ];
        }
    }

    public function getStatusHistoryByOrderId($orderId)
    {
        $history = OrderStatus::with(['status', 'user'])
            ->where('order_id', $orderId)
            ->orderBy('created_at', 'desc')
            ->get();

        return $history->map(function ($item) {
            return [
                'order_id' => $item->order_id,
                'status_name' => $item->status->name ?? 'Không rõ',
                'changed_by' => $item->user ? [
                    'name' => $item->user->name,
                    'email' => $item->user->email,
                    'avatar' => $item->user->avatar ? asset('storage/' . $item->user->avatar) : null,
                ] : 'Hệ thống',
                'changed_by_id' => $item->changed_by,
                'created_at' => $item->created_at,
            ];
        });
    }
}

function getDiscountedPrice($price, $salePercent, $salePrice)
{
    $discountedPrice = $price;

    if (!is_null($salePercent) && $salePercent > 0) {
        $discountedPrice = $price - ($price * $salePercent / 100);
    }

    if (!is_null($salePrice) && $salePrice > 0) {
        $discountedPrice = min($discountedPrice, $salePrice);
    }

    return $discountedPrice;
}
