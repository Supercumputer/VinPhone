<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $table = 'payments';

    protected $fillable = [
        'order_id',
        'amount',
        'gateway',
        'transaction_id',
        'bank_code',
        'pay_type',
        'pay_date',
        'response_code',
        'status',
        'paid_at',
        'raw_response'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
