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
        //
        Schema::create('vouchers', function (Blueprint $table) {
            $table->id(); // ID tự động tăng (voucher_id)
            $table->string('code')->unique(); // Mã giảm giá, không trùng lặp
            $table->enum('discount_type', ['percent', 'fixed']); // Loại giảm giá (% hoặc số tiền cố định)
            $table->decimal('discount_value', 10, 2); // Giá trị giảm giá
            $table->decimal('max_discount', 10, 2)->nullable(); // Giá trị giảm giá tối đa
            $table->decimal('min_order_value', 10, 2)->nullable(); // Giá trị đơn hàng tối thiểu để áp dụng
            $table->dateTime('start_date'); // Ngày bắt đầu hiệu lực
            $table->dateTime('end_date')->nullable(); // Ngày hết hạn (có thể để trống)
            $table->integer('max_usage')->default(1); // Số lần sử dụng tối đa
            $table->integer('usage_per_user')->default(1); // Số lần mỗi user có thể sử dụng
            $table->boolean('is_active')->default(true); // Trạng thái voucher (đang hoạt động hoặc không)
            // $table->text('description')->nullable(); // Mô tả voucher
            $table->enum('status', ['active', 'expired', 'used_up', 'no_active'])->default('no_active'); // Áp dụng cho tất cả, sản phẩm hoặc danh mục
            $table->integer('used_count')->default(0); // Số lần voucher đã được sử dụng
            $table->timestamps(); // Tự động tạo created_at và updated_at
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vouchers');
    }
};
