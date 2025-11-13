<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function getSettings()
    {
        $settings = Setting::pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'message' => 'Lấy danh sách cài đặt thành công!',
            'data' => $settings,
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Danh sách các giá trị cứng để chèn vào bảng settings
        $settings = [
            [
                'key' => 'chat_gpt_key',
                'value' => 'your-chat-gpt-key-here',
                'description' => 'API key cho Chat GPT integration',
            ],
            [
                'key' => 'gemini_key',
                'value' => 'your-gemini-key-here',
                'description' => 'API key cho Gemini integration',
            ],
            [
                'key' => 'falling_effect',
                'value' => 'sakura',
                'description' => 'Loại hiệu ứng hoa rơi (sakura, snow, leaf)',
            ],
            [
                'key' => 'falling_effect_speed',
                'value' => '5',
                'description' => 'Tốc độ rơi của hiệu ứng (1-10)',
            ],
            [
                'key' => 'falling_effect_quantity',
                'value' => '20',
                'description' => 'Số lượng phần tử rơi (10-100)',
            ],
            [
                'key' => 'store_name',
                'value' => 'My Store',
                'description' => 'Tên cửa hàng',
            ],
            [
                'key' => 'store_address',
                'value' => '123 Main Street, Hanoi',
                'description' => 'Địa chỉ cửa hàng',
            ],
            [
                'key' => 'store_phone',
                'value' => '0123456789',
                'description' => 'Số điện thoại cửa hàng',
            ],
            [
                'key' => 'store_email',
                'value' => 'contact@mystore.com',
                'description' => 'Email liên hệ của cửa hàng',
            ],
        ];

        try {
            // Xóa toàn bộ dữ liệu hiện tại (tùy chọn, nếu muốn reset)
            // Setting::truncate();

            // Chèn các giá trị cứng vào bảng settings
            foreach ($settings as $setting) {
                Setting::updateOrCreate(
                    ['key' => $setting['key']],
                    [
                        'value' => $setting['value'],
                        'description' => $setting['description'],
                    ]
                );
            }

            return response()->json([
                'message' => 'Cài đặt đã được tạo thành công!',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Lỗi khi tạo cài đặt: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function updateSettings(Request $request)
    {
        $settings = $request->all();

        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value]
            );
        }

        $newSettings = Setting::pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'data' => $newSettings,
            'message' => 'Cập nhật cài đặt thành công!',
        ], 200);
    }
   
}
