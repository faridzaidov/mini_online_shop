<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE TYPE "Role" AS ENUM (\'USER\', \'ADMIN\')');
        DB::statement('CREATE TABLE "User" (
            "id" UUID NOT NULL DEFAULT gen_random_uuid(),
            "name" VARCHAR(100) NOT NULL,
            "email" VARCHAR(254) NOT NULL,
            "passwordHash" TEXT NOT NULL,
            "role" "Role" NOT NULL DEFAULT \'USER\',
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT "User_pkey" PRIMARY KEY ("id")
        )');
        DB::statement('CREATE UNIQUE INDEX "User_email_key" ON "User"("email")');
    }

    public function down(): void
    {
        DB::statement('DROP TABLE IF EXISTS "User"');
        DB::statement('DROP TYPE IF EXISTS "Role"');
    }
};
