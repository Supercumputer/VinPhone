<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{

    use HasFactory;
    protected $table = 'orders';

    protected $fillable = [
        'user_id',
        'tracking_number',
        'user_name',
        'user_email',
        'user_phone',
        'user_address',
        'voucher_id',
        'voucher_code',
        'voucher_value',
        'voucher_type',
        'payment_method',
        'payment_status',
        'total_price',
        'final_price',
        'note',
    ];

    public function statuses()
    {
        return $this->belongsToMany(Status::class, 'order_status', 'order_id', 'status_id')
            ->withPivot('created_at') // Nếu cần lấy thời gian cập nhật trạng thái
            ->orderBy('order_status.created_at', 'desc'); // Lấy trạng thái mới nhất
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Một đơn hàng có nhiều chi tiết đơn hàng
    public function orderDetails()
    {
        return $this->hasMany(OrderDetail::class);
    }

    public function voucher()
    {
        return $this->belongsTo(Voucher::class);
    }
    public function latestStatus()
    {
        return $this->belongsToMany(Status::class, 'order_status')
            ->withPivot('changed_by', 'created_at')
            ->orderByPivot('created_at', 'desc')
            ->limit(1);
    }

    public function getLatestStatusAttribute()
{
    return $this->statuses()
        ->orderBy('order_status.created_at', 'desc')
        ->first(); // ✅ luôn trả về 1 model hoặc null
}

    public function statusHistory()
    {
        return $this->belongsToMany(Status::class, 'order_status')
            ->withPivot('changed_by', 'created_at')
            ->orderByPivot('created_at', 'desc');
    }

    // Helper method để kiểm tra trạng thái
    public function isDelivered(): bool
    {
        return optional($this->latest_status)->id === 4 ||6;
    }
}
