<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PostCategory extends Model
{
    use HasFactory, SoftDeletes; // Kích hoạt xóa mềm
    protected $table = 'post_categories';

    // Các trường có thể được gán hàng loạt (Mass Assignment)
    protected $fillable = ['name', 'description'];


   protected $dates = ['deleted_at'];

   public function posts()
    {
        return $this->hasMany(Post::class);
    }

   
}
