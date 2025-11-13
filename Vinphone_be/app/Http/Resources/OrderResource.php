<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'user_name'         => $this->user_name,
            'user_email'        => $this->user_email,
            'user_phone'        => $this->user_phone,
            'voucher_code'      => $this->voucher_code,
            'total_price'       => $this->total_price,
            'discount_code'     => $this->discount_code,
            'discount_value'    => $this->discount_value,
            'discount_type'     => $this->discount_type,
            'payment_method'    => $this->payment_method,
            'payment_status'    => $this->payment_status,
            'tracking_number'   => $this->tracking_number,
            'final_price'       => $this->final_price,
            'note'              => $this->note,
            'user_address'      => $this->user_address,
            'product_count'     => $this->product_count,
            'status'            => StatusResource::collection($this->whenLoaded('statuses')),
            'user'              => new UserResource($this->whenLoaded('user')),
            'created_at'        => optional($this->created_at)->format('Y-m-d H:i:s'),
            'updated_at'        => optional($this->updated_at)->format('Y-m-d H:i:s'),

        ];
    }
}
