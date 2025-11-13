<?php

namespace App\Services;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class UserService
{
    public function getUsers($filters, $perPage)
    {
        $users = User::with('roles');

        if (!empty($filters['name'])) {
            $users->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['email'])) {
            $users->where('email', 'like', '%' . $filters['email'] . '%');
        }

        if (!empty($filters['phone'])) {
            $users->where('phone', 'like', '%' . $filters['phone'] . '%');
        }

        if (!empty($filters['active'])) {
            $users->where('active', $filters['active']);
        }

        // Thêm lọc theo vai trò
        if (!empty($filters['roles'])) {
            $users->whereHas('roles', function ($query) use ($filters) {
                $query->where('display_name', $filters['roles']);
            });
        }

        if (!empty($filters['sort_by']) && $filters['sort_by'] === 'created_at') {
            $direction = !empty($filters['sort_direction']) && in_array($filters['sort_direction'], ['asc', 'desc']) ? $filters['sort_direction'] : 'desc';
            $users->orderBy('created_at', $direction);
        }

        return $users->paginate($perPage);
    }
    
    public function createUser(array $data)
    {
        // Xử lý lưu ảnh nếu có
        if (!empty($data['avatar']) && $data['avatar'] instanceof UploadedFile) {
            $path = $data['avatar']->store('avatars', 'public'); // Lưu vào storage/app/public/users
            $data['avatar'] = $path; // Lưu đường dẫn vào DB
        }
        // Tạo User mới
        $user = User::create($data);

        // Gán vai trò mặc định là 'user'
        $role = Role::where('name', 'user')->first();

        if ($role) {
            $user->roles()->attach($role->id);
        }

        return $user;
    }

    protected function deleteUserAvatar(User $user): bool
    {
        if (empty($user->avatar)) {
            return false;
        }

        try {
            if (Storage::disk('public')->exists($user->avatar)) {
                return Storage::disk('public')->delete($user->avatar);
            }
            return false;
        } catch (\Exception $e) {
            Log::error('Failed to delete user avatar: ' . $e->getMessage());
            return false;
        }
    }

    public function updateUser(User $user, array $data)
    {
        // Xử lý ảnh đại diện
        if (isset($data['avatar'])) {
            if ($data['avatar'] instanceof UploadedFile) {
                // Xóa ảnh cũ nếu có
                $this->deleteUserAvatar($user);

                // Lưu ảnh mới
                $data['avatar'] = $data['avatar']->store('avatars', 'public');
            } elseif ($data['avatar'] === null) {
                // Nếu avatar được gửi là null (xóa ảnh)
                $this->deleteUserAvatar($user);
                $data['avatar'] = null;
            }
        }

        // Bỏ qua password nếu trống
        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data); // This returns boolean
        return $user->fresh(); // Return refreshed model from database
    }

    public function updateProfile(User $user, array $data)
    {
        unset($data['email']);

        // Xử lý ảnh đại diện
        if (isset($data['avatar'])) {
            if ($data['avatar'] instanceof UploadedFile) {
                $this->deleteUserAvatar($user);
                $data['avatar'] = $data['avatar']->store('avatars', 'public');
            } elseif ($data['avatar'] === null) {
                $this->deleteUserAvatar($user);
                $data['avatar'] = null;
            }
        }

        $user->update($data);
        return $user->fresh(); // Return refreshed model
    }
}
