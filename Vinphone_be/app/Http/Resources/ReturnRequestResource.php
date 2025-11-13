<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReturnRequestResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'return_code' => $this->return_code,
            'reason' => $this->reason,
            'quantity' => $this->quantity,
            'return_method' => $this->return_method,
            'description' => $this->description,
            'status' => $this->status,
            'refund_amount' => $this->refund_amount,
            'refund_method' => $this->refund_method,
            'admin_note' => $this->admin_note,
            'meta_data' => $this->meta_data,
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
            'order' => [
                'id' => $this->order->id,
                'tracking_number' => $this->order->tracking_number,
            ],
            'order_detail' => [
                'id' => $this->orderDetail->id,
                'order_id' => $this->orderDetail->order_id,
                'product_id' => $this->orderDetail->product_id,
                'product_variant_id' => $this->orderDetail->product_variant_id,
                'quantity' => $this->orderDetail->quantity,
                'price' => $this->orderDetail->price,
                'total_price' => $this->orderDetail->total_price,
                'meta_data' => $this->orderDetail->meta_data,
            ],
            'images' => ReturnImageResource::collection($this->images),
        ];
    }
}
