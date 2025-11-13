<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class VerificationController extends Controller
{
    public function sendOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'action' => 'required|in:register,forgot_password,verify_order,change_email' // Thêm change_email
        ]);

        if ($request->action === 'register') {
            $request->validate(['email' => 'unique:users,email']);
        } elseif ($request->action === 'verify_order' || $request->action === 'change_email') {
            // Cho phép email đã tồn tại cho verify_order và change_email
            $request->validate(['email' => 'required|email']);
        } else {
            $request->validate(['email' => 'exists:users,email']);
        }

        // Kiểm tra rate limit
        $key = 'otp_attempts_' . $request->ip();

        $code = rand(100000, 999999);
        $hashedCode = Hash::make($code);

        DB::table('email_verifications')->updateOrInsert(
            ['email' => $request->email],
            ['code' => $hashedCode, 'expires_at' => Carbon::now()->addMinutes(10)]
        );

        $subject = match ($request->action) {
            'register' => 'Xác thực đăng ký',
            'forgot_password' => 'Đặt lại mật khẩu',
            'verify_order' => 'Xác thực đơn hàng',
            'change_email' => 'Xác thực thay đổi email',
            default => 'Mã xác thực của bạn'
        };

        Mail::raw("Mã OTP của bạn là: $code", function ($message) use ($request, $subject) {
            $message->to($request->email)->subject($subject);
        });

        Cache::put($key, 3, 300); // Giới hạn 3 lần gửi/5 phút

        return response()->json(['message' => 'Đã gửi OTP thành công!']);
    }

    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'code' => 'required|digits:6'
        ]);

        $verification = DB::table('email_verifications')
            ->where('email', $request->email)
            ->first();

        if (!$verification || !Hash::check($request->code, $verification->code)) {
            return response()->json(['message' => 'Mã OTP không hợp lệ. Kiểm tra lại Email hoặc OTP!'], 400);
        }

        if (Carbon::parse($verification->expires_at)->isPast()) {
            return response()->json(['message' => 'Mã OTP đã hết hạn!'], 400);
        }

        DB::table('email_verifications')->where('email', $request->email)->delete();

        // Lưu xác thực vào cache 30 phút
        Cache::put('verified_email_' . $request->email, true, 1800);

        return response()->json(['message' => 'Xác thực OTP thành công!']);
    }
}
