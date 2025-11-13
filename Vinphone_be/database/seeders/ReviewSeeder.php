<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Review;
use App\Models\User;
use App\Models\Product;

class ReviewSeeder extends Seeder {
    public function run() {
        // Lấy danh sách người dùng và sản phẩm
        $users = User::pluck('id')->toArray();
        $products = Product::pluck('id')->toArray();

        if (empty($users) || empty($products)) {
            echo "⚠️ Hãy chạy seed cho Users và Products trước!\n";
            return;
        }

        // 🌟 Tạo 10 reviews chính (không có parent_id)
        $reviews = [];
        for ($i = 1; $i <= 50; $i++) {
            $reviews[] = Review::create([
                'user_id'    => $users[array_rand($users)],
                'product_id' => $products[array_rand($products)],
                'rating'     => rand(1, 5),
                'comment'    => "Đây là đánh giá chính số $i",
                'parent_id'  => null,
            ]);
        }

        // // 🗨️ Tạo 15 phản hồi cho các review trên
        // // 🗨️ Chỉ admin mới có thể phản hồi, mỗi review có một phản hồi cảm ơn
        // foreach ($reviews as $review) {
        //     Review::create([
        //         'user_id'    => $users[array_rand($users)],
        //         'product_id' => $review->product_id,
        //         'rating'     => null, // Phản hồi không cần rating
        //         'comment'    => "Cảm ơn bạn đã đánh giá sản phẩm!", // Phản hồi cảm ơn
        //         'parent_id'  => $review->id,
        //     ]);
        // }
    }
}

