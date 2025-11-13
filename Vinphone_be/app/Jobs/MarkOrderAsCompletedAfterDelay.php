<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\OrderStatus;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;


class MarkOrderAsCompletedAfterDelay implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $orderId;

    public function __construct(int $orderId)
    {
        $this->orderId = $orderId;
    }

    public function handle(): void
    {
        $order = Order::find($this->orderId);

        if ($order) {
            $findStatus = OrderStatus::where('order_id', $this->orderId)
                ->latest('created_at')
                ->first();

            if ($findStatus && $findStatus->status_id == 4) {

                // Cập nhật trạng thái đơn hàng
                OrderStatus::create([
                    'status_id' => 6, // Trạng thái "Hoàn thành"
                    'order_id' => $this->orderId,
                    'created_at' => now(),
                    'changed_by' => null, // ID của người thay đổi trạng thái (có thể là admin)
                ]);
            }
        }
    }
}
