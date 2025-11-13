<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PostRequest extends FormRequest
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
        $postId = $this->route('post');

        $rules = [
           'title' => 'required|string|max:255|unique:posts,title,' . $postId,
            'content' => 'required|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'post_category_id' => 'nullable|exists:post_categories,id',
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
            'active' => 'in:0,1',
            'tagsNew' => 'nullable|array',
            'tagsNew.*' => 'string|max:255',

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
