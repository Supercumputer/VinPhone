<?php

namespace App\Http\Middleware;


use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\Api\V1\Auth\LogoutController as AuthLogoutController;
use Symfony\Component\HttpFoundation\Response;

class CheckUserStatus
{
    public function handle($request, Closure $next)
    {
        if (Auth::check() && !Auth::user()->active) {
            // Thêm header để xác định đây là logout do tài khoản bị khóa
            $request->headers->set('X-Account-Locked', 'true');

            $logoutController = new AuthLogoutController();
            return $logoutController->logout($request);
        }

        return $next($request);
    }
}
