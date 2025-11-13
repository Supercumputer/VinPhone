<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'products';
    protected $fillable = [
        'sku',
        'slug',
        'name',
        'description',
        'short_description',
        'img_path',
        'price',
        'sale_price',
        'sale_percent',
        'stock',
        'views',
        'brand_id',
        'type',
        'rollback_sale_type',
        'rollback_sale_value',
        'active'
    ];

    protected $dates = ['deleted_at'];

    public function categories()
    {
        return $this->belongsToMany(Category::class, 'product_category', 'product_id', 'category_id');
    }


    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function albums()
    {
        return $this->hasMany(Album::class);
    }

    public function productVariants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class);
    }

    public function specifications()
    {
        return $this->belongsToMany(Specification::class, 'product_specification', 'product_id', 'specification_id')
            ->withPivot('value');
    }

    public function orderDetails()
    {
        return $this->hasMany(OrderDetail::class);
    }

    public function favorites()
    {
        return $this->morphToMany(User::class, 'favoriteable', 'favorites', 'favoriteable_id', 'user_id');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'product_id')->whereNull('parent_id'); // Lọc ra các đánh giá gốc
    }

    public function sales()
    {
        return $this->belongsToMany(Sale::class, 'sale_product_variant')
            ->withPivot(['discount_type', 'discount_value']);
    }



}
