<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Category>
 */
class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->unique()->words(2, true), // Tạo tên không trùng
            'description' => $this->faker->sentence(), // Mô tả ngẫu nhiên
            'image' => $this->faker->url, // Ảnh giả
            'parent_id' => rand(1, 10) > 7 ? Category::inRandomOrder()->first()?->id : null, // 30% có danh mục cha
            'active' => $this->faker->boolean(80), // 80% là 1 (active), 20% là 0 (inactive)
            'slug' => $this->faker->unique()->slug(), // Slug không trùng
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
