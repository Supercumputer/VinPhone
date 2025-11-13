<?php

use App\Models\Brand;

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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('sku', 255)->unique();
            $table->foreignIdFor(Brand::class)->constrained()->cascadeOnDelete();
            $table->string('name', 255)->unique();
            $table->string('slug', 255)->unique();
            $table->string('img_path', 255);
            $table->longText('description')->nullable();
            $table->string('short_description', 255)->nullable();
            $table->integer('active')->default(1);
            $table->decimal('price', 10, 2)->nullable();
            $table->unsignedInteger('stock')->default(0)->nullable();
            $table->decimal('sale_price', 10, 2)->nullable();
            $table->unsignedTinyInteger('sale_percent')->nullable();
            $table->integer('views')->default(0);
            $table->string('rollback_sale_type', 50)->nullable();
            $table->decimal('rollback_sale_value', 10, 2)->nullable();
            $table->enum('type', ['simple', 'variable'])->default('simple');
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
