<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Voucher extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'vouchers';

    // ===== Trạng thái của voucher =====
    const STATUS_ACTIVE = 'active';      // Thỏa mãn tất cả điều kiện
    const STATUS_EXPIRED = 'expired';    // Hết hạn
    const STATUS_USED_UP = 'used_up';    // Số lượng sử dụng đạt giới hạn
    const STATUS_NO_ACTIVE = 'no_active'; // isActive tắt

    // Danh sách trạng thái
    public static function getStatuses()
    {
        return [
            self::STATUS_ACTIVE,
            self::STATUS_EXPIRED,
            self::STATUS_USED_UP,
            self::STATUS_NO_ACTIVE,
        ];
    }

    // Các trường có thể cập nhật
    protected $fillable = [
        'id',
        'code',
        'discount_type',
        'discount_value',
        'min_order_value',
        'max_discount',
        'start_date',
        'end_date',
        'max_usage',
        'usage_per_user',
        'is_active',
        'description',
        'used_count',
        'created_by',
        'updated_by',
        'status',

    ];

    protected $dates = [
        'start_date',
        'end_date',
        'created_at',
        'updated_at',
        'deleted_at',
    ];

    protected $appends = ['is_expired', 'status']; // Thêm is_expired và status để trả về API

    // ===== Relationships =====
    // public function usages()
    // {
    //     return $this->hasMany(VoucherUsage::class);
    // }

    // public function voucherOrders()
    // {
    //     return $this->hasMany(VoucherOrder::class);
    // }

    public function orders()
{
    return $this->hasMany(Order::class, 'discount_code', 'code');
}


    // ===== Kiểm tra trạng thái =====

    // Kiểm tra voucher hết hạn
    public function isExpired(): bool
    {
        return $this->end_date && Carbon::now()->greaterThan(Carbon::parse($this->end_date));
    }

    // Kiểm tra voucher còn khả dụng không
    public function isAvailable(): bool
    {
        return $this->is_active && $this->used_count < $this->max_usage;
    }

    // Kiểm tra người dùng đã sử dụng bao nhiêu lần
    public function userUsage($userId): int
    {
        return \App\Models\CartDetail::where('user_id', $userId)
            ->where('voucher_id', $this->id)
            ->count();
    }

    // Kiểm tra người dùng có thể sử dụng tiếp không
    public function canUserUse($userId): bool
    {
        return $this->userUsage($userId) < $this->usage_per_user;
    }

    // Cập nhật số lần sử dụng
    public function incrementUsage(): void
    {
        $this->increment('used_count');
    }

    // ===== Tính toán trạng thái =====
    // public function getStatus()
    // {
    //     if ($this->isExpired()) {
    //         return self::STATUS_EXPIRED;
    //     }

    //     if ($this->max_usage !== null && $this->used_count >= $this->max_usage) {
    //         return self::STATUS_USED_UP;
    //     }

    //     if (!$this->is_active) {
    //         return self::STATUS_NO_ACTIVE;
    //     }

    //     return self::STATUS_ACTIVE;
    // }

    public function getStatus()
{
    if ($this->isExpired()) {
        return self::STATUS_EXPIRED;
    }

    if ($this->max_usage !== null && $this->used_count >= $this->max_usage) {
        return self::STATUS_USED_UP;
    }

    if (!$this->is_active) {
        return self::STATUS_NO_ACTIVE;
    }

    return self::STATUS_ACTIVE;
}

    // ===== Hook xử lý tự động =====
    // protected static function booted()
    // {
    //     static::saving(function ($voucher) {
    //         // Tự động cập nhật status trước khi lưu
    //         $status = $voucher->getStatus();
    //         if (!in_array($status, self::getStatuses())) {
    //             throw new \Exception("Invalid status: {$status}");
    //         }
    //         $voucher->status = $status;

    //         // Tự động tắt is_active khi đạt giới hạn sử dụng
    //         if ($voucher->max_usage !== null && $voucher->used_count >= $voucher->max_usage) {
    //             $voucher->is_active = false;
    //         }
    //     });
    // }
//=================================================================================
    // protected static function booted()
    // {
    //     static::saving(function ($voucher) {
    //         // Tự động cập nhật status trước khi lưu
    //         $status = $voucher->getStatus();
    //         if (!in_array($status, self::getStatuses())) {
    //             throw new \InvalidArgumentException("Invalid status: {$status}");
    //         }
    //         $voucher->status = $status;

    //         // Kiểm tra max_usage và used_count trước khi so sánh
    //         if (
    //             isset($voucher->max_usage) && is_numeric($voucher->max_usage) &&
    //             isset($voucher->used_count) && is_numeric($voucher->used_count)
    //         ) {
    //             // Tự động tắt is_active khi đạt giới hạn sử dụng
    //             if ($voucher->used_count >= $voucher->max_usage) {
    //                 $voucher->is_active = false;
    //             }
    //         }
    //     });
    // }

     protected static function booted()
    {
        static::saving(function ($voucher) {
            // Tự động cập nhật status
            $status = $voucher->getStatus();
            if (!in_array($status, self::getStatuses())) {
                throw new \InvalidArgumentException("Invalid status: {$status}");
            }
            $voucher->status = $status;

            // Kiểm tra max_usage và used_count
            if (
                isset($voucher->max_usage) && is_numeric($voucher->max_usage) &&
                isset($voucher->used_count) && is_numeric($voucher->used_count) &&
                $voucher->max_usage > 0 // Đảm bảo max_usage không phải 0
            ) {
                // Nếu used_count bằng hoặc vượt quá max_usage, đặt is_active = 0
                if ($voucher->used_count >= $voucher->max_usage) {
                    $voucher->is_active = 0; // Đặt rõ ràng thành 0 (false)

                }
            }
        });
    }


    // ===== Các trường động trả về API =====
    public function getIsExpiredAttribute()
    {
        return $this->isExpired();
    }

    public function getStatusAttribute()
    {
        return $this->getStatus();
    }

    public function toArray()
    {
        return array_merge(parent::toArray(), [
            'is_expired' => $this->is_expired,
            'status' => $this->status,
        ]);
    }
}
