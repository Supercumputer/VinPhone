<?php

namespace Database\Seeders;

use App\Models\VoucherOrder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class VoucherOrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        VoucherOrder::factory()->count(5)->create();
    }
}
