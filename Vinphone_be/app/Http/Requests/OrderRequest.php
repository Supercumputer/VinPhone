<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $orderId = $this->route('order');

        $rules = [
            'user_id' => 'nullable|exists:users,id',
            'user_name' => 'required|string|max:255',
            'user_email' => 'required|email',
            'user_phone' => 'required|string|max:15',
            'user_address' => 'required|string|max:500',
            'note' => 'nullable|string',

            // Trạng thái đơn hàng (lưu vào bảng trung gian)
            'status_id' => 'nullable|array',
            'status_id.*' => 'exists:statuses,id',

            // Thông tin vận chuyển (tùy bạn có dùng không)
            'shipper_name' => 'nullable|string|max:255',
            'shipper_phone' => 'nullable|string|max:15',
            'shipper_email' => 'nullable|email',

            // Thanh toán
            'payment_method' => 'required|string|max:50',
            'payment_status' => 'required|string|max:50',

            // Giá trị đơn hàng
            'total_price' => 'required|numeric|min:0',
            'voucher_id' => 'nullable|integer|exists:vouchers,id',
            'voucher_code' => 'nullable|string|exists:vouchers,code',
            'voucher_value' => 'nullable|numeric|min:0',
            'voucher_type' => 'nullable|integer',
            'shipping_fee' => 'nullable|numeric|min:0',
            'tracking_number' => 'nullable|string|max:255|unique:orders,tracking_number,' . $orderId,
            'final_price' => 'required|numeric|min:0',

            // Danh sách sản phẩm trong đơn hàng
            'order_details' => 'required|array',
            'order_details.*.product_id' => 'required|integer|exists:products,id',
            'order_details.*.product_variant_id' => 'nullable|integer|exists:product_variants,id',
            'order_details.*.price' => 'required|numeric',
            'order_details.*.quantity' => 'required|integer|min:1',
            'order_details.*.product_name' => 'required|string',
            'order_details.*.total_price' => 'required|numeric',
        ];

        // Nếu là PATCH (update), bỏ required cho mềm
        if ($this->isMethod('patch')) {
            foreach ($rules as $key => $rule) {
                if (is_string($rule)) {
                    $rules[$key] = str_replace('required|', '', $rule);
                    $rules[$key] = str_replace('required', '', $rules[$key]);
                }
            }
        }

        return $rules;
    }
}
