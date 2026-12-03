<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {$table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();$table->foreignId('krs_id')->nullable()->constrained('krs')->nullOnDelete();
            $table->string('invoice_number')->unique();$table->string('semester_name');
            $table->integer('total_sks')->default(0);$table->bigInteger('amount');
            $table->string('payment_method')->default('BRIVA UKSW');$table->enum('status', ['Belum Lunas', 'Lunas'])->default('Belum Lunas');
            $table->timestamp('paid_at')->nullable();$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};