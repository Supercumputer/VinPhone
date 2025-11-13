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
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Tên chương trình sale
            $table->text('description')->nullable(); // Mô tả chương trình sale
            $table->dateTime('start_time'); // Thời gian bắt đầu
            $table->dateTime('end_time')->nullable(); // Thời gian kết thúc
            $table->integer('status_action')->default(0); // Trạng thái là chương trình giảm giá hay hoàn tiền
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
        Schema::dropIfExists('sales');
    }
};
