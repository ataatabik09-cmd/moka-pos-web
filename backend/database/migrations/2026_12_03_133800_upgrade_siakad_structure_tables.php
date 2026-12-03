<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // 1. Master Fakultas
        Schema::create('faculties', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique();
            $table->string('name');
            $table->timestamps();
        });

        // 2. Master Program Studi
        Schema::create('prodis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('faculty_id')->constrained('faculties')->cascadeOnDelete();
            $table->string('code', 20)->unique();
            $table->string('name');
            $table->timestamps();
        });

        // 3. Master Dosen
        Schema::create('lecturers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prodi_id')->nullable()->constrained('prodis')->nullOnDelete();
            $table->string('nidn', 30)->unique();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamps();
        });

        // 4. Hubungkan Users (Mahasiswa) ke Prodi
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('prodi_id')->nullable()->after('nim')->constrained('prodis')->nullOnDelete();
        });

        // 5. Rapikan Courses (Relasi Prodi, Dosen, & Jadwal Atomik 3NF)
        Schema::table('courses', function (Blueprint $table) {
            $table->foreignId('prodi_id')->nullable()->after('semester_id')->constrained('prodis')->nullOnDelete();
            $table->foreignId('lecturer_id')->nullable()->after('quota')->constrained('lecturers')->nullOnDelete();
            $table->string('day', 20)->nullable()->after('lecturer_id');      // Senin, Selasa, dst.
            $table->time('start_time')->nullable()->after('day');
            $table->time('end_time')->nullable()->after('start_time');
            $table->string('room', 50)->nullable()->after('end_time');
            // Kolom lecturer & schedule lama boleh dipertahankan sementara untuk kompatibilitas atau dihapus
        });

        // 6. Fitur Wajib: Tugas Perkuliahan (Assignments)
        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->dateTime('deadline');
            $table->timestamps();
        });

        // 7. Pengumpulan / Nilai Tugas per Peserta KST (krs_items)
        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->foreignId('krs_item_id')->constrained('krs_items')->cascadeOnDelete();
            $table->string('submission_link')->nullable();
            $table->decimal('score', 5, 2)->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();

            $table->unique(['assignment_id', 'krs_item_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assignment_submissions');
        Schema::dropIfExists('assignments');
        Schema::table('courses', function (Blueprint $table) {
            $table->dropForeign(['prodi_id']);
            $table->dropForeign(['lecturer_id']);
            $table->dropColumn(['prodi_id', 'lecturer_id', 'day', 'start_time', 'end_time', 'room']);
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['prodi_id']);
            $table->dropColumn('prodi_id');
        });
        Schema::dropIfExists('lecturers');
        Schema::dropIfExists('prodis');
        Schema::dropIfExists('faculties');
    }
};