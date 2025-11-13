<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SearchProductByCategoriesRequest extends FormRequest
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
        return [
            'categorie_ids' => 'required|array',
            'categorie_ids.*' => 'integer|exists:categories,id',// Danh mục phải tồn tại trong bảng categories
        ];
    }

    protected function prepareForValidation()
    {
        // 🛠 Ép kiểu dữ liệu, đảm bảo `categorie_ids` luôn là mảng
        if (!is_array($this->categorie_ids)) {
            $this->merge([
                'categorie_ids' => explode(',', $this->categorie_ids)
            ]);
        }
    }

}
