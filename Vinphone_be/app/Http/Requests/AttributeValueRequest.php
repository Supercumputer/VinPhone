<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AttributeValueRequest extends FormRequest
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
        $attributeValueId = $this->route('attributevalue');

        // Rules cho tạo mới (POST)
        if ($this->isMethod('post')) {
            return [
                'name'         => 'required|string|max:255|unique:attribute_values,name',
                'slug'         => 'nullable|string|max:255|unique:attribute_values,slug',
                'attribute_id' => 'required|exists:attributes,id',
                'description'  => 'nullable|string|max:500'
            ];
        }

        // Rules cho cập nhật (PUT hoặc PATCH)
        return [
            'name'         => 'sometimes|string|max:255|unique:attribute_values,name,' . $attributeValueId,
            'slug'         => 'nullable|string|max:255|unique:attribute_values,slug,' . $attributeValueId,
            'attribute_id' => 'sometimes|exists:attributes,id',
            'description'  => 'nullable|string|max:500'
        ];
    }
}
