<?php

use App\Models\User;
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
        Schema::create('addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(User::class)->constrained()->cascadeOnDelete();
            $table->string('receiver_name', 255);
            $table->string('receiver_phone', 22);
            $table->string('province_id', 10);  // Ví dụ: "01"
            $table->string('district_id', 10);  // Ví dụ: "001" 
            $table->string('ward_id', 10);      // Ví dụ: "00001"
            $table->string('street');
            $table->string('province_name');
            $table->string('district_name');
            $table->string('ward_name');
            $table->text('full_address')->nullable();
            $table->boolean('is_default')->default(false);
            
            $table->timestamps();

            $table->unique(['user_id', 'province_id', 'district_id', 'ward_id', 'street']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('addresses');
    }
};
