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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name', 255);
            $table->string('email', 255)->unique();
            $table->string('phone', 22)->unique()->nullable();
            $table->string('password', 255);
            $table->date('birthday')->nullable();
            $table->string('avatar', 255)->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->boolean('active')->default(1);
            $table->enum('deactivation_reason', ['spam', 'inappropriate_language', 'policy_violation', 'other'])->nullable();

            $table->timestamp('email_verified')->nullable();
            $table->string('email_verification_code', 255)->nullable();
            $table->timestamp('email_verification_expires_at')->nullable();
            $table->rememberToken();

            $table->string('google_id', 255)->nullable();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
