<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserRequest;
use App\Http\Resources\OrderCollection;
use App\Http\Resources\UserCollection;
use App\Http\Resources\UserResource;
use App\Models\Order;
use App\Models\User;
use App\Services\UserService;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use App\Enums\DeactivationReason;
use Illuminate\Support\Facades\Cache;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $userService;

    public function __construct(UserService $userService)
    {
        $this->userService = $userService;
    }

    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'email', 'phone', 'active', 'roles', 'sort_by', 'sort_direction']);

        $users = $this->userService->getUsers($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new UserCollection(resource: $users),
            // 'password' => $users->password
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(UserRequest $request)
    {

        $user = $this->userService->createUser($request->validated());

        return response()->json([
            'success' => true,
            'data' => new UserResource($user),
            'message' => 'User created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new UserResource($user)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */

    public function update(UserRequest $request, string $id)
    {
        //
        $user = User::findOrFail($id);
        $validatedData = $request->validated();

        $updatedUser = $this->userService->updateUser($user, $validatedData);

        return response()->json([
            'success' => true,
            'data' => new UserResource($updatedUser),
            'message' => 'User updated successfully'
        ], 200);
    }

    public function verifyEmailChangeOtp(Request $request, string $id)
    {
        $request->validate([
            'code' => 'required|digits:6'
        ]);

        $user = User::findOrFail($id);

        // Gọi hàm verifyOtp từ VerificationController
        $verifyResponse = app('App\Http\Controllers\Api\V1\Auth\VerificationController')
            ->verifyOtp(new Request(['email' => $user->email, 'code' => $request->code]));

        if ($verifyResponse->getStatusCode() !== 200) {
            return $verifyResponse; // Trả về lỗi từ verifyOtp
        }

        // Lưu trạng thái xác thực vào cache
        Cache::put('verified_email_' . $user->email . '_' . $id, true, 1800);

        return response()->json([
            'success' => true,
        ], 200);
    }

    public function getRoles($userId)
    {
        $user = User::with('roles')->find($userId);

        if (!$user) {
            return response()->json(['success' => false, 'message' => 'User not found'], 404);
        }

        return response()->json([
            'success' => true,
            'roles' => $user->roles ?? []
        ]);
    }

    public function updateRoles(Request $request, $userId)
    {
        $user = User::find($userId);

        if (!$user) {
            return response()->json(['success' => false, 'message' => 'User not found'], 404);
        }

        $user->roles()->sync($request->role_ids); // Cập nhật vai trò

        return response()->json(['success' => true, 'message' => 'Roles updated successfully']);
    }

    public function getProfile(Request $request)
    {
        $user = $request->user(); // Lấy user hiện tại đã đăng nhập

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized or Token Invalid'
            ], 401);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'user' => new UserResource($user),
                'addresses' => $user->addresses()->get(), // Lấy danh sách địa chỉ
                'roles' => $user->roles()->pluck('name'), // Lấy danh sách tên role
                'permissions' => $user->permissions()->pluck('name') // Lấy danh sách quyền
            ]
        ], 200);
    }

    public function updateProfile(UserRequest $request)
    {
        $user = Auth::user();

        Log::info("Dữ liệu nhận từ FE:", $request->all());

        if ($request->hasFile('avatar')) {
            Log::info("Avatar được gửi lên:", [$request->file('avatar')->getClientOriginalName()]);
        } else {
            Log::info("Không có avatar mới.");
        }

        // Lấy dữ liệu đã xác thực từ UserRequest
        $data = $request->validated();

        // Xử lý upload avatar nếu có
        if ($request->hasFile('avatar')) {
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
            $data['avatar'] = $avatarPath;
        }

        // Cập nhật thông tin người dùng
        $updatedUser = $this->userService->updateProfile($user, $data);

        return response()->json([
            'message' => 'Profile updated successfully.',
            'user' => $updatedUser
        ]);
    }

    public function getUserOrders(string $userId)
    {
        try {
            // Kiểm tra người dùng tồn tại
            $user = User::find($userId);
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Lấy danh sách đơn hàng với các quan hệ đúng theo model
            $orders = Order::with([
                'orderDetails.product',
                'orderDetails.productVariant',
                'statuses'
            ])
                ->where('user_id', $userId)
                ->orderBy('created_at', 'desc')
                ->paginate(10);

            return response()->json([
                'success' => true,
                'data' => new OrderCollection($orders),
                'message' => 'User orders retrieved successfully'
            ], 200);
        } catch (\Exception $e) {
            Log::error('Error getting user orders: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve user orders. Error: ' . $e->getMessage()
            ], 500);
        }
    }

}
