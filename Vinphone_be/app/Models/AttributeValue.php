<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AttributeValue extends Model
{
    use HasFactory, SoftDeletes; // Kích hoạt xóa mềm
    protected $table = 'attribute_values';
    protected $fillable = [
        'attribute_id',
        'name',
        'slug',
        'description',
    ];

   

    function product_variants()
    {
        return $this->belongsToMany(ProductVariant::class, 'product_variant_attribute_value', 'product_variant_id', 'attribute_value_id');
    }
    protected $dates = ['deleted_at'];


    public function attribute()
    {
        return $this->belongsTo(Attribute::class, 'attribute_id');
    }
}
