<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            ['name' => 'manage-users',              'display_name' => 'Quản lý người dùng',                 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-products',           'display_name' => 'Quản lý sản phẩm',                   'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-orders',             'display_name' => 'Quản lý đơn hàng',                   'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-vouchers',           'display_name' => 'Quản lý voucher',                    'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-categories',         'display_name' => 'Quản lý danh mục sản phẩm',          'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-brands',             'display_name' => 'Quản lý thương hiệu sản phẩm',       'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-attributes',         'display_name' => 'Quản lý thuộc tính sản phẩm',        'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-tags',               'display_name' => 'Quản lý tag',                        'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-statuses',           'display_name' => 'Quản lý trạng thái',                 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-post-categories',    'display_name' => 'Quản lý danh mục bài viết',          'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-posts',              'display_name' => 'Quản lý bài viết',                   'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-reviews',            'display_name' => 'Quản lý đánh giá sản phẩm',          'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-comments',           'display_name' => 'Quản lý bình luận',                  'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-specifications',     'display_name' => 'Quản lý thông số mở rộng',           'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-banners',            'display_name' => 'Quản lý banner',                     'created_at' => now(), 'updated_at' => now()],
            ['name' => 'return',                    'display_name' => 'Quản lý hoàn trả',                   'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-sales',              'display_name' => 'Quản lý chương trình giảm giá',      'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-statistical',        'display_name' => 'Quản lý thống kê',                   'created_at' => now(), 'updated_at' => now()],
            ['name' => 'manage-dashboard',          'display_name' => 'Dashboard',                          'created_at' => now(), 'updated_at' => now()],
        ];

        foreach ($permissions as $permission) {
            Permission::create($permission);
        }
    }
}
