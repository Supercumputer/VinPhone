<?php

namespace Database\Seeders;

use App\Models\Status;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class StatusSeeder extends Seeder
{
    public function run()
    {
        $statuses = [
            'Pending',
            'Confirmed',
            'Shipping',
            'Delivered',
            'Cancelled',
            'Completed',
        ];

        foreach ($statuses as $status) {
            Status::create([
                'name' => $status,
                'descriptions' => fake()->sentence(),
            ]);
        }
    }
}