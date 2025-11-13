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
        Schema::create('return_requests', function (Blueprint $table) {
            $table->id();
            $table->string('return_code')->unique(); // VD: RET-20241001-001
            $table->foreignId('order_id')->constrained()->cascadeOnDelete(); // Liên kết với đơn hàng
            $table->foreignId('order_detail_id')->constrained()->cascadeOnDelete(); // Liên kết với sản phẩm cụ thể
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('quantity')->default(1); // Số lượng sản phẩm trả lại
            $table->enum('return_method', ['in_store', 'shipped']); // Phương thức trả hàng: tại cửa hàng hoặc gửi

            // Lý do
            $table->enum('reason', [
                'product_defect',
                'wrong_item',
                'not_as_described',
                'change_of_mind'
            ]);
            $table->text('description')->nullable();

            // Trạng thái
            $table->enum('status', [
                'pending',      //chưa giải quyết
                'approved',     //tán thành
                'rejected',     //Từ chối
                'refunded',     //hoàn tiền
            ])->default('pending');

            // Hoàn tiền
            $table->decimal('refund_amount', 12, 2)->nullable();
            $table->enum('refund_method', ['bank_transfer', 'cash'])->nullable();

            // Quản lý
            $table->foreignId('processed_by')->nullable()->constrained('users'); // Admin xử lý
            $table->text('admin_note')->nullable();

            $table->json('meta_data')->nullable(); // Lưu thông tin đơn hàng và người dùng

            $table->timestamp('approved_at')->nullable();
            $table->timestamp('refunded_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('return_requests');
    }
};
