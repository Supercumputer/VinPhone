<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductUpdateRequest extends FormRequest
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
        $productId = $this->route('id');

        $rules = [
            'name'                      => 'required|string|max:255|unique:products,name,' . $productId,
            'sku'                       => 'required|string|max:255|unique:products,sku,' . $productId,
            'description'               => 'nullable|string',
            'short_description'         => 'nullable|string',
            'img_path'                  => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'categorie_ids'             => 'nullable|array', // Phải là một mảng
            'categorie_ids.*'           => 'exists:categories,id', // Mỗi phần tử trong mảng phải tồn tại trong bảng categories
            'brand_id'                  => 'nullable|exists:brands,id',
            'tags'                      => 'nullable|array',
            'tags.*'                    => 'exists:tags,id',
            'specs'                     => 'nullable|array',
            'active'                    => 'required|in:0,1',
            'type'                      => 'required|in:simple,variable',
            'delete_albums'             => 'nullable|array',
            'delete_albums.*'           => 'exists:albums,id',
            'tagsNew'                   => 'nullable|array',
        ];

        if ($this->get('type') === 'simple') {
            $rules['albums']            = 'nullable|array';
            $rules['albums.*']          = 'image|mimes:jpeg,png,jpg,gif,webp|max:2048';
            $rules['price']             = 'required|numeric|min:0';
            $rules['sale_price']        = 'nullable|numeric|min:0';
            $rules['sale_percent']      = 'nullable|numeric|min:0|max:100';
            $rules['stock']             = 'required|integer|min:0';
        } else {
            $rules['variants']          = 'required|array';
        }

        return $rules;
    }
}
