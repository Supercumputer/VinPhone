<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Cookie;
use App\Models\RefreshToken;
use Illuminate\Support\Str;
use Carbon\Carbon;

class TokenController extends Controller
{
    public function refreshToken(Request $request)
    {
        // Lấy refresh token từ cookie
        $refreshToken = $request->cookie('refresh_token');

        if (!$refreshToken) {
            return response()->json(['message' => 'Refresh token not found'], 401);
        }

        // Tìm token trong database (so sánh bằng hash)
        $token = RefreshToken::where('token', hash('sha256', $refreshToken))
            ->where('expires_at', '>', now()) // Kiểm tra hạn sử dụng
            ->first();

        if (!$token) {
            return response()->json(['message' => 'Invalid or expired refresh token'], 401);
        }

        // Xóa refresh token cũ
        $token->delete();

        // Tạo token mới
        $user = $token->user;
        $newRefreshToken = Str::random(64);
        $expiresAt = now()->addDays(30); // Tạo thời gian hết hạn cho refresh token mới

        // Lưu refresh token mới (hash trước khi lưu)
        DB::table('refresh_tokens')->insert([
            'user_id' => $user->id,
            'token' => hash('sha256', $newRefreshToken),
            'expires_at' => $expiresAt,
            'user_agent' => $request->header('User-Agent'),
            'ip_address' => $request->ip(),
            'created_at' => now(),
        ]);

        // Tạo access token mới (có thời hạn ngắn hơn)
        $accessToken = $user->createToken('auth_token', ['*'], now()->addHours(1))->plainTextToken;

        // Trả response với access token mới & refresh token mới (cookie)
        return response()
            ->json([
                'message' => 'Token refreshed successfully',
                'token' => $accessToken,
            ])
            ->cookie(
                'refresh_token',
                $refreshToken,
                $expiresAt->diffInMinutes(now()),
                '/',
                config('app.env') === 'production' ? 'vinphone_be.test' : 'localhost', // Domain
                config('app.env') === 'production', // Secure
                true, // HttpOnly
                false,
                config('app.env') === 'production' ? 'None' : 'Lax' // SameSite
            );
    }

    public function revokeToken(Request $request)
    {
        $request->user()->tokens()->delete();
        $request->user()->refreshTokens()->delete();
        return response()->json(['message' => 'All tokens revoked.']);
    }
}
