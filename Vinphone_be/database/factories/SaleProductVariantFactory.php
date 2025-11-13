<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Sale;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\SaleProductVariant>
 */
class SaleProductVariantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Chỉ lấy những sản phẩm có active = 1
        $product = Product::where('active', 1)->inRandomOrder()->first();
    
        // Nếu không tìm thấy sản phẩm nào active = 1, return một mảng rỗng để tránh lỗi
        if (!$product) {
            return [];
        }
    
        // Tìm biến thể sản phẩm dựa trên product_id đã chọn, chỉ lấy biến thể có active = 1
        $productVariant = ProductVariant::where('product_id', $product->id)
            ->where('active', 1)
            ->inRandomOrder()
            ->first();
    
      // Kiểm tra nếu không tìm thấy biến thể sản phẩm thì trả về null
    $productVariantId = $productVariant ? $productVariant->id : null;
    
    return [
        'sale_id' => Sale::inRandomOrder()->value('id'), // Lấy một id của sale ngẫu nhiên
        'product_id' => $product->id,
        'product_variant_id' => $productVariantId, // Nếu không có biến thể thì để null
        'discount_type' => $this->faker->randomElement(['percent', 'fixed']), // Chọn loại giảm giá ngẫu nhiên
        'discount_value' => $this->faker->randomFloat(2, 1, 100), // Giá trị giảm giá ngẫu nhiên
        'created_at' => now(),
        'updated_at' => now(),
    ];
    }
    
}
