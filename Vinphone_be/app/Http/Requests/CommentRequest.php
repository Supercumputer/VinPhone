<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CommentRequest extends FormRequest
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
        $rules = [
            'content' => 'required|string',
            'post_id' => 'required|exists:posts,id',
            'active' => 'in:0,1',
            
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
