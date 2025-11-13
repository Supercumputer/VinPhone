<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;

use App\Models\CartDetail;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Post;
use App\Models\Product;
use App\Models\ProductVariantAttributeValue;
use App\Models\Tag;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // \App\Models\User::factory(10)->create();

        // \App\Models\User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);

        $this->call([
            UserSeeder::class,
            RoleSeeder::class,
            PermissionSeeder::class,
            RolePermissionSeeder::class,
            RoleUserSeeder::class,

            // AttributeSeeder::class,
            // AttributeValueSeeder::class,
            // AttributeSeeder::class,
            // AttributeValueSeeder::class,

            // SpecificationSeeder::class,
            // CategorySeeder::class,
            // ProductCategorySeeder::class,
            // ProductSeeder::class,
            // ProductSpecificationSeeder::class,
            // ProductVariantAttributeValue::class,
            // ProductVariantSeeder::class,
            // SpecificationSeeder::class,
            // CategorySeeder::class,
            // ProductCategorySeeder::class,
            // ProductSeeder::class,
            // ProductSpecificationSeeder::class,
            // ProductVariantAttributeValue::class,
            // ProductVariantSeeder::class,

            // PostSeeder::class,
            // BrandSeeder::class,
            // VoucherSeeder::class,
            // PostCategorySeeder::class,
            // PostSeeder::class,
            // BrandSeeder::class,
            // // VoucherSeeder::class,
            // PostCategorySeeder::class,

            // AlbumSeeder::class,
            // AlbumSeeder::class,

            // CommentSeeder::class,
            CommentSeeder::class,

            // StatusSeeder::class,
            // // CartDetail::class,
            // OrderSeeder::class,
            // OrderDetailSeeder::class,
            // OrderStatusSeeder::class,

            // TagSeeder::class,
            // ReviewSeeder::class,
            // BannerSeeder::class,
        ]);
    }
}
