<?php

namespace App\Services;

use App\Models\Attribute;
use App\Models\AttributeValue;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AttributeService
{
    /**
     * Lấy danh sách Attributes (có thể lọc & phân trang)
     */
    public function getAttributes($filters, $perPage)
    {
        $query = Attribute::query();

        if (!empty($filters['name'])) {
            $query->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $query->where('description', 'like', '%' . $filters['description'] . '%');
        }

        return $query->paginate($perPage);
    }

    /**
     * Tạo mới một Attribute
     */
    public function createAttribute(array $data)
    {
        return DB::transaction(function () use ($data) {
            // Tạo slug
            $data['slug'] = $data['slug'] ?? Str::slug($data['name']);

            // Gán priority
            $data['priority'] = isset($data['priority']) ? $data['priority'] : ((Attribute::max('priority') + 1) ?: 1);

            return Attribute::create($data);
        });
    }

    /**
     * Cập nhật thông tin Attribute
     */
    public function updateAttribute(Attribute $attribute, array $data)
    {
        if (!isset($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        $attribute->update($data);
        return $attribute;
    }

    /**
     * Xóa mềm Attribute và các AttributeValues liên quan
     */
    public function softDeleteAttribute($id)
    {
        return DB::transaction(function () use ($id) {
            $attribute = Attribute::find($id);
            if (!$attribute) {
                return ['success' => false, 'message' => 'Không tìm thấy attribute'];
            }

            // Xóa mềm các giá trị liên quan
            $attribute->attributeValues()->delete();

            // Xóa mềm Attribute
            $attribute->delete();

            return ['success' => true, 'message' => 'Attribute và các giá trị liên quan đã bị xóa mềm'];
        });
    }

    /**
     * Xóa vĩnh viễn Attribute và các AttributeValues liên quan
     */
    public function forceDeleteAttribute($id)
    {
        return DB::transaction(function () use ($id) {
            $attribute = Attribute::withTrashed()->find($id);
            if (!$attribute) {
                return ['success' => false, 'message' => 'Không tìm thấy attribute'];
            }

            // Xóa vĩnh viễn AttributeValues trước
            $attribute->attributeValues()->forceDelete();

            // Xóa vĩnh viễn Attribute
            $attribute->forceDelete();

            return ['success' => true, 'message' => 'Attribute và các giá trị liên quan đã bị xóa vĩnh viễn'];
        });
    }

    /**
     * Xóa mềm nhiều Attribute bằng danh sách ID
     */
    public function deleteAttributeByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Xóa mềm AttributeValues liên quan
            AttributeValue::whereIn('attribute_id', $ids)->delete();

            // Xóa mềm Attribute
            Attribute::whereIn('id', $ids)->delete();

            return ['success' => true, 'message' => 'Các attributes đã được xóa mềm'];
        });
    }

    /**
     * Xóa vĩnh viễn nhiều Attribute bằng danh sách ID
     */
    public function forceDeleteAttributeByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Xóa vĩnh viễn AttributeValues trước
            AttributeValue::withTrashed()->whereIn('attribute_id', $ids)->forceDelete();

            // Xóa vĩnh viễn Attribute
            Attribute::withTrashed()->whereIn('id', $ids)->forceDelete();

            return ['success' => true, 'message' => 'Các attributes đã bị xóa vĩnh viễn'];
        });
    }

    /**
     * Khôi phục Attribute đã xóa mềm
     */
    public function restore($id)
    {
        return DB::transaction(function () use ($id) {
            $attribute = Attribute::withTrashed()->find($id);
            if (!$attribute) {
                return ['success' => false, 'message' => 'Không tìm thấy attribute'];
            }

            // Khôi phục Attribute
            $attribute->restore();

            // Khôi phục các AttributeValues liên quan
            $attribute->attributeValues()->restore();

            return ['success' => true, 'message' => 'Attribute đã được khôi phục'];
        });
    }

    /**
     * Khôi phục nhiều Attribute bằng danh sách ID
     */
    public function restoreAttributeByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Khôi phục AttributeValues trước
            AttributeValue::withTrashed()->whereIn('attribute_id', $ids)->restore();

            // Khôi phục Attribute
            Attribute::withTrashed()->whereIn('id', $ids)->restore();

            return ['success' => true, 'message' => 'Các attributes đã được khôi phục'];
        });
    }

    /**
     * Lấy danh sách Attribute đã bị xóa mềm (dùng để khôi phục)
     */
    public function getAllTrash($filters, $perPage)
    {
        $query = Attribute::onlyTrashed();

        if (!empty($filters['name'])) {
            $query->where('name', 'like', '%' . $filters['name'] . '%');
        }
        if (!empty($filters['description'])) {
            $query->where('description', 'like', '%' . $filters['description'] . '%');
        }

        return $query->paginate($perPage);
    }

    public function getAttributeAndValues()
    {
        $attributes = Attribute::with('attributeValues')->get();

        return $attributes->map(function ($attribute) {
            $values = $attribute->attributeValues->pluck('name')->filter()->toArray(); // Lọc bỏ giá trị rỗng

            if (empty($values)) {
                return null; // Nếu value rỗng, bỏ qua phần tử này
            }

            return [
                'label' => $attribute->name,
                'value' => $values
            ];
        })->filter()->values(); // Loại bỏ null và reset key

    }
}
