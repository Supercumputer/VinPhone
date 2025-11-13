<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Address extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'province_id',
        'district_id',
        'ward_id',
        'street',
        'province_name',
        'district_name',
        'ward_name',
        'full_address',
        'is_default',
        'receiver_name',
        'receiver_phone'
    ];

    public function getFullAddressAttribute()
    {
        return collect([
            $this->street,
            $this->ward_name,
            $this->district_name,
            $this->province_name
        ])->filter()->join(', ');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
