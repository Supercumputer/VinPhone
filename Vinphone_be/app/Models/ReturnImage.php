<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReturnImage extends Model
{
    use HasFactory;

    protected $fillable = [
        'return_request_id',
        'image_path',
        'is_main' // Thêm trường xác định ảnh chính
    ];

    protected $casts = [
        'is_main' => 'boolean'
    ];

    public function returnRequest()
    {
        return $this->belongsTo(ReturnRequest::class);
    }

    // Helper method để lấy URL đầy đủ
    public function getImageUrlAttribute(): string
    {
        return asset('storage/' . $this->image_path);
    }
}
