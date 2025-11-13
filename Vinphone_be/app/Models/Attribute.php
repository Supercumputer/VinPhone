<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Attribute extends Model
{
    use HasFactory, SoftDeletes; // Kích hoạt xóa mềm
    protected $table = 'attributes';
    protected $fillable = [
        'name',
        'slug',
        'description',
        'priority',
        'active',
    ];

    public function attributeValues()
    {
        return $this->hasMany(AttributeValue::class);
    }

    protected $dates = ['deleted_at'];
}
