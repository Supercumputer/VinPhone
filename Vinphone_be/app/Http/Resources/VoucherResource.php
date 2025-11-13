<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VoucherResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isExpired = $this->isExpired();

        $maxDiscountValue = (float) $this->max_discount;
        $maxDiscountDisplay = ($this->max_discount === null || $maxDiscountValue == 0)
            ? ''
            : number_format($this->max_discount);
        return [
            'id' => $this->id,
            'code' => $this->code,
            'discount_value' => $this->discount_value,
            'discount_type' => $this->discount_type,
            'min_order_value' => $this->min_order_value,
            'start_date' => $this->start_date,
            'end_date' => $this->end_date,
            'max_usage' => $this->max_usage,
            'applies_to' => $this->applies_to,
            'usage_per_user' => $this->usage_per_user,
           'max_discount' => $maxDiscountDisplay,
             'used_count' => $this->used_count,
            'is_active' => $this->is_active,
            'description' => $this->description,
            'is_expired' => $this->is_expired,
           'status' => $this->status,

           //
           'is_editable' => !$isExpired,
            'is_deletable' => true,


        ];

        //
    }
}
