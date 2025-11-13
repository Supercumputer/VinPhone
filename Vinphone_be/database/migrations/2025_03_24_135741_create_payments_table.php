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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('order_id');       // liên kết với bảng orders
            $table->decimal('amount', 15, 2);             // số tiền thanh toán
            $table->string('gateway');                    // vnpay / momo / zalopay...
            $table->string('transaction_id')->nullable(); // mã giao dịch bên cổng thanh toán
            $table->string('bank_code')->nullable();      // bank code nếu cổng có trả
            $table->string('pay_type')->nullable();       // qr / app / atm / ibank...
            $table->string('pay_date')->nullable();       // thời gian thanh toán
            $table->string('response_code')->nullable();  // mã phản hồi (vnp_ResponseCode, resultCode)
            $table->enum('status', ['success', 'fail', 'pending'])->default('pending');
            $table->timestamp('paid_at')->nullable();     // thời gian thanh toán
            $table->json('raw_response')->nullable();     // lưu toàn bộ data gốc từ cổng thanh toán
            $table->timestamps();

            // Nếu cần có thể thêm foreign key
            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
