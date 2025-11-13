<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::insert(
            [
                [
                    'name' => 'Admin',
                    'email' => 'admin@gmail.com',
                    'password' => Hash::make('123456'),
                    'phone' => '0338973258',
                    'gender' => 'male',
                    'birthday' => '2003-01-01',
                    'active' => 1,
                    'created_at' => now(),
                    'updated_at' => now()
                ]
            ]
        );
    }
}
