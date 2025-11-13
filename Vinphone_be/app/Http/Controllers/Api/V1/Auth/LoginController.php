<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Facades\Socialite;

class LoginController extends Controller
{
    public function login(Request $request)
    {
        // Validate tổng thể
        $validator = Validator::make($request->all(), [
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::exists('users', 'email')->where(function ($query) {
                    $query->whereNull('deleted_at');
                }),
            ],
            'password' => 'required|string|min:6',
        ], [
            'email.exists' => 'Email không tồn tại trong hệ thống. Vui lòng kiểm tra lại hoặc liên hệ quản trị viên.',
            'email.required' => 'Vui lòng nhập địa chỉ email.',
            'email.email' => 'Định dạng email không hợp lệ.',
            'password.required' => 'Vui lòng nhập mật khẩu.',
            'password.min' => 'Mật khẩu phải có ít nhất 6 ký tự.',
        ]);

        // Kiểm tra validate
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        // Tìm user theo email
        $user = User::where('email', $request->email)->first();

        // Kiểm tra mật khẩu
        if (!Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'password' => ['Mật khẩu chưa đúng. Vui lòng kiểm tra lại.'],
            ]);
        }

        // Kiểm tra trạng thái tài khoản
        if (!$user->active) {
            throw ValidationException::withMessages([
                'email' => ['Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.'],
            ]);
        }

        // Rate limiting
        $executed = RateLimiter::attempt(
            'login-attempt:' . $request->ip(),
            $perMinute = 5,
            function () {},
            $decayRate = 60
        );

        if (!$executed) {
            throw ValidationException::withMessages([
                'email' => ['Quá nhiều lần thử. Vui lòng thử lại sau 1 phút.']
            ]);
        }

        // Tạo token
        $tokenExpiration = $request->remember ? now()->addDays(30) : now()->addHours(24);

        return response()->json([
            'message' => 'Đăng nhập thành công',
            'user' => new UserResource($user),
            'token' => $user->createToken('auth_token', ['*'], $tokenExpiration)->plainTextToken,
            'roles' => $user->roles()->pluck('name'),
            'permissions' => $user->permissions()->pluck('name'),
            'expires_at' => $tokenExpiration->toDateTimeString(),
        ]);
    }

    public function redirectToGoogle()
    {
        return Socialite::driver('google')->stateless()->redirect();
    }

    public function handleGoogleCallback()
    {
        try {
            $googleUser = Socialite::driver('google')->stateless()->user();

            $avatar = $googleUser->getAvatar() ?? null;

            // Tìm user, bao gồm cả bản ghi bị xóa mềm
            $user = User::withTrashed()->where('email', $googleUser->getEmail())->first();

            // Trường hợp tài khoản bị xóa mềm
            if ($user && $user->trashed()) {
                $errorMessage = 'Tài khoản của bạn đã bị xóa. Vui lòng liên hệ quản trị viên để khôi phục.';
                return response()->view('auth.google-callback-error', [
                    'error' => $errorMessage,
                    'redirectUrl' => 'http://localhost:5173/login?error=' . urlencode($errorMessage),
                ]);
            }

            // Tạo mới user nếu không tồn tại
            if (!$user) {
                $user = User::create([
                    'email' => $googleUser->getEmail(),
                    'name' => $googleUser->getName(),
                    'google_id' => $googleUser->getId(),
                    'password' => Hash::make('123456'),
                    'avatar' => $avatar,
                    'active' => 1
                ]);

                // Gán vai trò "user" chỉ khi tạo mới user
                $userRole = Role::firstOrCreate(
                    ['name' => 'user'],
                    ['display_name' => 'Người dùng']
                );

                $user->roles()->attach($userRole->id);
            }

            // Trường hợp tài khoản không active
            if (!$user->active) {
                $errorMessage = 'Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.';
                return response()->view('auth.google-callback-error', [
                    'error' => $errorMessage,
                    'redirectUrl' => 'http://localhost:5173/login?error=' . urlencode($errorMessage),
                ]);
            }

            // Tạo token và trả về view
            $token = $user->createToken('auth_token', ['*'], now()->addDays(30))->plainTextToken;

            return response()->view('auth.google-callback', [
                'token' => $token,
                'user' => new UserResource($user),
                'roles' => $user->roles()->pluck('name'),
                'permissions' => $user->permissions()->pluck('name'),
                'expires_at' => now()->addDays(30)->toDateTimeString(),
            ]);
        } catch (\Exception $e) {
            $errorMessage = 'Đăng nhập thất bại: ' . $e->getMessage();
            return response()->view('auth.google-callback-error', [
                'error' => $errorMessage,
                'redirectUrl' => 'http://localhost:5173/login?error=' . urlencode($errorMessage),
            ]);
        }
    }
}
