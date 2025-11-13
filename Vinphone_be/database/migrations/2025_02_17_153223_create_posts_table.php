<?php

use App\Models\PostCategory;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_category_id')->nullable()->constrained('post_categories')->onDelete('cascade'); // Đúng
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('cascade'); // Đúng
            $table->string('title', 255)->unique();
            $table->longText('content')->nullable();
            $table->string('image')->nullable();
            $table->unsignedInteger('views')->default(0);
            $table->integer('active')->default(1);
            $table->softDeletes();
            $table->timestamps();
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
