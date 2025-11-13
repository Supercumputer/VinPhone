<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VoucherRequest extends FormRequest
{
    /**
     * Xác định quyền truy cập.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Quy tắc kiểm tra.
     */
    public function rules(): array
    {
        $voucherId = $this->route('voucher');

        $rules = [
            'code' => [
                'required',
                'string',
                'max:255',
                Rule::unique('vouchers', 'code')->ignore($voucherId),
            ],
            'discount_type' => ['required', 'in:percent,fixed'],
            'discount_value' => ['required', 'numeric', 'min:0'],
            'min_order_value' => ['nullable', 'numeric', 'min:0'],
            // 'start_date' => ['required', 'date'],
            // 'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],

            'max_usage' => ['required', 'integer', 'min:1'],
            'usage_per_user' => ['required', 'integer', 'min:1', 'lte:max_usage'],
            'is_active' => ['required', 'boolean'],
            'created_by' => ['nullable', 'exists:users,id'],
            'updated_by' => ['nullable', 'exists:users,id'],
             'max_discount' => 'nullable|numeric|min:0',
        ];

        // Nếu là PATCH (update), không bắt buộc tất cả các trường
        if ($this->isMethod('patch')) {
            foreach ($rules as $key => $rule) {
                $rules[$key] = array_filter($rule, fn($r) => $r !== 'required');
            }
        }

        return $rules;
    }

    /**
     * Tùy chỉnh thông báo lỗi.
     */
    public function messages(): array
    {
        return [
            'code.required' => 'Mã voucher không được để trống.',
            'code.unique' => 'Mã voucher đã tồn tại.',
            'discount_type.in' => 'Loại giảm giá không hợp lệ.',
            'discount_value.min' => 'Giá trị giảm giá phải lớn hơn hoặc bằng 0.',
            'min_order_value.min' => 'Giá trị đơn hàng tối thiểu phải lớn hơn hoặc bằng 0.',
            'end_date.after_or_equal' => 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.',
            'max_usage.min' => 'Số lần sử dụng tối đa phải lớn hơn hoặc bằng 1.',
            'usage_per_user.lte' => 'Số lần sử dụng mỗi người không được lớn hơn số lần sử dụng tối đa.',
            'used_count.lte' => 'Số lần đã sử dụng không được lớn hơn số lần sử dụng tối đa.',
            'is_active.boolean' => 'Trạng thái không hợp lệ.',
        ];
    }
}
