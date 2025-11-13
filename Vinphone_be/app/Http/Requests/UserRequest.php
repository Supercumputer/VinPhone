<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UserRequest extends FormRequest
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
        $userId = $this->route('user');

        $rules = [
            'name'                  => 'required|string|max:255',
            'email'                 => 'required|email|max:255|unique:users,email,' . $userId,
            'phone'                 => 'required|string|max:22|regex:/^\+?[0-9\s-]*$/|unique:users,phone,' . $userId,
            'password'              => 'required|string|min:6|max:255',
            'avatar'                => 'nullable|image|mimes:jpg,png,jpeg,gif,webp|max:2048',
            'gender'                => 'nullable|in:male,female,other',
            'birthday'              => 'nullable|date|before:today',
            'active'                => 'required|boolean',
            'deactivation_reason'   => 'nullable|in:spam,inappropriate_language,policy_violation,other',
            'google_id'             => 'nullable|string|max:255',
            'deleted_at'            => 'nullable|date|before:today',
        ];

        if (in_array($this->method(), ['PATCH', 'PUT'])) {
            foreach ($rules as $key => $rule) {
                $rules[$key] = str_replace(['required|', '|required'], '', $rule); // Loại bỏ cả trường hợp có hoặc không có pipe
            }
        }
        return $rules;
    }

    /**
     * Tùy chỉnh thông báo lỗi
     */
    public function messages(): array
    {
        return [
            'phone.regex' => 'Số điện thoại chỉ được chứa số, dấu +, khoảng trắng hoặc dấu gạch ngang.',
            'phone.max' => 'Số điện thoại không được vượt quá 22 ký tự.',
            'phone.unique' => 'Số điện thoại đã được sử dụng.',
        ];
    }
}
