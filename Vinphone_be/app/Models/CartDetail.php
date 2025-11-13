<?php

namespace App\Models;

use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CartDetail extends Model
{
    use HasFactory;
    protected $table = 'cart_details';
    protected $fillable = ['cart_id', 'product_id', 'product_variant_id', 'quantity'];
    
    public function cart()
    {
        return $this->belongsTo(Cart::class); // Sửa khóa chính phù hợp
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
    public function productVariant()
    {
        return $this->belongsTo(ProductVariant::class);
    }

}
