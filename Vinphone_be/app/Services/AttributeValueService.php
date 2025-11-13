<?php

namespace App\Services;

use App\Models\AttributeValue;
use Illuminate\Support\Str;

class AttributeValueService
{
    public function getAttributes($attributeId, $filters = [], $perPage)
    {
        $attributeValues = AttributeValue::with('attribute')
            ->where('attribute_id', $attributeId);

        if (!empty($filters['name'])) {
            $attributeValues->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $attributeValues->where('description', 'like', '%' . $filters['description'] . '%');
        }

        return $attributeValues->paginate($perPage);
    }

    public function createAttribute(array $data)
    {
        $data['slug'] = $data['slug'] ?? Str::slug($data['name']);
        return AttributeValue::create($data);
    }
    public function updateAttribute(AttributeValue $attributeValue, array $data)
    {
        if (!isset($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }
        $attributeValue->update($data);
        return $attributeValue;
    }
    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteAttribute($id)
    {
        $attributeValue = AttributeValue::find($id);
        if (!$attributeValue) {
            return false; // Không tìm thấy
        }
        $attributeValue->delete(); // Xóa mềm
        return true;
    }

    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteAttribute($id)
    {
        $attributeValue = AttributeValue::withTrashed()->find($id);
        if (!$attributeValue) {
            return false;
        }

        $attributeValue->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    public function forceDeleteAttributeByIds(array $ids)
    {
        $attributeValues = AttributeValue::withTrashed()->whereIn('id', $ids)->get();
        if ($attributeValues->isEmpty()) {
            return false;
        }
        return AttributeValue::withTrashed()->whereIn('id', $ids)->forceDelete();
    }

    // Khôi phục thương hiệu
    public function restore($id)
    {
        $attributeValue = AttributeValue::withTrashed()->find($id);
        if (!$attributeValue) {
            return false;
        }
        return $attributeValue->restore(); // Khôi phục dữ liệu
    }

    public function restoreAttributeByIds(array $ids)
    {
        return AttributeValue::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deleteAttributeByIds(array $ids)
    {
        return AttributeValue::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    public function getAllTrash($filters = [], $perPage)
    {
        $attributeValues = AttributeValue::onlyTrashed();

        if (!empty($filters['name'])) {
            $attributeValues->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $attributeValues->where('description', 'like', '%' . $filters['description'] . '%');
        }

        return $attributeValues->paginate($perPage);
    }
}
