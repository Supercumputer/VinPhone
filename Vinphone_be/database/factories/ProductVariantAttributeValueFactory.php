<?php

namespace Database\Factories;

use App\Models\AttributeValue;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductVariantAttributeValue>
 */
class ProductVariantAttributeValueFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {

            return [
                'product_variant_id' => ProductVariant::query()->inRandomOrder()->first()->id ?? ProductVariant::factory(),
                'attribute_value_id' => AttributeValue::query()->inRandomOrder()->first()->id ?? AttributeValue::factory(),
            ];

    }
}
