<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Validation\ValidationException;

class ReturnRequest extends Model
{
    use HasFactory;

    // Các trạng thái và lý do dùng dưới dạng constant để tránh hardcode
    public const STATUS_PENDING = 'pending';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_REFUNDED = 'refunded';

    public const REASON_DEFECT = 'product_defect';
    public const REASON_WRONG_ITEM = 'wrong_item';
    public const REASON_NOT_AS_DESCRIBED = 'not_as_described';
    public const REASON_CHANGE_OF_MIND = 'change_of_mind';

    public const RETURN_METHOD_IN_STORE = 'in_store';
    public const RETURN_METHOD_SHIPPED = 'shipped';

    protected $fillable = [
        'return_code',
        'order_id',
        'order_detail_id',
        'user_id',
        'quantity', // Số lượng trả lại
        'return_method', // Phương thức trả hàng
        'processed_by',
        'reason',
        'status',
        'refund_amount',
        'refund_method',
        'description',
        'admin_note',
        'approved_at',
        'refunded_at',
        'cancelled_at',
        'meta_data', // Thêm trường meta_data vào fillable
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'refunded_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'refund_amount' => 'decimal:2',
        'quantity' => 'integer',
        'meta_data' => 'array', // Ép kiểu meta_data thành mảng để dễ xử lý
    ];

    // Tự động sinh mã và kiểm tra số lượng khi tạo hoặc cập nhật
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            $model->return_code = $model->generateReturnCode();
            $model->validateQuantity($model);

            // Tự động tạo snapshot meta_data nếu chưa có
            if (!$model->meta_data) {
                $model->meta_data = $model->generateMetaData();
            }
        });

        static::updating(function ($model) {
            $model->validateQuantity($model);
        });
    }

    // Tạo snapshot thông tin đơn hàng và người dùng
    protected function generateMetaData(): array
    {
        $user = $this->user;

        return [
            'user' => [
                'id' => $user ? $user->id : null,
                'name' => $user ? $user->name : null,
                'email' => $user ? $user->email : null,
                'phone' => $user ? $user->phone : null,
                'avatar' => $user ? $user->avatar : null,
            ],
        ];
    }

    // Kiểm tra số lượng trả lại
    protected function validateQuantity($model)
    {
        $orderDetail = $model->orderDetail;
        if (!$orderDetail) {
            throw ValidationException::withMessages([
                'quantity' => 'Không tìm thấy chi tiết đơn hàng liên quan.',
            ]);
        }

        $purchasedQuantity = $orderDetail->quantity ?? 0;
        if ($model->quantity <= 0) {
            throw ValidationException::withMessages([
                'quantity' => 'Số lượng trả lại phải lớn hơn 0.',
            ]);
        }

        if ($model->quantity > $purchasedQuantity) {
            throw ValidationException::withMessages([
                'quantity' => 'Số lượng trả lại không được vượt quá số lượng đã mua (' . $purchasedQuantity . ').',
            ]);
        }
    }

    // Quan hệ với các model khác
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function orderDetail()
    {
        return $this->belongsTo(OrderDetail::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function processedBy()
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    public function images()
    {
        return $this->hasMany(ReturnImage::class);
    }

    // Helper methods
    public function generateReturnCode(): string
    {
        return 'RET-' . now()->format('Ymd') . '-' . \Str::upper(\Str::random(4));
    }

    public function isApproved(): bool
    {
        return $this->status === self::STATUS_APPROVED;
    }

    public function canBeCancelled(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public static function getReasons(): array
    {
        return [
            self::REASON_DEFECT,
            self::REASON_WRONG_ITEM,
            self::REASON_NOT_AS_DESCRIBED,
            self::REASON_CHANGE_OF_MIND
        ];
    }

    public static function getReturnMethods(): array
    {
        return [
            self::RETURN_METHOD_IN_STORE,
            self::RETURN_METHOD_SHIPPED
        ];
    }

    public function statusHistories()
    {
        return $this->hasMany(ReturnRequestHistory::class);
    }

    public function scopeFilter($query, $filters)
    {
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['return_code'])) {
            $query->where('return_code', 'like', '%' . $filters['return_code'] . '%');
        }

        if (!empty($filters['date_from']) && !empty($filters['date_to'])) {
            $query->whereBetween('created_at', [$filters['date_from'], $filters['date_to']]);
        }

        if (!empty($filters['product_name'])) {
            $query->whereHas('orderDetail.product', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['product_name'] . '%');
            });
        }

        if (!empty($filters['user_name'])) {
            $query->whereHas('user', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['user_name'] . '%');
            });
        }

        if (!empty($filters['return_method'])) {
            $query->where('return_method', $filters['return_method']);
        }

        return $query;
    }
}