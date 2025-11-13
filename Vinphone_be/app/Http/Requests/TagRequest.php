<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TagRequest extends FormRequest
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
        $tagId = $this->route('tag');
        $rules = [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('tags', 'name')->where(function ($query) {
                    return $query->where('type', $this->input('type'));
                })->ignore($tagId),
            ],
            'type' => 'required|in:product,post',
        ];

        if ($this->isMethod('patch')) {
            // Với PATCH, không bắt buộc tất cả trường
            foreach ($rules as $key => $rule) {
                if (is_array($rule)) {
                    $rules[$key] = array_map(function ($r) {
                        return str_replace('required', '', $r);
                    }, array_filter($rule, 'is_string'));
                    if ($key === 'name') {
                        // Giữ Rule::unique nguyên vẹn
                        $rules[$key][] = Rule::unique('tags', 'name')->where(function ($query) {
                            return $query->where('type', $this->input('type'));
                        })->ignore($tagId);
                    }
                } else {
                    $rules[$key] = str_replace('required|', '', $rule);
                }
            }
        }

        return $rules;
    }

    public function messages(): array
{
    return [
        'type.in' => 'Loại thẻ phải là "Sản phẩm" hoặc "Bài viết".',
    ];
}
}