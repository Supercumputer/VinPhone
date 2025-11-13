<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Voucher>
 */
class VoucherFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startDate = $this->faker->dateTimeBetween('-1 month', 'now');
        $endDate = $this->faker->dateTimeBetween('now', '+1 month');
        $maxUsage = $this->faker->numberBetween(10, 100);
        $usedCount = $this->faker->numberBetween(0, $maxUsage);
        $isActive = $this->faker->boolean(80); // 80% cơ hội là active

        // Xác định trạng thái voucher dựa theo logic
        if (!$isActive) {
            $status = Voucher::STATUS_NO_ACTIVE;
        } elseif (now()->greaterThan($endDate)) {
            $status = Voucher::STATUS_EXPIRED;
        } elseif ($usedCount >= $maxUsage) {
            $status = Voucher::STATUS_USED_UP;
        } else {
            $status = Voucher::STATUS_ACTIVE;
        }

        // Lấy ID admin tạo/cập nhật chỉ một lần
        $adminId = User::inRandomOrder()->value('id');

        return [
            'code' => strtoupper($this->faker->bothify('VOUCHER-####')),
            'discount_type' => $this->faker->randomElement(['percent', 'fixed']),
            'discount_value' => $this->faker->randomFloat(2, 5, 50),
            'min_order_value' => $this->faker->optional()->randomFloat(2, 100, 1000),
            'start_date' => $startDate,
            'end_date' => $endDate,
            'max_usage' => $maxUsage,
            'usage_per_user' => $this->faker->numberBetween(1, 5),
            'is_active' => $isActive,
            'description' => $this->faker->sentence(),
            'used_count' => $usedCount,
            'status' => $status,
            'created_by' => $adminId,
            'updated_by' => $adminId,
        ];
    }
}
