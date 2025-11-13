<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Role extends Model
{
    use HasFactory;
    protected $table = 'roles';

    protected $fillable = [
        'name',
        'display_name',
    ];

    public function users() {
        return $this->belongsToMany(User::class, 'role_user');
    }

    public function permissions() {
        return $this->belongsToMany(Permission::class, 'role_permissions');
    }

    public function hasPermission($permission) {
        return $this->permissions()->where('name', $permission)->exists();
    }
}
