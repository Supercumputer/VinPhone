<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Sale extends Model
{
    use HasFactory, SoftDeletes; // Kích hoạt xóa mềm

    protected $table = 'sales';

    protected $fillable = [
        'name',
        'description',
        'start_time',
        'end_time',
        'status_action',
        'active'
    ];

    protected $dates = ['deleted_at'];

    public function products()
    {
        return $this->belongsToMany(Product::class, 'sale_product_variant')
                    ->withPivot(['discount_type', 'discount_value']);
    }
    

    public function productVariants()
    {
        return $this->belongsToMany(ProductVariant::class, 'sale_product_variant')
                    ->withPivot(['discount_type', 'discount_value']);
    }
    






      // Scope lấy các chương trình sale đang hoạt động
      public function scopeActive($query)
      {
          return $query->where('active', 1)
              ->where(function ($q) {
                  $q->whereNull('end_time')->orWhere('end_time', '>=', now());
              });
      }

  
      // Hook vào các sự kiện của model
      public static function boot()
      {
          parent::boot();
  
          // Khi tạo mới
          static::creating(function ($sale) {
              self::validateDates($sale);
          });
  
          // Khi cập nhật
          static::updating(function ($sale) {
              self::validateDates($sale);
          });
  
          // Khi lấy dữ liệu từ database
          static::retrieved(function ($sale) {
              if ($sale->end_time && strtotime($sale->end_time) < time()) {
                  $sale->active = 0;
                  $sale->save();
              }
          });
      }
  
      // Kiểm tra logic ngày khi tạo hoặc cập nhật
      private static function validateDates($sale)
      {
          if ($sale->start_time && $sale->end_time) {
              $startTime = strtotime($sale->start_time);
              $endTime = strtotime($sale->end_time);
  
              // Ngày kết thúc phải lớn hơn ngày bắt đầu
              if ($endTime < $startTime) {
                  throw new \Exception("Ngày kết thúc phải lớn hơn ngày bắt đầu.");
              }
  
            //   // Ngày bắt đầu không thể nhỏ hơn ngày hiện tại
            //   if ($startTime < time()) {
            //       throw new \Exception("Ngày bắt đầu không thể nhỏ hơn ngày hiện tại.");
            //   }
          }
      }
}
