<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            ['name' => 'admin',             'display_name' => 'Quản trị viên',              'created_at' => now(), 'updated_at' => now()],
            ['name' => 'staff',             'display_name' => 'Nhân viên',                  'created_at' => now(), 'updated_at' => now()],
            ['name' => 'user',              'display_name' => 'Người dùng',                 'created_at' => now(), 'updated_at' => now()],
        ];

        foreach ($roles as $role) {
            Role::create($role);
        }
    }
}
