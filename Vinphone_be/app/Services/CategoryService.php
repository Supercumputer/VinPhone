<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
class CategoryService
{
    public function getCategories($filters, $perPage)
    {
        $categories = Category::with('brands');

        if (!empty($filters['name'])) {
            $categories->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $categories->where('description', 'like', '%' . $filters['description'] . '%');
        }

        if (!empty($filters['active'])) {
            $categories->where('active', $filters['active']);
        }

        return $categories->paginate($perPage);
    }

    public function createCategory(array $data)
    {
        $data['slug'] = Str::slug($data['name']);
        // Xử lý lưu ảnh nếu có
        if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
            $path = $data['image']->store('images', 'public');
            $data['image'] = $path;
        }

        // Tạo Category
        $category = Category::create($data);

        // Mảng chứa ID của tất cả brands cần gán vào category
        $brandIds = $data['brands'] ?? [];

        // Gán tất cả brands vào category
        if (!empty($brandIds)) {
            $category->brands()->sync($brandIds);
        }

        return $category;
    }

    public function updateCategory(Category $category, array $data)
{
    if (isset($data['name'])) {
        $data['slug'] = Str::slug($data['name']);
    }
    
    // Xử lý ảnh
    if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
        if ($category->image) {
            Storage::disk('public')->delete($category->image);
        }
        $data['image'] = $data['image']->store('images', 'public');
    }

    $category->update($data);

    // Xử lý brands - QUAN TRỌNG
    if (isset($data['clear_brands']) && $data['clear_brands']) {
        // Xóa toàn bộ brands
        $category->brands()->detach();
    } elseif (isset($data['brands']) && is_array($data['brands'])) {
        // Sync brands mới
        $category->brands()->sync($data['brands']);
    }
    // Nếu không có cả 2 trường thì giữ nguyên brands cũ

    return $category;
}

    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteCategory($id)
    {
        $category = Category::find($id);

        if (!$category) {
            return false; // Không tìm thấy
        }

        $category->delete(); // Xóa mềm
        return true;
    }

    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteCategory($id)
    {
        $category = Category::withTrashed()->find($id);
        if (!$category) return false;

        if ($category->image) {
            Storage::disk('public')->delete($category->image);
        }

        $category->brands()->detach();
        $category->forceDelete();
        return true;
    }

    // Khôi phục thương hiệu
    public function restore($id)
    {
        $category = Category::withTrashed()->find($id);

        if (!$category) {
            return false;
        }
        return $category->restore(); // Khôi phục dữ liệu
    }
    public function restoreCategoryByIds(array $ids)
    {
        return Category::withTrashed()->whereIn('id', $ids)->restore();
    }
    public function forceDeleteCategoryByIds(array $ids)
    {
        $categories = Category::withTrashed()->whereIn('id', $ids)->get();
        if ($categories->isEmpty()) return false;

        foreach ($categories as $category) {
            if ($category->image) {
                Storage::disk('public')->delete($category->image);
            }
            $category->brands()->detach();
        }

        return Category::withTrashed()->whereIn('id', $ids)->forceDelete();
    }
    public function deleteCategoryByIds(array $ids)
    {
        return Category::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    public function getAllTrash($filters, $perPage)
    {
        $categories = Category::onlyTrashed()->with('brands');

        if (!empty($filters['name'])) {
            $categories->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $categories->where('description', 'like', '%' . $filters['description'] . '%');
        }

        if (!empty($filters['active'])) {
            $categories->where('active', $filters['active']);
        }

        return $categories->paginate($perPage);
    }

    public function getCategoriesTree($parentId = null)
    {
        return Category::where('parent_id', $parentId)
            ->where('active', 1)
            ->with('children')
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'categoryName' => $category->name,
                    'slug' => $category->slug,
                    'image' => $category->image ? asset('storage/' . $category->image) : null,
                    'children' => $category->children->isNotEmpty() ? $this->getCategoriesTree($category->id) : [],
                ];
            });
    }
}
