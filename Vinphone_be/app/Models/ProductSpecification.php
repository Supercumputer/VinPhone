<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProductSpecification extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'product_specification';

    protected $fillable = [
        'product_id',
        'specification_id',
        'value'
    ];
}
