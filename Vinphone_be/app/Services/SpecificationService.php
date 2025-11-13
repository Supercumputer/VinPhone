<?php

namespace App\Services;

use App\Models\ProductSpecification;
use App\Models\Specification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

// class SpecificationService
// {
//     /**
//      * Lấy danh sách Specifications (có thể lọc & phân trang)
//      */
//     public function getSpecifications($filters, $perPage)
//     {
//         $query = Specification::query();

//         if (!empty($filters['name'])) {
//             $query->where('name', 'like', '%' . $filters['name'] . '%');
//         }

//         if (!empty($filters['description'])) {
//             $query->where('description', 'like', '%' . $filters['description'] . '%');
//         }

//         return $query->paginate($perPage);
//     }

//     /**
//      * Tạo mới một Specification
//      */
//     public function createSpecification(array $data)
//     {
//         $data['slug'] = $data['slug'] ?? Str::slug($data['name']);
//         return Specification::create($data);
//     }

//     /**
//      * Cập nhật thông tin Specification
//      */
//     public function updateSpecification(Specification $specification, array $data)
//     {
//         if (!isset($data['slug'])) {
//             $data['slug'] = Str::slug($data['name']);
//         }

//         $specification->update($data);
//         return $specification;
//     }

//     public function softDeleteSpecification($id)
//     {
//         return DB::transaction(function () use ($id) {
//             $specification = Specification::findOrFail($id);

//             // Xóa mềm Specification
//             $specification->delete();

//             return ['success' => true, 'message' => 'Specification và các giá trị liên quan đã bị xóa mềm'];
//         });
//     }

//     public function forceDeleteSpecification($id)
//     {
//         return DB::transaction(function () use ($id) {
//             $specification = Specification::withTrashed()->findOrFail($id);

//             // Xóa vĩnh viễn SpecificationValues trước
//             $specification->SpecificationValues()->forceDelete();

//             // Xóa vĩnh viễn Specification
//             $specification->forceDelete();

//             return ['success' => true, 'message' => 'Specification và các giá trị liên quan đã bị xóa vĩnh viễn'];
//         });
//     }

//     /**
//      * Xóa mềm nhiều Specification bằng danh sách ID
//      */
//     public function deleteSpecificationByIds(array $ids)
//     {
//         return DB::transaction(function () use ($ids) {
//             // Xóa mềm SpecificationValues liên quan
//             ProductSpecification::whereIn('Specification_id', $ids)->delete();

//             // Xóa mềm Specification
//             Specification::whereIn('id', $ids)->delete();

//             return ['success' => true, 'message' => 'Các Specifications đã được xóa mềm'];
//         });
//     }

//     /**
//      * Xóa vĩnh viễn nhiều Specification bằng danh sách ID
//      */
//     public function forceDeleteSpecificationByIds(array $ids)
//     {
//         return DB::transaction(function () use ($ids) {
//             // Xóa vĩnh viễn SpecificationValues trước
//             ProductSpecification::withTrashed()->whereIn('Specification_id', $ids)->forceDelete();

//             // Xóa vĩnh viễn Specification
//             Specification::withTrashed()->whereIn('id', $ids)->forceDelete();

//             return ['success' => true, 'message' => 'Các Specifications đã bị xóa vĩnh viễn'];
//         });
//     }

//     /**
//      * Khôi phục Specification đã xóa mềm
//      */
//     public function restore($id)
//     {
//         return DB::transaction(function () use ($id) {
//             $specification = Specification::withTrashed()->findOrFail($id);

//             // Khôi phục Specification
//             $specification->restore();

//             // Khôi phục các SpecificationValues liên quan
//             $specification->SpecificationValues()->restore();

//             return ['success' => true, 'message' => 'Specification đã được khôi phục'];
//         });
//     }

//     /**
//      * Khôi phục nhiều Specification bằng danh sách ID
//      */
//     public function restoreSpecificationByIds(array $ids)
//     {
//         return DB::transaction(function () use ($ids) {
//             // Khôi phục SpecificationValues trước
//             ProductSpecification::withTrashed()->whereIn('Specification_id', $ids)->restore();

//             // Khôi phục Specification
//             Specification::withTrashed()->whereIn('id', $ids)->restore();

//             return ['success' => true, 'message' => 'Các Specifications đã được khôi phục'];
//         });
//     }

//     /**
//      * Lấy danh sách Specification đã bị xóa mềm (dùng để khôi phục)
//      */
//     public function getAllTrash($filters, $perPage)
//     {
//         $query = Specification::onlyTrashed();

//         if (!empty($filters['name'])) {
//             $query->where('name', 'like', '%' . $filters['name'] . '%');
//         }
//         if (!empty($filters['description'])) {
//             $query->where('description', 'like', '%' . $filters['description'] . '%');
//         }

//         return $query->paginate($perPage);
//     }
// }


class SpecificationService
{
    /**
     * Lấy danh sách Specifications (có thể lọc & phân trang)
     */
    public function getSpecifications($filters, $perPage)
    {
        $query = Specification::query();

        if (!empty($filters['name'])) {
            $query->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $query->where('description', 'like', '%' . $filters['description'] . '%');
        }

        return $query->paginate($perPage);
    }

    /**
     * Tạo mới một Specification
     */
    public function createSpecification(array $data)
    {
        try {
            $data['slug'] = $data['slug'] ?? Str::slug($data['name']);

            // Kiểm tra xem Specification đã tồn tại chưa (theo slug)
            $exists = Specification::where('slug', $data['slug'])->exists();
            if ($exists) {
                return [
                    'success' => false,
                    'message' => 'Specification đã tồn tại với slug: ' . $data['slug'],
                ];
            }

            // Tạo mới nếu chưa tồn tại
            Specification::create($data);

            return [
                'success' => true,
                'message' => 'Specification đã được tạo thành công',
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => 'Lỗi khi tạo Specification: ' . $e->getMessage(),
            ];
        }
    }


    /**
     * Cập nhật thông tin Specification
     */
    public function updateSpecification(Specification $specification, array $data)
    {
        if (!isset($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        $specification->update($data);
        return $specification;
    }

    public function softDeleteSpecification($id)
    {
        return DB::transaction(function () use ($id) {
            $specification = Specification::findOrFail($id);

            // Xóa mềm Specification
            $specification->delete();

            return ['success' => true, 'message' => 'Specification và các giá trị liên quan đã bị xóa mềm'];
        });
    }

    public function forceDeleteSpecification($id)
    {
        return DB::transaction(function () use ($id) {
            $specification = Specification::withTrashed()->findOrFail($id);

            // Xóa vĩnh viễn Specification
            $specification->forceDelete();

            return ['success' => true, 'message' => 'Specification và các giá trị liên quan đã bị xóa vĩnh viễn'];
        });
    }

    /**
     * Xóa mềm nhiều Specification bằng danh sách ID
     */
    public function deleteSpecificationByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Xóa mềm SpecificationValues liên quan
            ProductSpecification::whereIn('Specification_id', $ids)->delete();

            // Xóa mềm Specification
            Specification::whereIn('id', $ids)->delete();

            return ['success' => true, 'message' => 'Các Specifications đã được xóa mềm'];
        });
    }

    /**
     * Xóa vĩnh viễn nhiều Specification bằng danh sách ID
     */
    public function forceDeleteSpecificationByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Xóa vĩnh viễn SpecificationValues trước
            ProductSpecification::withTrashed()->whereIn('Specification_id', $ids)->forceDelete();

            // Xóa vĩnh viễn Specification
            Specification::withTrashed()->whereIn('id', $ids)->forceDelete();

            return ['success' => true, 'message' => 'Các Specifications đã bị xóa vĩnh viễn'];
        });
    }

    /**
     * Khôi phục Specification đã xóa mềm
     */
    public function restore($id)
    {
        return DB::transaction(function () use ($id) {
            $specification = Specification::withTrashed()->findOrFail($id);

            // Khôi phục Specification
            $specification->restore();

            return ['success' => true, 'message' => 'Specification đã được khôi phục'];
        });
    }

    /**
     * Khôi phục nhiều Specification bằng danh sách ID
     */
    public function restoreSpecificationByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Khôi phục SpecificationValues trước
            ProductSpecification::withTrashed()->whereIn('Specification_id', $ids)->restore();

            // Khôi phục Specification
            Specification::withTrashed()->whereIn('id', $ids)->restore();

            return ['success' => true, 'message' => 'Các Specifications đã được khôi phục'];
        });
    }

    /**
     * Lấy danh sách Specification đã bị xóa mềm (dùng để khôi phục)
     */
    public function getAllTrash($filters, $perPage)
    {
        $query = Specification::onlyTrashed();

        if (!empty($filters['name'])) {
            $query->where('name', 'like', '%' . $filters['name'] . '%');
        }
        if (!empty($filters['description'])) {
            $query->where('description', 'like', '%' . $filters['description'] . '%');
        }

        return $query->paginate($perPage);
    }
}
