<?php

namespace Database\Factories;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Banner>
 */
class BannerFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $positions = [
            'header_banner', 
            'home_main_banner', 
            'home_top_banner', 
            'home_middle_banner',
            'home_student_offer_banner', 
            'home_payment_offer_banner', 
            'home_promo_store_banner', 
            'home_bottom_banner', 
            'shop_main_banner', 
            'home_posission_banner', 
            'banner_home_popup',
            'footer_banner'
        ];

        $startDate = Carbon::now()->subDays(rand(0, 30)); // Ngẫu nhiên từ 30 ngày trước
        $endDate = (rand(0, 1) == 1) ? $startDate->copy()->addDays(rand(5, 30)) : null; // Có thể NULL

        return [
            'title' => $this->faker->sentence(),
            'image' => $this->faker->imageUrl(),
            'link' => $this->faker->url,
            'position' => $this->faker->randomElement($positions),
            'priority' => rand(1, 5),
            'start_date' => $startDate,
            'end_date' => $endDate,
            'active' => ($endDate && $endDate->isPast()) ? 0 : 1, // Tự động tắt nếu hết hạn
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
