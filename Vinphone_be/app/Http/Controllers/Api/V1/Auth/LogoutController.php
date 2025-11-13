<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LogoutController extends Controller
{
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete(); // Xóa toàn bộ token của user

        // Trả về response phù hợp với từng trường hợp
        if ($request->hasHeader('X-Account-Locked')) {
            return response()->json([
                'message' => 'Tài khoản của bạn đã bị khóa',
                'account_locked' => true
            ], 403);
        }
        
        return response()->json(['message' => 'Đăng xuất thành công']);
    }
}
