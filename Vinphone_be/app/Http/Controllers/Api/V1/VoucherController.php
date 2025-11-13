<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVoucherRequest;
use App\Http\Requests\UpdateVoucherRequest;
use App\Http\Requests\VoucherRequest;
use App\Http\Resources\VoucherCollection;
use App\Http\Resources\VoucherResource;
use App\Models\User;
use App\Models\Voucher;
use App\Services\VoucherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Services\EmailService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class VoucherController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    protected $voucherService;
    protected $emailService;

    public function __construct(VoucherService $voucherService, EmailService $emailService)
    {
        $this->voucherService = $voucherService;
        $this->emailService = $emailService;
    }

    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['code', 'discount_type', 'is_active']);

        $vouchers = $this->voucherService->getVouchers($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new VoucherCollection(resource: $vouchers)
        ], 200);
    }

    public function store(VoucherRequest $request)

    {
        $voucher = $this->voucherService->createVoucher($request->validated());

        return response()->json([
            'success' => true,
            'data' => new VoucherResource($voucher),
            'message' => 'Voucher created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $voucher = Voucher::find($id);

        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => new VoucherResource($voucher)
        ], 200);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(VoucherRequest $request, string $id)
    {

        $voucher = Voucher::findOrFail($id);

        $updatedVoucher = $this->voucherService->updateVoucher($voucher, $request->validated());

        return response()->json([
            'success' => true,
            'data'    => new VoucherResource($updatedVoucher),
            'message' => 'Voucher updated successfully'
        ], 200);
    }


    // public function updateVoucher(Voucher $voucher, array $data)
    // {
    //     // Cập nhật dữ liệu từ request
    //     $voucher->fill($data);

    //     // Kiểm tra nếu voucher hết hạn hoặc đã sử dụng hết số lượt thì tự động tắt is_active
    //     if ($voucher->isExpired() || ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage)) {
    //         $voucher->is_active = false;
    //     }

    //     // Cập nhật trạng thái
    //     $voucher->status = $voucher->getStatus();
    //     $voucher->save();

    //     return $voucher;
    // }


    public function updateActive(Request $request, string $id)
    {
        $voucher = Voucher::findOrFail($id);

        // Kiểm tra nếu request có chứa 'is_active'
        if ($request->has('is_active')) {
            $voucher->update(['is_active' => $request->is_active]);

            return response()->json([
                'success' => true,
                'data'    => new VoucherResource($voucher),
                'message' => 'Voucher updated successfully'
            ], 200);
        }

        return response()->json([
            'success' => false,
            'message' => 'No is_active field provided'
        ], 400);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $deleted = $this->voucherService->forceDeleteVoucher($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Voucher permanently deleted successfully'
        ], 200);
    }

    public function restore(string $id)
    {
        $restored = $this->voucherService->restore($id);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Voucher restored successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->voucherService->softDeleteVoucher($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Voucher soft deleted successfully'
        ], 200);
    }
    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['code', 'discount_value', 'start_date', 'end_date', 'max_usage', 'applies_to', 'usage_per_user', 'is_active', 'description']);

        $vouchers = $this->voucherService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data'    => new VoucherCollection($vouchers)
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->voucherService->forceDeleteVoucherByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'vouchers not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Brands permanently deleted successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->voucherService->restoreVoucherByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Voucher restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->voucherService->deleteVoucherByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Vouchers not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Vouchers deleted successfully'
        ], 200);
    }

    // public function apply(Request $request)
    // {
    //     // Lấy mã voucher từ query params hoặc body
    //     $code = trim($request->input('code'));
    //     if (!$code) {
    //         return response()->json(['message' => 'Mã voucher không được để trống'], 400);
    //     }

    //     // Kiểm tra người dùng đăng nhập (tạm thời gán cứng user_id = 3)
    //     $userId = 3;
    //     if (!$userId) {
    //         return response()->json(['message' => 'Người dùng chưa đăng nhập'], 401);
    //     }

    //     // Tìm voucher (không phân biệt hoa thường, khoảng trắng thừa)
    //     $voucher = Voucher::whereRaw('BINARY code = ?', [$code])->first();
    //     if (!$voucher) {
    //         return response()->json(['message' => 'Voucher không tồn tại'], 404);
    //     }

    //     // Kiểm tra các điều kiện của voucher
    //     if (!$voucher->is_active) {
    //         return response()->json(['message' => 'Voucher không còn hoạt động'], 400);
    //     }

    //     if ($voucher->isExpired()) {
    //         return response()->json(['message' => 'Voucher đã hết hạn'], 400);
    //     }

    //     // Kiểm tra số lượng sử dụng tối đa
    //     if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
    //         // Tắt active nếu hết lượt
    //         $voucher->update(['is_active' => false]);
    //         return response()->json(['message' => 'Voucher đã hết lượt sử dụng'], 400);
    //     }

    //     // Kiểm tra số lần mỗi người được sử dụng
    //     $userUsage = $voucher->usages()->where('user_id', $userId)->count();
    //     if ($userUsage >= $voucher->usage_per_user) {
    //         return response()->json(['message' => 'Bạn đã sử dụng voucher này tối đa số lần cho phép'], 400);
    //     }

    //     // Tăng lượt sử dụng
    //     $voucher->increment('used_count');

    //     // Kiểm tra nếu dùng hết lượt thì tắt active
    //     if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
    //         $voucher->update(['is_active' => false]);
    //         $voucher->save();
    //     }

    //     // Ghi nhận lượt sử dụng của người dùng
    //     $voucher->usages()->create(['user_id' => $userId]);

    //     return response()->json([
    //         'message' => 'success',
    //         'data' => [
    //             'code' => $voucher->code,
    //             'discount_type' => $voucher->discount_type,
    //             'discount_value' => $voucher->discount_value,
    //         ]
    //     ], 200);
    // }


    //28/04
    // public function apply(Request $request)
    // {

    //     // Lấy mã voucher và tổng đơn hàng từ request
    //     $code = trim($request->input('code'));
    //     $orderTotal = $request->input('order_total', 0);
    //     $userId = $request->input('user_id');

    //     if (!$code) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Mã voucher không được để trống'
    //         ], 400);
    //     }

    //     // Kiểm tra người dùng đăng nhập (tạm thời gán cứng user_id = 3)

    //     if (!$userId) {
    //         return response()->json(
    //             [
    //                 'success' => false,
    //                 'message' => 'Người dùng chưa đăng nhập'
    //             ],
    //             401
    //         );
    //     }

    //     // Tìm voucher (không phân biệt hoa thường, khoảng trắng thừa)
    //     $voucher = Voucher::whereRaw('BINARY code = ?', [$code])->first();
    //     if (!$voucher) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Voucher không tồn tại'
    //         ], 404);
    //     }

    //     // Kiểm tra các điều kiện của voucher
    //     if (!$voucher->is_active) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Voucher không còn hoạt động'
    //         ], 400);
    //     }

    //     if ($voucher->isExpired()) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Voucher đã hết hạn'
    //         ], 400);
    //     }

    //     if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
    //         $voucher->update(['is_active' => false]);
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Voucher đã hết lượt sử dụng'
    //         ], 400);
    //     }
    //     // $voucher->save();


    //     // Kiểm tra số lần mỗi người được sử dụng thông qua bảng orders
    //     $userUsage = \App\Models\Order::where('user_id', $userId)
    //         ->where('voucher_code', $voucher->code)
    //         ->count();

    //     if ($userUsage >= $voucher->usage_per_user) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Bạn đã sử dụng voucher này tối đa số lần cho phép'
    //         ], 400);
    //     }


    //     // Tính toán giảm giá
    //     if ($voucher->discount_type === 'percent') {
    //         $discountAmount = $orderTotal * ($voucher->discount_value / 100);
    //         if ($voucher->max_discount) {
    //             $discountAmount = min($discountAmount, $voucher->max_discount);
    //         }
    //     } else {
    //         $discountAmount = min($voucher->discount_value, $orderTotal);
    //     }
    //     $finalTotal = max($orderTotal - $discountAmount, 0);

    //     // Tạo description
    //     if ($voucher->discount_type === 'percent' && $voucher->max_discount) {
    //         $description = "Giảm {$voucher->discount_value}% (tối đa " . number_format($voucher->max_discount) . " VND)";
    //     } elseif ($voucher->discount_type === 'percent') {
    //         $description = "Giảm {$voucher->discount_value}%";
    //     } else {
    //         $description = "Giảm " . number_format($voucher->discount_value) . " VND";
    //     }

    //     // Ghi nhận lượt sử dụng của người dùng
    //     // $voucher->increment('used_count');
    //     // // $voucher->usages()->create(['user_id' => $userId]);

    //     // // Kiểm tra nếu dùng hết lượt thì tắt active
    //     // if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
    //     //     $voucher->update(['is_active' => false]);
    //     // }

    //     return response()->json([
    //         'success' => true,
    //         'data' => [
    //             'id' => $voucher->id,
    //             'discount_code' => $voucher->code,
    //             'discount_type' => $voucher->discount_type,
    //             'discount_value' => $voucher->discount_value,
    //             'max_discount' => $voucher->max_discount,
    //             'description' => $description,
    //             'final_total' => $finalTotal
    //         ]
    //     ], 200);
    // }


    public function apply(Request $request)
    {
        // Lấy mã voucher và tổng đơn hàng từ request
        $code = trim($request->input('code'));
        $orderTotal = $request->input('order_total', 0);
        $userId = $request->input('user_id');

        // Kiểm tra mã voucher không được để trống
        if (!$code) {
            return response()->json([
                'success' => false,
                'message' => 'Mã voucher không được để trống'
            ], 400);
        }

        // Kiểm tra người dùng đăng nhập
        if (!$userId) {
            return response()->json([
                'success' => false,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        // Kiểm tra user tồn tại
        $user = \App\Models\User::find($userId);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Người dùng không tồn tại'
            ], 404);
        }

        // Kiểm tra $orderTotal hợp lệ
        if (!is_numeric($orderTotal) || $orderTotal < 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tổng giá trị đơn hàng không hợp lệ'
            ], 400);
        }

        // Tìm voucher (không phân biệt hoa thường, khoảng trắng thừa)
        $voucher = Voucher::whereRaw('BINARY code = ?', [$code])->first();
        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không tồn tại'
            ], 404);
        }

        // Kiểm tra các điều kiện của voucher
        if (!$voucher->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không còn hoạt động'
            ], 400);
        }

        // Kiểm tra ngày bắt đầu và ngày kết thúc
        $now = now();
        if ($voucher->start_date && $now->lessThan($voucher->start_date)) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher chưa bắt đầu sử dụng. Ngày bắt đầu: ' . $voucher->start_date->format('d/m/Y')
            ], 400);
        }

        if ($voucher->end_date && $now->greaterThan($voucher->end_date)) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher đã hết hạn'
            ], 400);
        }

        if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
            $voucher->update(['is_active' => false]);
            return response()->json([
                'success' => false,
                'message' => 'Voucher đã hết lượt sử dụng'
            ], 400);
        }

        // Kiểm tra giá trị đơn hàng tối thiểu (min_order_value)
        if ($voucher->min_order_value !== null && $orderTotal < $voucher->min_order_value) {
            return response()->json([
                'success' => false,
                'message' => "Đơn hàng phải có giá trị tối thiểu " . number_format($voucher->min_order_value) . " đ để sử dụng voucher này"
            ], 400);
        }

        // Kiểm tra số lần mỗi người được sử dụng thông qua bảng orders
        $userUsage = \App\Models\Order::where('user_id', $userId)
            ->where('voucher_code', $voucher->code)
            ->count();

        if ($userUsage >= $voucher->usage_per_user) {
            return response()->json([
                'success' => false,
                'message' => 'Bạn đã sử dụng voucher này tối đa số lần cho phép'
            ], 400);
        }

        // Tính toán giảm giá
        if ($voucher->discount_type === 'percent') {
            $discountAmount = $orderTotal * ($voucher->discount_value / 100);
            if ($voucher->max_discount) {
                $discountAmount = min($discountAmount, $voucher->max_discount);
            }
        } else {
            $discountAmount = min($voucher->discount_value, $orderTotal);
        }
        $finalTotal = max($orderTotal - $discountAmount, 0);

        // Tạo description
        if ($voucher->discount_type === 'percent' && $voucher->max_discount) {
            $description = "Giảm {$voucher->discount_value}% (tối đa " . number_format($voucher->max_discount) . " đ)";
        } elseif ($voucher->discount_type === 'percent') {
            $description = "Giảm {$voucher->discount_value}%";
        } else {
            $description = "Giảm " . number_format($voucher->discount_value) . " đ";
        }

        $discount_value = $voucher->discount_value; // Ví dụ: 20
        $max_discount = $voucher->max_discount; // Ví dụ: 1000000
        $discount_type = $voucher->discount_type; // Giả sử có thể là "percent" hoặc "fixed"
        
        // Định dạng discount_value
        if ($discount_type === 'percent') {
            $formatted_discount_value = rtrim(rtrim(number_format($discount_value, 2, '.', ''), '0'), '.') . '%';
        } elseif ($discount_type === 'fixed') {
            $formatted_discount_value = number_format($discount_value, 0, '.', ',') . ' đ';
        } else {
            $formatted_discount_value = $discount_value; // Giá trị mặc định nếu không xác định loại
        }
        
        // Định dạng max_discount với dấu phân cách hàng nghìn
        $formatted_max_discount = number_format($max_discount, 0, '.', ',') . ' đ';
        
        // Tạo mô tả
        $description = "Giảm $formatted_discount_value";
        if ($max_discount > 0) {
            $description .= " (tối đa $formatted_max_discount)";
        }
        
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $voucher->id,
                'discount_code' => $voucher->code,
                'discount_type' => $discount_type,
                'discount_value' => $formatted_discount_value,
                'max_discount' => $voucher->max_discount,
                'description' => $description,
                'final_total' => $finalTotal
            ]
        ], 200);
    }

    public function confirmApply(Request $request)
    {
        // Lấy mã voucher từ request
        $code = trim($request->input('code'));

        if (!$code) {
            return response()->json([
                'success' => false,
                'message' => 'Mã voucher không được để trống'
            ], 400);
        }

        // Tìm voucher (không phân biệt hoa thường, khoảng trắng thừa)
        $voucher = Voucher::whereRaw('BINARY code = ?', [$code])->first();

        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không tồn tại'
            ], 404);
        }

        // Kiểm tra voucher còn hoạt động không
        if (!$voucher->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không còn hoạt động'
            ], 400);
        }

        if ($voucher->isExpired()) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher đã hết hạn'
            ], 400);
        }

        if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
            $voucher->update(['is_active' => false]);
            return response()->json([
                'success' => false,
                'message' => 'Voucher đã hết lượt sử dụng'
            ], 400);
        }

        // Tăng số lượt sử dụng
        $voucher->increment('used_count');

        // Kiểm tra nếu dùng hết lượt thì tắt active
        if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
            $voucher->update(['is_active' => false]);
        }

        return response()->json(
            [
                'success' => true,
                'message' => 'Voucher đã được áp dụng thành công'
            ],
            200
        );
    }

    public function sendVouchers(Request $request)
    {
        $customerIds = $request->input('customerIds');
        $voucherCode = 'VOUCHER-' . strtoupper(uniqid());
        $voucherDescription = 'Giảm 10% cho đơn hàng tiếp theo của bạn!';

        $this->emailService->sendVoucherEmail($customerIds, $voucherCode, $voucherDescription);

        return response()->json(['message' => 'Voucher đã được gửi đến các khách hàng được chọn!']);
    }

    // Gửi voucher cho một người dùng qua email
    public function sendVoucherToUser(Request $request, string $userId): JsonResponse
    {
        // Validate request
        $validator = Validator::make($request->all(), [
            'voucherId' => 'required|exists:vouchers,id',
            'note' => 'nullable|string|max:2000', // Thêm rule cho note, tối đa 2000 ký tự
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        // Tìm user
        $user = User::find($userId);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Người dùng không tồn tại',
            ], 404);
        }

        // Tìm voucher
        $voucher = Voucher::find($request->input('voucherId'));
        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không tồn tại',
            ], 404);
        }

        // Kiểm tra trạng thái voucher
        if (!$voucher->is_active || $voucher->isExpired()) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không còn hoạt động hoặc đã hết hạn',
            ], 400);
        }

        // Chuẩn bị mô tả voucher cho email
        $voucherDescription = $voucher->discount_type === 'percent'
            ? "Giảm {$voucher->discount_value}%"
            : "Giảm " . number_format($voucher->discount_value) . " đ";

        // Lấy ghi chú từ request
        $note = $request->input('note', '');

        // Gửi email
        try {
            $this->emailService->sendVoucherEmail(
                [$user->id],
                $voucher->code,
                $voucherDescription,
                $note // Truyền note vào hàm sendVoucherEmail
            );
        } catch (\Exception $e) {
            Log::error("Failed to send voucher email: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Không thể gửi email voucher, vui lòng thử lại',
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Voucher đã được gửi thành công qua email',
        ], 200);
    }

    // Gửi voucher cho nhiều người dùng qua email
    public function sendVoucherToMultipleUsers(Request $request): JsonResponse
    {
        // Xác thực dữ liệu đầu vào
        $validator = Validator::make($request->all(), [
            'emails' => 'required|array',
            'emails.*' => 'email',
            'voucherId' => 'required|exists:vouchers,id',
            'note' => 'nullable|string|max:2000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $emails = $request->input('emails');
        $voucherId = $request->input('voucherId');

        // Tìm voucher
        $voucher = Voucher::find($voucherId);
        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không tồn tại',
            ], 404);
        }

        // Kiểm tra trạng thái voucher
        if (!$voucher->is_active || $voucher->isExpired()) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher không còn hoạt động hoặc đã hết hạn',
            ], 400);
        }

        // Lấy ghi chú từ request
        $note = $request->input('note', '');

        // Chuẩn bị mô tả voucher cho email
        $voucherDescription = $voucher->discount_type === 'percent'
            ? "Giảm {$voucher->discount_value}%"
            : "Giảm " . number_format($voucher->discount_value) . " đ";

        // Gửi email cho danh sách email
        try {
            $this->emailService->sendVoucherEmailToEmails(
                $emails,
                $voucher->code,
                $voucherDescription,
                $note,
            );
            return response()->json([
                'success' => true,
                'message' => 'Voucher đã được gửi thành công qua email',
            ], 200);
        } catch (\Exception $e) {
            Log::error("Lỗi khi gửi email voucher: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Không thể gửi email voucher 2',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
