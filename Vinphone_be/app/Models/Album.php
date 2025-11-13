<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Album extends Model
{
    use HasFactory;

    protected $table = 'albums';

    protected $fillable = [
        'product_variant_id',
        'product_id',
        'img_path'
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
    
}
