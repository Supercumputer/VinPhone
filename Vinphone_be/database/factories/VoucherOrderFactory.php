<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\VoucherOrder>
 */
class VoucherOrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'voucher_id' =>  Voucher::factory(),
            'order_id' =>Order::factory(),
            'user_id' =>  User::inRandomOrder()->value('id'),
            'discount_applied' => $this->faker->randomFloat(2, 5000, 500000), // Giảm giá từ 5k - 500k
        ];
    }
}
