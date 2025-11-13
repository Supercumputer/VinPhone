<?php

namespace App\Services;


use App\Models\PostCategory;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class PostCategoryService
{
    public function getPostCategories($filters, $perPage)
    {
        $postCategories = PostCategory::with('posts');
    
        if (!empty($filters['name'])) {
            $postCategories->where('name', 'like', '%' . $filters['name'] . '%');
        }
        if (!empty($filters['description'])) {
            $postCategories->where('description', 'like', '%' . $filters['description'] . '%');
        }
       
    
        return $postCategories->paginate($perPage);
    }
    
    public function createPostCategories(array $data)
    {
        // Xử lý lưu ảnh nếu có
       
        try {
            // Xử lý lưu ảnh nếu có
            if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
                $path = $data['image']->store('images', 'public');
                $data['image'] = $path;
            }
    
            // Tạo PostCategory mới
            return PostCategory::create($data);
        } catch (\Exception $e) {
            // Ghi lại lỗi hoặc trả thông báo lỗi
            Log::error('Error creating PostCategory: ' . $e->getMessage());
            return null; // Hoặc ném lại exception tùy vào cách bạn muốn xử lý
        }
    }

    public function updatePostCategories(PostCategory $postCategory, array $data)
    {
        // Xử lý lưu ảnh nếu có
        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            if ($postCategory->image) {
                Storage::disk('public')->delete($postCategory->image);  // Xóa ảnh cũ nếu có
            }
            $data['image'] = $data['image']->store('images', 'public');
        }

        // Cập nhật banner
        $postCategory->update($data);

        return $postCategory;
    }

    // // // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeletePostCategories($id)
    {
        $postCategory = PostCategory::find($id);

        if (!$postCategory) {
            return false; // Không tìm thấy
        }

        $postCategory->delete(); // Xóa mềm
        return true;
    }

    // // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeletePostCategories($id)
    {
        $postCategory = PostCategory::withTrashed()->find($id);

        if (!$postCategory) {
            return false;
        }

        // Xóa ảnh nếu có
        if ($postCategory->image) {
            Storage::disk('public')->delete($postCategory->image);
        }

        $postCategory->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    public function forceDeletePostCategoriesByIds(array $ids){
        $postCategories = PostCategory::withTrashed()->whereIn('id', $ids)->get();
        if ( $postCategories->isEmpty()) {
            return false;
        }
        foreach ( $postCategories as $postCategory) {
            if ($postCategory->image) {
                Storage::disk('public')->delete($postCategory->image);
            }
        }
        return PostCategory::withTrashed()->whereIn('id', $ids)->forceDelete();
    }

    // // Khôi phục thương hiệu
    public function restore($id)
    {
        $postCategory= PostCategory::withTrashed()->find($id);

        if (!$postCategory) {
            return false;
        }

        return $postCategory->restore(); // Khôi phục dữ liệu
    }

    public function restorePostCategoriesByIds(array $ids)
    {
        return PostCategory::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deletePostCategoriesByIds(array $ids)
    {
        return PostCategory::whereIn('id', $ids)->delete(); // Xóa mềm
    }


    public function getAllTrash($filters, $perPage)
    {
        $postCategories  = PostCategory::onlyTrashed();

        if (!empty($filters['name'])) {
            $postCategories->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $postCategories->where('description', 'like', '%' . $filters['description'] . '%');
        }


        return $postCategories ->paginate($perPage);
    }
}
