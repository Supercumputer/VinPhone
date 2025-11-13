<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Banner extends Model
{

    use HasFactory, SoftDeletes; // Kích hoạt xóa mềm

    protected $table = 'banners';
    protected $fillable = ['title','image', 'link', 'position', 'priority', 'start_date', 'end_date', 'active'];

    protected $dates = ['deleted_at'];

    public static function getPositions()
    {
        return [
            'banner_header' => 'Banner Đầu Trang', // Banner nằm ở đầu trang web
            'banner_home_main' => 'Banner Chính Trang Chủ', // Banner lớn nhất, trung tâm trên trang chủ
            'banner_home_top' => 'Banner Trên Cùng Trang Chủ', // Banner trên cùng của trang chủ
            'banner_home_middle' => 'Banner Giữa Trang Chủ', // Banner nằm ở phần giữa trang chủ
            'banner_home_bottom' => 'Banner Dưới Cùng Trang Chủ', // Banner ở cuối trang chủ
            'banner_shop_main' => 'Banner Chính Trang Cửa Hàng', // Banner chính trên trang cửa hàng
            'banner_home_left' => 'Banner Bên Trái Trang Chủ', // Banner nằm ở bên trái trang chủ
            'banner_home_right' => 'Banner Bên Phải Trang Chủ', // Banner nằm ở bên phải trang chủ
            'banner_home_popup' => 'Banner Popup Giữa Trang Chủ', // Banner nằm ở bên phải trang chủ
            'banner_footer' => 'Banner Chân Trang', // Banner ở cuối trang web (footer)
        ];
    }

    // Scope lọc các banner đang hoạt động
    public function scopeActive($query)
    {
        return $query->where('active', 1)
            ->where(function ($q) {
                $q->whereNull('end_date')->orWhere('end_date', '>=', Carbon::today());
            });
    }

    // Kiểm tra ngày khi tạo hoặc cập nhật
    public static function boot()
    {
        parent::boot();

        // Khi tạo mới
        static::creating(function ($banner) {
            self::validateDates($banner);
        });

        // Khi cập nhật
        static::updating(function ($banner) {
            self::validateDates($banner);
        });

        // Khi lấy danh sách
        static::retrieved(function ($banner) {
            if ($banner->end_date && Carbon::parse($banner->end_date)->lt(Carbon::today())) {
                $banner->active = 0;
                $banner->save();
            }
        });
    }

    // Kiểm tra logic ngày
    private static function validateDates($banner)
    {
        if ($banner->active && $banner->end_date) {
            $endDate = Carbon::parse($banner->end_date);
            if ($endDate->lt(Carbon::today())) {
                throw new \Exception("Ngày kết thúc phải lớn hơn hoặc bằng ngày hiện tại.");
            }
        }
    }
}
