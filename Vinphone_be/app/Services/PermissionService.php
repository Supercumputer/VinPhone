<?php

namespace App\Services;

use App\Models\Permission;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PermissionService
{
    public function getPermissions($filters)
    {
        $permissions = Permission::query();
        
        if (!empty($filters['name'])) {
            $permissions->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['display_name'])) {
            $permissions->where('display_name', 'like', '%' . $filters['display_name'] . '%');
        }

        return $permissions->get();
    }
    public function createPermission(array $data)
    {
        // Tạo permission mới
        return Permission::create($data);
    }
    public function updatePermission(Permission $permission, array $data)
    {
        // dd($data); // Kiểm tra dữ liệu trước khi update
        // Cập nhật permission
        $permission->update($data);
        
        return $permission;
    }

    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeletePermission($id)
    {
        $permission = Permission::find($id);
        if (!$permission) {
            return false; // Không tìm thấy
        }
        $permission->delete(); // Xóa mềm
        return true;
    }

    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeletePermission($id)
    {
        $permission = Permission::withTrashed()->find($id);
        if (!$permission) {
            return false;
        }

        $permission->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    // Khôi phục thương hiệu
    public function restore($id)
    {
        $permission = Permission::withTrashed()->find($id);
        if (! $permission) {
            return false;
        }
        return  $permission->restore(); // Khôi phục dữ liệu
    }

    public function forceDeletePermissionByIds(array $ids)
    {
        return Permission::whereIn('id', $ids)->forceDelete();
    }

    public function restorePermissionByIds(array $ids)
    {
        return Permission::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deletePermissionByIds(array $ids)
    {
        return Permission::whereIn('id', $ids)->delete(); // Xóa mềm
    }



    public function getAllTrash($filters)
    {
        $permissions = Permission::onlyTrashed();

        if (!empty($filters['name'])) {
            $permissions->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['display_name'])) {
            $permissions->where('display_name', 'like', '%' . $filters['display_name'] . '%');
        }

        return $permissions->paginate();
    }
}
