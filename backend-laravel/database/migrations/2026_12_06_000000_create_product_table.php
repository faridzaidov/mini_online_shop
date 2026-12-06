<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('Product', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2);
            $table->integer('stock');
            $table->text('category');
            $table->text('imageUrl');
            $table->timestamp('createdAt', 3)->useCurrent();
            $table->timestamp('updatedAt', 3)->useCurrent();
        });

        DB::statement('ALTER TABLE "Product" ADD CONSTRAINT "Product_price_positive" CHECK ("price" > 0 AND "price" <> \'NaN\'::numeric)');
        DB::statement('ALTER TABLE "Product" ADD CONSTRAINT "Product_stock_nonnegative" CHECK ("stock" >= 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('Product');
    }
};
