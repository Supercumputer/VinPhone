<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    public function definition(): array
    {
        $voucher = $this->faker->optional()->randomElement(Voucher::all());

        $totalPrice = $this->faker->randomFloat(2, 100, 1000);
        $voucherValue = $voucher ? $this->faker->randomFloat(2, 10, 100) : 0;
        $voucherType = $voucher ? $this->faker->randomElement([0, 1]) : 0; // 0: tiền mặt, 1: %

        $finalPrice = $voucherType === 1
            ? $totalPrice - ($totalPrice * $voucherValue / 100)
            : $totalPrice - $voucherValue;

        return [
            'user_id'          => User::inRandomOrder()->value('id'),
            'tracking_number'  => strtoupper($this->faker->unique()->bothify('ORD#######')),
            'user_name'        => $this->faker->name,
            'user_email'       => $this->faker->unique()->safeEmail,
            'user_phone'       => $this->faker->phoneNumber,
            'user_address'     => $this->faker->address,
            'voucher_id'       => $voucher?->id,
            'voucher_code'     => $voucher?->code ?? null,
            'voucher_value'    => $voucherValue,
            'voucher_type'     => $voucherType,
            'payment_method'   => $this->faker->randomElement(['momo', 'vnpay', 'cod']),
            'payment_status'   => $this->faker->randomElement(['unpaid', 'paid', 'refunded', 'cancelled']),
            'total_price'      => $totalPrice,
            'final_price'      => max($finalPrice, 0), // tránh âm giá
            'note'             => $this->faker->optional()->sentence,
        ];
    }
}
