<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariantAttributeValue extends Model
{
    use HasFactory;
    protected $table = 'product_variant_attribute_value';

    protected $primaryKey = ['product_variant_id', 'attribute_value_id'];

    public $incrementing = false; // Vì không có cột ID

    public $timestamps = false;

    protected $fillable = ['product_variant_id', 'attribute_value_id'];

    public function productVariant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }

    public function attributeValue(): BelongsTo
    {
        return $this->belongsTo(AttributeValue::class, 'attribute_value_id');
    }
}
