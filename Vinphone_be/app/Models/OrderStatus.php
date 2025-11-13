<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class OrderStatus extends Model
{
    use HasFactory;


    protected $table = 'order_status';

    protected $fillable = [
        'status_id', 
        'order_id', 
        'created_at', 
        'changed_by'
    ];
    public $timestamps = false;
   

    // Thêm quan hệ với status
    public function status()
    {
        return $this->belongsTo(Status::class);
    }

    // Thêm quan hệ với user (người thay đổi trạng thái)
    public function user()
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
