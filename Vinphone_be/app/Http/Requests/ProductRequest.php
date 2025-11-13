<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductRequest extends FormRequest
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
        $productId = $this->route('product');

        $rules = [
            'name'                      => 'required|string|max:255|unique:products,name,' . $productId,
            'description'               => 'nullable|string',
            'short_description'         => 'nullable|string',
            'img_path'                  => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'albums'                    => 'nullable|array',
            'albums.*'                  => 'image|mimes:jpeg,png,jpg,gif,webp|max:2048', // Mỗi ảnh album phải là file hợp lệ
            'price'                     => 'nullable|numeric|min:0',
            'sale_price'                => 'nullable|numeric|min:0',
            'sale_percent'              => 'nullable|numeric|min:0|max:100',
            'sku'                       => 'nullable|string|max:255|unique:products,sku,' . $productId,
            'categorie_ids'             => 'nullable|array', // Phải là một mảng
            'categorie_ids.*'           => 'exists:categories,id', // Mỗi phần tử trong mảng phải tồn tại trong bảng categories
            'brand_id'                  => 'nullable|exists:brands,id',
            'tags'                      => 'nullable|array',
            'tags.*'                    => 'exists:tags,id',
            'tagsNew'                   => 'nullable|array',
            'specs'                     => 'nullable|array',
            'active'                    => 'required|in:0,1',
            'variants'                  => 'nullable|array',
            'stock'                     => 'nullable|integer|min:0',
            'type'                      => 'required|in:simple,variable',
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
