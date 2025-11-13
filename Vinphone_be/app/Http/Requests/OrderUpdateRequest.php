<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderUpdateRequest extends FormRequest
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
            'status_id' => 'required|integer|exists:statuses,id', // Kiểm tra trạng thái có tồn tại không
            // 'tracking_number' => 'required|exists:orders,tracking_number',
            // 'status_id' => 'required|exists:statuses,id',
            'changed_by' => 'nullable|exists:users,id',
        ];
    }
}
