<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class VoucherCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        // return [
        //   'data'=>$this->collection,
        // ];

        return [
            'current_page' => $this->currentPage(),
            'per_page' => $this->perPage(),
            'total' => $this->total(),
            'vouchers' => $this->collection->map(function ($voucher) {
                $maxDiscountValue = (float) $voucher->max_discount;
                // Display "N/A" if max_discount is null or 0
                $maxDiscountDisplay = ($voucher->max_discount === null || $maxDiscountValue == 0)
                    ? ''
                    : number_format($voucher->max_discount); // Format with 2 decimal places
                return [
                    'key' => $voucher->id,
                    'id' => $voucher->id,
                    'code' => $voucher->code,
                    'discount_value' => $voucher->discount_value,
                    'discount_type' => $voucher->discount_type,
                    'max_discount' => $maxDiscountDisplay,
                    'min_order_value' => $voucher->min_order_value,
                    'start_date' => $voucher->start_date,
                    'end_date' => $voucher->end_date,
                    'max_usage' => $voucher->max_usage,
                    'usage_per_user' => $voucher->usage_per_user,
                    'used_count' => $voucher->used_count,
                    'description' => $voucher->description,
                    'is_active' => $voucher->is_active,
                    'is_expired' => $voucher->is_expired,
                    'status' => $voucher->status
                ];
            })
        ];
    }
}
