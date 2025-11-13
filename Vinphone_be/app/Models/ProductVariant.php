<?php

namespace App\Models;
use App\Models\AttributeValue;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProductVariant extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'product_variants';

    protected $fillable = [
        'product_id',
        'sku',
        'price',
        'stock',
        'sale_percent', // Giam %
        'sale_price',
        'rollback_sale_type', // Loại giảm giá
        'rollback_sale_value', // Giá trị giảm giá
        'active'
    ];

    public function product(){
        return $this->belongsTo(Product::class,'product_id');
    }

    // public function attribute_values(){
    //     return $this->belongsToMany(AttributeValue::class, 'product_variant_attribute_value', 'product_variant_id', 'attribute_value_id');
    // }

    public function attributeValues()
    {
        return $this->belongsToMany(AttributeValue::class, 'product_variant_attribute_value', 'product_variant_id', 'attribute_value_id');
    }

    public function albums(){
        return $this->hasMany(Album::class);
    }

    // Một sản phẩm (biến thể) có thể nằm trong nhiều chi tiết đơn hàng
    public function orderDetails()
    {
        return $this->hasMany(OrderDetail::class);
    }


    public function sales()
    {
        return $this->belongsToMany(Sale::class, 'sale_product_variant')
                    ->withPivot(['discount_type', 'discount_value']);
    }
}
