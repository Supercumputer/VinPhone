<?php

namespace App\Services;

use App\Models\Brand;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

use function PHPSTORM_META\map;

class BrandService
{
    public function getBrands($filters, $perPage)
    {
        $brands = Brand::query();
        if (!empty($filters['name'])) {
            $brands->where('name', 'like', '%' . $filters['name'] . '%');
        }
        if (!empty($filters['description'])) {
            $brands->where('description', 'like', '%' . $filters['description'] . '%');
        }
        if (isset($filters['active'])) {
            $brands->where('active', $filters['active']);
        }
        return $brands->paginate($perPage);
    }

    public function getBrandActives()
    {
        $brands = Brand::where('active', 1)->get();

        return $brands->map(function ($brand) {
            return [
                'id' => $brand->id,
                'name' => $brand->name,
                'image' => asset('storage/' . $brand->image),
            ];
        });
    }

    public function createBrand(array $data)
    {
        // Xử lý lưu ảnh nếu có
        if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
            $path = $data['image']->store('images', 'public'); // Lưu vào storage/app/public/brands
            $data['image'] = $path; // Lưu đường dẫn vào DB
        }
        // Tạo brand mới
        return Brand::create($data);
    }
    public function updateBrand(Brand $brand, array $data)
    {
        // Xử lý lưu ảnh nếu có
        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            if ($brand->image) {
                Storage::disk('public')->delete($brand->image);
            }
            $data['image'] = $data['image']->store('images', 'public');
        }
        // Cập nhật brand
        $brand->update($data);
        return $brand;
    }
    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteBrand($id)
    {
        $brand = Brand::find($id);
        if (!$brand) {
            return false; // Không tìm thấy
        }
        $brand->delete(); // Xóa mềm
        return true;
    }

    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteBrand($id)
    {
        $brand = Brand::withTrashed()->find($id);
        if (!$brand) {
            return false;
        }
        // Xóa ảnh nếu có
        if ($brand->image) {
            Storage::disk('public')->delete($brand->image);
        }
        $brand->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    public function forceDeleteBrandByIds(array $ids)
    {
        $brands = Brand::withTrashed()->whereIn('id', $ids)->get();
        if ($brands->isEmpty()) {
            return false;
        }
        foreach ($brands as $brand) {
            if ($brand->image) {
                Storage::disk('public')->delete($brand->image);
            }
        }
        return Brand::withTrashed()->whereIn('id', $ids)->forceDelete();
    }

    // Khôi phục thương hiệu
    public function restore($id)
    {
        $brand = Brand::withTrashed()->find($id);
        if (!$brand) {
            return false;
        }
        return $brand->restore(); // Khôi phục dữ liệu
    }

    public function restoreBrandByIds(array $ids)
    {
        return Brand::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deleteBrandByIds(array $ids)
    {
        return Brand::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    public function getAllTrash($filters, $perPage)
    {
        $brands = Brand::onlyTrashed();

        if (!empty($filters['name'])) {
            $brands->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $brands->where('description', 'like', '%' . $filters['description'] . '%');
        }

        if (!empty($filters['active'])) {
            $brands->where('active', $filters['active']);
        }

        return $brands->paginate($perPage);
    }
}
