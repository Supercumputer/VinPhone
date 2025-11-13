<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReturnRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'order_detail_id' => 'required|exists:order_details,id',
            'reason' => 'required|in:Sản phẩm bị lỗi,Giao sai sản phẩm,Không đúng như mô tả,Đổi ý / không muốn mua nữa',
            'refund_method' => 'required|in:Chuyển khoản,Tiền mặt',
            'description' => 'nullable|string|max:2000',
            'images.*' => 'nullable|image|max:2048',
        ];
    }
}
