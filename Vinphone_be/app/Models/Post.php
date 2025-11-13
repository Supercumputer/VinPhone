<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Post extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'posts';

    protected $fillable = [
        'title',
        'content',
        'image',
        'views',
        'post_category_id',
        'user_id',
        'active',
    ];
    protected $dates = ['deleted_at'];

    public function post_category()
    {
        return $this->belongsTo(PostCategory::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function comments()
    {
        return $this->hasMany(Comment::class)->latest('created_at');
    }

   

    public function tags()
    {
        return $this->belongsToMany(Tag::class);
    }

    public function favorites()
    {
        return $this->morphMany(Favorite::class, 'favoriteable');
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($post) {
            if ($post->isForceDeleting()) {
                // Xóa vĩnh viễn comments niflower
                $post->comments()->forceDelete();
            } else {
                // Xóa mềm comments
                $post->comments()->delete();
            }
        });

        static::restoring(function ($post) {
            // Khôi phục comments
            $post->comments()->withTrashed()->restore();
        });
    }
}
