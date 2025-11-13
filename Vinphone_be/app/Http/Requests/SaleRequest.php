<?php

namespace App\Http\Requests;

use App\Models\ProductVariant;
use App\Models\Sale;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaleRequest extends FormRequest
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
        $now = Carbon::today()->toDateString();
        $active = $this->input('active');
        $sale = Sale::find($this->route('sale')); // Lấy ID của sale nếu đang cập nhật

        // Kiểm tra nếu sale đang từ `active = 0` chuyển sang `active = 1`
        $isReactivating = ($sale && $sale->active == 0 && $active == 1);

        $rules = [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'start_time' => [
                'nullable',
                'date',
                // Rule::requiredIf($isReactivating), // Nếu kích hoạt lại thì bắt buộc nhập ngày bắt đầu
                // 'after_or_equal:today'
            ], // ✅ Ngày bắt đầu không nhỏ hơn hôm nay
            'end_time' => [
                'nullable',
                'date',
                // 'after_or_equal:start_date'
            ], // ✅ Ngày kết thúc phải >= ngày bắt đầu
            'active' => 'required|in:0,1',
            // 'product_id' => [
            //     'nullable',
            //     'array',
            //     'min:1',
            // ],
            // 'product_id.*' => [
            //     'exists:products,id',
            // ],
            // 'product_variant_id' => [
            //     'nullable',
            //     'array',
            //     'min:1',
            // ],
            // 'product_variant_id.*' => 'exists:product_variants,id',

            // 'discount_value' => 'required|numeric|min:0',
            // 'discount_type' => 'required|in:percent,fixed',
        ];

        if ($this->isMethod('patch')) {
            foreach ($rules as $key => $rule) {
                if (is_string($rule)) {
                    // Loại bỏ 'required|' nếu có, nhưng giữ lại các quy tắc khác
                    $rules[$key] = str_replace('required|', '', $rule);
                    $rules[$key] = str_replace('required', '', $rules[$key]); // Tránh trường hợp chỉ có 'required'
                } elseif (is_array($rule)) {
                    // Nếu là mảng (ví dụ chứa Rule::in()), thì loại bỏ 'required'
                    $rules[$key] = array_filter($rule, function ($r) {
                        return $r !== 'required';
                    });
                }
            }
        }

        return $rules;
    }

    /**
     * Thông báo lỗi tùy chỉnh cho validation.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tên chương trình sale là bắt buộc.',
            'name.max' => 'Tên không được vượt quá 255 ký tự.',
            'description.max' => 'Mô tả không được vượt quá 1000 ký tự.',
            'start_time.required' => 'Thời gian bắt đầu là bắt buộc.',
            'start_time.date' => 'Thời gian bắt đầu phải là một ngày hợp lệ.',
            'start_time.after_or_equal' => 'Thời gian bắt đầu phải từ hôm nay trở đi.',
            'end_time.date' => 'Thời gian kết thúc phải là một ngày hợp lệ.',
            'end_time.after_or_equal' => 'Thời gian kết thúc phải lớn hơn hoặc bằng thời gian bắt đầu.',
            'active.required' => 'Trạng thái hoạt động là bắt buộc.',
            'active.in' => 'Trạng thái hoạt động phải là 0 hoặc 1.',
        ];
    }

    /**
     * Xử lý dữ liệu trước khi validation.
     */
    protected function prepareForValidation()
    {
        if ($this->has('active')) {
            $this->merge([
                'active' => (int) $this->active, // Chuyển về số nguyên 0 hoặc 1
            ]);
        }
    }
}
