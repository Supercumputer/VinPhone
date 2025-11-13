<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\OrderDetail>
 */
class OrderDetailFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Lấy order, product và product_variant ngẫu nhiên từ DB để tránh lỗi
        $order = Order::inRandomOrder()->first() ?? Order::factory()->create();
        $product = Product::inRandomOrder()->first() ?? Product::factory()->create();
        $productVariant = ProductVariant::where('product_id', $product->id)->inRandomOrder()->first();

        $price = $this->faker->randomFloat(2, 50, 1000); // Giá ngẫu nhiên từ 50 đến 1000
        $quantity = $this->faker->numberBetween(1, 10); // Số lượng từ 1 đến 10
        $totalPrice = $price * $quantity; // Tổng giá

        return [
            'order_id'   => $order->id,
            'product_id'   => $product->id,
            'product_variant_id' => $productVariant ? $productVariant->id : null, // Cho phép null nếu không có variant
            'price' => $price,
            'quantity' => $quantity,
            'total_price' => $totalPrice,
            'meta_data' => json_encode([
                'color' => $this->faker->safeColorName(),
                // 'size'  => $this->faker->randomElement(['S', 'M', 'L', 'XL']), // Thêm kích thước vào meta
            ]), // Meta data ngẫu nhiên
        ];
    }
}
