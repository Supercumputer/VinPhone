<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PermissionRequest extends FormRequest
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
        $permissionId = $this->route('permission');

        $rules = [
            'name'                      => 'required|string|max:255|unique:permissions,name,' . $permissionId,
            'display_name'              => 'required|string|max:255',
        ];

        if (in_array($this->method(), ['PATCH', 'PUT'])) {
            foreach ($rules as $key => $rule) {
                $rules[$key] = str_replace(['required|', '|required'], '', $rule); // Loại bỏ cả trường hợp có hoặc không có pipe
            }
        }

        return $rules;
    }
}
