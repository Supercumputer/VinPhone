<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AttributeRequest extends FormRequest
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
        $attributeTd = $this->route('attribute');

        $rules = [
            'name'        => 'required|string|max:255|unique:attributes,name,' . $attributeTd,
            'slug'        => 'nullable|string|max:255|unique:attributes,slug,' . $attributeTd,
            'description' => 'nullable|string|max:500',
            'priority'    => 'integer|nullable|min:1',
            'active'      => 'integer|nullable|in:0,1',
        ];

        if ($this->isMethod('patch')) {
            // Với PATCH, không bắt buộc tất cả trường
            foreach ($rules as $key => $rule) {
                $rules[$key] = str_replace('required|', '', $rule); // Loại bỏ required
            }
        }

        return $rules;
    }
}
