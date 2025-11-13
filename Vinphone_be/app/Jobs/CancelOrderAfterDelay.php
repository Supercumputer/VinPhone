<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\OrderStatus;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Voucher;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class CancelOrderAfterDelay implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $orderId;

    /**
     * Create a new job instance.
     */
    public function __construct(int $orderId)
    {
        $this->orderId = $orderId;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $order = Order::with(['statuses', 'orderDetails'])->find($this->orderId);

        if ($order) {
            
            // $statusOrder = $order->statuses->sortByDesc('pivot.created_at')->first();

            // Chỉ xóa nếu trạng thái cuối cùng là pending (id = 1)
            if ($order->payment_method == 'vnp' && $order->payment_status == 'unpaid') {

                // Trả hàng về kho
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

                // Xóa dữ liệu đơn hàng
                OrderDetail::where('order_id', $order->id)->delete();
                OrderStatus::where('order_id', $order->id)->delete();
                $order->delete();

                if ($order->voucher_id) {

                    $voucher = Voucher::find($order->voucher_id);
    
                    if ($voucher) {
                        $voucher->decrement('used_count');
    
                        if (!$voucher->isExpired()) {
                            $voucher->update(['is_active' => 1, 'status' => 'active']);
                        }
                    }
                }
            }
        }
    }
}
