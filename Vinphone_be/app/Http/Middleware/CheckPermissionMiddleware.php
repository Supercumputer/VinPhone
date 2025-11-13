<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use App\Models\Permission;

class CheckPermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Lấy tên route hiện tại
        $currentRoute = Route::currentRouteName();

        // Lấy tất cả quyền của user theo vai trò
        $permissions = $user->roles()->with('permissions')->get()->pluck('permissions')->flatten()->pluck('name')->toArray();

        // Kiểm tra nếu route hiện tại có trong danh sách quyền
        if (!in_array($currentRoute, $permissions)) {
            return response()->json([
                // 'success'   => false,
                'message'   => 'You do not have permission to access this route',
                // 'error'     => 'You do not have permission to access this route',
                // 'status'    => 'You do not have permission to access this route'
            ], 403);
        }

        return $next($request);
    }
}
