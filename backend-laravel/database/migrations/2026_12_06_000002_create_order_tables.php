<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("CREATE TYPE \"OrderStatus\" AS ENUM ('pending', 'confirmed', 'delivered', 'cancelled')");
        DB::statement('CREATE TABLE "Order" (
            "id" UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
            "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
            "name" VARCHAR(100) NOT NULL,
            "phone" VARCHAR(32) NOT NULL,
            "address" TEXT NOT NULL,
            "totalPrice" DECIMAL(30,2) NOT NULL,
            "status" "OrderStatus" NOT NULL DEFAULT \'pending\',
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT "Order_totalPrice_positive" CHECK ("totalPrice" > 0 AND "totalPrice" <> \'NaN\'::numeric)
        )');
        DB::statement('CREATE INDEX "Order_userId_idx" ON "Order"("userId")');
        DB::statement('CREATE TABLE "OrderItem" (
            "id" UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
            "orderId" UUID NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE,
            "productId" UUID NOT NULL,
            "productName" VARCHAR(100) NOT NULL,
            "imageUrl" TEXT,
            "quantity" INTEGER NOT NULL,
            "unitPrice" DECIMAL(12,2) NOT NULL,
            CONSTRAINT "OrderItem_quantity_positive" CHECK ("quantity" > 0),
            CONSTRAINT "OrderItem_unitPrice_positive" CHECK ("unitPrice" > 0 AND "unitPrice" <> \'NaN\'::numeric)
        )');
        DB::statement('CREATE UNIQUE INDEX "OrderItem_orderId_productId_key" ON "OrderItem"("orderId", "productId")');
    }

    public function down(): void
    {
        DB::statement('DROP TABLE IF EXISTS "OrderItem"');
        DB::statement('DROP TABLE IF EXISTS "Order"');
        DB::statement('DROP TYPE IF EXISTS "OrderStatus"');
    }
};
