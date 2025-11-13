<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class CartCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {

        return [
            'current_page' => $this->currentPage(),
            'per_page'     => $this->perPage(),
            'total'        => $this->total(),  // Sử dụng total() nếu bạn dùng phân trang
            'carts'        => $this->collection->map(function ($cart) {
                return [
                    'key'          => $cart->cart_id,  // ID chính
                    'cart_id'      => $cart->cart_id,
                    'user_id'      => $cart->user_id,  // Sửa lại cho đúng với Model
                    'quantity'    => $cart->quantity,
                    'created_at'   => $cart->created_at->format('Y-m-d H:i:s'),
                    'updated_at'   => $cart->updated_at->format('Y-m-d H:i:s'),
                ];
            }),
        ];
    }
}
