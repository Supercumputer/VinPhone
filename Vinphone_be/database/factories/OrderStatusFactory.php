<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Status;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\OrderStatus>
 */
class OrderStatusFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::inRandomOrder()->first()?->id ?? Order::factory()->create()->id,
            'status_id' => Status::inRandomOrder()->first()?->id ?? Status::factory()->create()->id,
            'created_at'  => now(),
            'changed_by'  => User::inRandomOrder()->value('id'),
        ];
    }
}
