<?php

namespace Database\Seeders;

use App\Models\SaleProductVariant;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SaleProductVariantSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        SaleProductVariant::factory()->count(10)->create();
    }
}
