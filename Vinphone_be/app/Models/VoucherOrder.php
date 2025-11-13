<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VoucherOrder extends Model
{
    use HasFactory;

    protected $table = 'voucher_orders'; // Tên bảng

    public $timestamps = false; // Không có cột `created_at` và `updated_at`

    protected $fillable = [
        'order_id',
        'user_id',
        'voucher_id',
        'discount_applied',
    ];

    /**
     * Quan hệ với bảng Voucher (Many-to-One)
     */
    public function voucher()
    {
        return $this->belongsTo(Voucher::class);
    }

    /**
     * Quan hệ với bảng Order (Many-to-One)
     */
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Quan hệ với bảng User (Many-to-One)
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
