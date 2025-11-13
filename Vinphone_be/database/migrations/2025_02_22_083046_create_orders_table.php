<?php

use App\Models\User;
use App\Models\Voucher;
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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            // Cho phép user_id null nếu đặt hàng không đăng nhập
            $table->foreignIdFor(User::class)->nullable()->constrained()->nullOnDelete();

            // Thông tin người đặt
            $table->string('user_name'); 
            $table->string('user_email')->nullable();
            $table->string('user_phone');
            $table->string('user_address');

            // Tracking number (mã vận đơn)
            $table->string('tracking_number')->nullable()->unique();

            // Mã giảm giá
            $table->foreignIdFor(Voucher::class)->nullable()->constrained()->nullOnDelete();
            $table->string('voucher_code')->nullable();
            $table->decimal('voucher_value', 10, 2)->nullable();
            $table->string('voucher_type')->nullable();

            // Thanh toán
            $table->string('payment_method');
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid');

            // Tổng tiền và tiền thanh toán cuối
            $table->decimal('total_price', 12, 2);
            $table->decimal('final_price', 12, 2);

            // Ghi chú đơn hàng
            $table->text('note')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
