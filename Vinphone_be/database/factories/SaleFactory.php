<?php

namespace Database\Factories;

use App\Models\Sale;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Sale>
 */
class SaleFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Lấy thời gian hiện tại
        $currentDate = Carbon::now();

        // Lấy tất cả các sale đã tồn tại và kiểm tra thời gian hoạt động của chúng
        $existingSales = Sale::where('active', 1)
            ->where('start_time', '<=', $currentDate)
            ->where('end_time', '>=', $currentDate)
            ->get();

        // Nếu có chương trình sale nào đã được tạo, đảm bảo rằng thời gian mới không trùng với chương trình nào khác
        $startTime = Carbon::now()->subDays(rand(0, 30)); // Ngẫu nhiên từ 30 ngày trước
        $endTime = $startTime->copy()->addDays(rand(5, 30)); // Luôn có giá trị, lớn hơn startDate ít nhất 5 ngày  

        // Lọc các sale cũ có thời gian trùng với thời gian mới
        foreach ($existingSales as $sale) {
            // Nếu thời gian mới trùng với bất kỳ chương trình sale nào đã có, tạo lại thời gian
            if ($startTime->between($sale->start_time, $sale->end_time) || $endTime->between($sale->start_time, $sale->end_time)) {
                $startTime = Carbon::now()->subDays(rand(0, 30));
                $endTime = $startTime->copy()->addDays(rand(5, 30));
            }
        }

        return [
            'name' => $this->faker->sentence(3), // Sinh tên chương trình sale với 3 từ
            'description' => $this->faker->text(100), // Sinh mô tả chương trình sale (tối đa 100 ký tự)
            'start_time' => $startTime, // Gán thời gian bắt đầu
            'end_time' => rand(0, 1) ? $endTime : null, // 50% có end_time, 50% là null
            'active' => $endTime->isPast() ? 0 : 1, // Tự động tắt nếu chương trình đã kết thúc 
            'created_at' => now(),
            'updated_at' => now(), // Random trạng thái 0 (tắt) hoặc 1 (bật)
        ];
    }
}
