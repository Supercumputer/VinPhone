<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Status extends Model
{
    use HasFactory;

    protected $table = 'statuses';

    protected $fillable = [
        'name',
        'descriptions'
    ];

    public function orders()
    {
        return $this->belongsToMany(Order::class, 'order_status', 'status_id', 'order_id')
        ->withPivot('created_at', 'changed_by')
            ->withTimestamps();
    }

}
