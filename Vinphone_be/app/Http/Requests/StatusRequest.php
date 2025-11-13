<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StatusRequest extends FormRequest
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
        $statusId = $this->route('status');
        
        $rules = [
            'name'        => 'required|string|max:255|unique:brands,name,' .  $statusId,
            'descriptions' => 'nullable|string|max:500',
           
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
