<?php

namespace App\Http\Requests;

use App\Models\Banner;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BannerRequest extends FormRequest
{
    /**
     * Xác định xem người dùng có được phép thực hiện yêu cầu này không.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Xác định các quy tắc validation cho request.
     */
    public function rules(): array
    {
        $now = Carbon::today()->toDateString();
        $active = $this->input('active');
        $banner = Banner::find($this->route('banner')); // Lấy ID của banner nếu đang cập nhật

        // Kiểm tra nếu banner đang từ `active = 0` chuyển sang `active = 1`
        $isReactivating = ($banner && $banner->active == 0 && $active == 1);

        $rules = [
            'title' => 'nullable|string|max:255',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'link' => 'required|url',
            'position' => 'required',
            Rule::in(array_keys(Banner::getPositions())),
            'priority' => 'required|integer|min:1',
            // 'start_date' => [
            //     'nullable',
            //     'date',
            //     Rule::requiredIf($isReactivating), // Bắt buộc nếu bật lại 
            //     'after_or_equal:today'
            // ], // ✅ Ngày bắt đầu không nhỏ hơn hôm nay
            // 'end_date' => [
            //     'required',
            //     'date',
            //     Rule::requiredIf($isReactivating), // Bắt buộc nếu bật lại
            //     'after_or_equal:start_date'], // ✅ Ngày kết thúc phải >= ngày bắt đầu
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],

            'active' => 'required|in:0,1'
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
