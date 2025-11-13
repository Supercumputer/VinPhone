<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ResetPasswordController extends Controller
{
    public function resetPassword(Request $request)
    {
        // 1. Validate input
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'password' => 'required|min:6|confirmed'
        ]);

        // 2. Kiểm tra trạng thái xác thực OTP
        if (!Cache::has('verified_email_' . $request->email)) {
            throw ValidationException::withMessages([
                'email' => 'Phiên xác thực đã hết hạn. Vui lòng thực hiện lại từ đầu!'
            ]);
        }

        // 3. Cập nhật mật khẩu
        $user = User::where('email', $request->email)->firstOrFail();
        $user->update([
            'password' => Hash::make($request->password)
        ]);

        // 4. Dọn dẹp dữ liệu
        Cache::forget('verified_email_' . $request->email);
        DB::table('email_verifications')->where('email', $request->email)->delete();

        return response()->json([
            'message' => 'Đặt lại mật khẩu thành công!',
            'redirect' => '/login'
        ]);
    }
}
