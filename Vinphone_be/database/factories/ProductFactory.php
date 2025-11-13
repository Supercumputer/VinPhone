<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'sku' => strtoupper(fake()->unique()->lexify('PROD????')),
            'name' => fake()->words(3, true),
            'slug' => $this->faker->slug,
            'img_path' => 'images/' . fake()->imageUrl(640, 480, 'tech'),
            'description' => fake()->paragraph(),
            'short_description' => fake()->sentence(),
            'active' => fake()->randomElement([0, 1]),
            'price' => fake()->randomFloat(2, 50, 5000),
            'stock' => fake()->numberBetween(0, 100),
            'sale_price' => fake()->optional()->randomFloat(2, 30, 4000),
            'sale_percent' => fake()->optional()->numberBetween(5, 50),
            'views' => fake()->numberBetween(0, 1000),
            'type' => fake()->randomElement(['simple', 'variable']),
            'brand_id' => Brand::factory(),
        ];
    }
}
