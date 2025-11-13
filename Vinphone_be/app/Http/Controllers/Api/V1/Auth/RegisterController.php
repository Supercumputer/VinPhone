<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cache;

class RegisterController extends Controller
{
    protected $userService;

    public function __construct(UserService $userService)
    {
        $this->userService = $userService;
    }

    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
        ]);

        // Kiểm tra cache xác thực
        if (!Cache::pull('verified_email_' . $request->email)) {
            return response()->json(['message' => 'Email chưa được xác thực!'], 403);
        }

        $user = $this->userService->createUser([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'email_verified_at' => now()
        ]);

        // Tìm hoặc tạo role user
        $userRole = Role::firstOrCreate(
            ['name' => 'user'],
            ['display_name' => 'Người dùng']
        );

        // Gán role cho user
        $user->roles()->attach($userRole->id);

        return response()->json([
            'message' => 'Đăng ký thành công',
            'user' => new UserResource($user),
            'token' => $user->createToken('auth_token')->plainTextToken,
            'roles' => $user->roles()->pluck('name'), // Lấy danh sách tên role
            'permissions' => $user->permissions()->pluck('name'), // Lấy danh sách quyền
        ], 201);
    }
}
