<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('title')->nullable();
            $table->string('image')->nullable();
            $table->string('link')->nullable();
            $table->enum('position', [
                'banner_header',
                'banner_home_main',
                'banner_home_top',
                'banner_home_middle',
                'banner_home_bottom',
                'banner_shop_main',
                'banner_home_left',
                'banner_home_right',
                'banner_home_popup',
                'banner_footer'
            ])->default('banner_header'); // Giá trị mặc định là header_banner
            $table->integer('priority')->default(1); // Độ ưu tiên trong vị trí 
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->integer('active')->default(1); // Trạng thái bật/tắt
            $table->softDeletes(); // Thêm cột deleted_at để hỗ trợ soft delete
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('banners');
    }
};
