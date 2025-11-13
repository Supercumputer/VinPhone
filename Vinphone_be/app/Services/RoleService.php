<?php

namespace App\Services;

use App\Models\Role;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;

class RoleService
{
    /**
     * Lấy danh sách Vai trò với bộ lọc và phân trang
     */
    public function getRoles($filters)
    {
        $roles = Role::with('permissions');

        if (!empty($filters['name'])) {
            $roles->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['display_name'])) {
            $roles->where('display_name', 'like', '%' . $filters['display_name'] . '%');
        }

        return $roles->paginate();
    }

    public function createRole(array $data)
    {
        // Tạo role mới
        return Role::create($data);
    }

    public function updateRole(Role $role, array $data)
    {
        // Cập nhật role
        $role->update($data);

        return $role;
    }

    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteRole($id)
    {
        $role = Role::find($id);

        if (!$role) {
            return false; // Không tìm thấy
        }

        $role->delete(); // Xóa mềm
        return true;
    }

    public function deleteRoleByIds(array $ids)
    {
        return Role::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteRole($id)
    {
        $role = Role::find($id);

        if (!$role) {
            return false;
        }

        $role->delete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

}
