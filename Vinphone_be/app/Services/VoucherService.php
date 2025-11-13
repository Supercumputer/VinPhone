<?php

namespace App\Services;

use App\Models\Voucher;
use Carbon\Carbon;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class VoucherService
{

    public function disableExpiredVouchers()
    {
        $now = Carbon::now();

        // Cập nhật trạng thái is_active = 0 cho các voucher đã hết hạn
        $count = Voucher::where('end_date', '<', $now)
            ->where('is_active', 1) // Kiểm tra đúng tên cột
            ->update(['is_active' => 0]);

        return $count; // Trả về số lượng voucher đã bị tắt
    }


    // public function getVouchers($filters, $perPage)
    // {
    //     $this->disableExpiredVouchers(); // Tự động cập nhật trạng thái trước khi lấy dữ liệu
    //     $vouchers = Voucher::query();

    //     if (!empty($filters['code'])) {
    //         $vouchers->where('code', 'like', '%' . $filters['code'] . '%');
    //     }

    //     if (!empty($filters['discount_value'])) {
    //         $vouchers->where('discount_value', $filters['discount_value']);
    //     }
    //     if (!empty($filters['discount_type'])) {
    //         $vouchers->where('discount_type', $filters['discount_type']);
    //     }

    //           // Nếu frontend muốn lọc theo trạng thái active
    //     // if (isset($filters['status'])) {
    //     //     $vouchers->where('active', $filters['status']);
    //     // }

    //     return $vouchers->paginate($perPage);
    // }



    public function getVouchers($filters, $perPage)
    {
        $this->disableExpiredVouchers(); // Cập nhật trạng thái trước khi lấy dữ liệu

        $query = Voucher::query();

        if (!empty($filters['code'])) {
            $query->where('code', 'like', '%' . $filters['code'] . '%');
        }

        if (!empty($filters['discount_value'])) {
            $query->where('discount_value', $filters['discount_value']);
        }

        if (!empty($filters['discount_type'])) {
            $query->where('discount_type', $filters['discount_type']);
        }

        // Nếu frontend muốn lọc theo trạng thái active
        if (isset($filters['is_active'])) {
            $query->where('is_active', $filters['is_active']);
        }

        return $query->paginate($perPage);
    }

    public function createVoucher(array $data)
    {
        // Tạo voucher mới
        return Voucher::create($data);
    }

    public function updateVoucher(Voucher $voucher, array $data)
    {
        $voucher->update($data);
        return $voucher;
    }

    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteVoucher($id)
    {
        $voucher = Voucher::find($id);

        if (!$voucher) {
            return false; // Không tìm thấy
        }

        $voucher->delete(); // Xóa mềm
        return true;
    }

    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteVoucher($id)
    {
        $voucher = Voucher::withTrashed()->find($id);

        if (!$voucher) {
            return false;
        }



        $voucher->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    // Khôi phục thương hiệu
    public function restore($id)
    {
        $voucher = Voucher::withTrashed()->find($id);

        if (!$voucher) {
            return false;
        }

        return $voucher->restore(); // Khôi phục dữ liệu
    }

    public function getAllTrash($filters, $perPage)
    {
        $vouchers = Voucher::onlyTrashed();

        if (!empty($filters['code'])) {
            $vouchers->where('code', 'like', '%' . $filters['code'] . '%');
        }

        if (!empty($filters['discount_value'])) {
            $vouchers->where('discount_value', 'like', '%' . $filters['discount_value'] . '%');
        }

        if (!empty($filters['start_date'])) {
            $vouchers->where('start_date', 'like', '%' . $filters['start_date'] . '%');
        }

        if (!empty($filters['end_date'])) {
            $vouchers->where('end_date', $filters['end_date']);
        }

        return $vouchers->paginate($perPage);
    }

    public function forceDeleteVoucherByIds(array $ids)
    {
        $vouchers = Voucher::withTrashed()->whereIn('id', $ids)->get();
        if ($vouchers->isEmpty()) {
            return false;
        }

        return Voucher::withTrashed()->whereIn('id', $ids)->forceDelete();
    }

    public function restoreVoucherByIds(array $ids)
    {
        return Voucher::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deleteVoucherByIds(array $ids)
    {
        return Voucher::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    // public function applyVoucher(string $code, int $userId): JsonResponse
    // {
    //     $voucher = Voucher::where('code', $code)->first();

    //     if (!$voucher) {
    //         return response()->json(['message' => 'Voucher không tồn tại'], 404);
    //     }
    //     if (!$voucher->is_active) {
    //         return response()->json(['message' => 'Voucher đã bị vô hiệu hóa'], 400);
    //     }

    //     if (!$voucher->isAvailable()) {
    //         return response()->json(['message' => 'Voucher đã hết lượt sử dụng'], 400);
    //     }

    //     if (!$voucher->canUserUse($userId)) {
    //         return response()->json(['message' => 'Bạn đã sử dụng voucher này tối đa số lần cho phép'], 400);
    //     }

    //     // Áp dụng voucher thành công
    //     $voucher->incrementUsage();

    //     return response()->json(['message' => 'Voucher áp dụng thành công', 'discount' => $voucher->discount]);
    // }

    public function applyVoucher($code)
    {
        // Tìm voucher (không phân biệt hoa thường, khoảng trắng thừa)
        $voucher = Voucher::whereRaw('BINARY code = ?', [$code])->first();

        if (!$voucher) {
            throw new Exception("Voucher không tồn tại.");
        }

        // Kiểm tra voucher còn hoạt động không
        if (!$voucher->is_active) {
            throw new Exception("Voucher không còn hoạt động.");
        }

        // Kiểm tra voucher đã hết hạn
        if ($voucher->isExpired()) {
            throw new Exception("Voucher đã hết hạn.");
        }

        // Kiểm tra số lần sử dụng của voucher
        if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
            $voucher->update(['is_active' => false]);
            throw new Exception("Voucher đã hết lượt sử dụng.");
        }

        // Tăng số lượt sử dụng
        $voucher->increment('used_count');

        // Kiểm tra nếu dùng hết lượt thì tắt active
        if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
            $voucher->update(['is_active' => false]);
        }

        return $voucher;
    }
}
