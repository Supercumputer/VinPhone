<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductVariant>
 */
class ProductVariantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'product_id' => Product::inRandomOrder()->first()->id ?? null,
            'sku' => $this->faker->unique()->word,
            'price' => $this->faker->randomFloat(2, 1000, 100000),
            'stock' => $this->faker->numberBetween(0, 100),
            'sale_price' => $this->faker->randomFloat(2, 1000, 100000),
            'sale_percent' => $this->faker->numberBetween(0, 100),
            'active' => $this->faker->randomElement([0, 1]),
        ];
    }
}
