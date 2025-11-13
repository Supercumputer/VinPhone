<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SaleProductVariant extends Model
{
    use HasFactory;

    protected $table = 'sale_product_variant';


    protected $fillable = ['sale_id', 'product_id', 'product_variant_id',  'discount_type',
    'discount_value','created_at','updated_at'];

    
}
