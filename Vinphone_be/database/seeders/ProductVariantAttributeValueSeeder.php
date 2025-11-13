<?php

namespace Database\Seeders;

use App\Models\ProductVariantAttributeValue;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductVariantAttributeValueSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        ProductVariantAttributeValue::factory(10)->create();
    }
}
