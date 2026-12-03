<?php

namespace Database\Seeders;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Attendance;
use App\Models\Course;
use App\Models\Faculty;
use App\Models\Krs;
use App\Models\KrsItem;
use App\Models\Lecturer;
use App\Models\Payment;
use App\Models\Prodi;
use App\Models\Semester;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Master Fakultas & Program Studi
        $fti = Faculty::create([
            'code' => 'FTI',
            'name' => 'Fakultas Teknologi Informasi',
        ]);

        $prodiTI = Prodi::create([
            'faculty_id' => $fti->id,
            'code' => 'TI',
            'name' => 'Teknik Informatika',
        ]);

        Prodi::create([
            'faculty_id' => $fti->id,
            'code' => 'SI',
            'name' => 'Sistem Informasi',
        ]);

        // 2. Akun Pengguna (Admin & Mahasiswa terhubung ke Prodi TI)
        User::create([
            'name' => 'Admin Akademik FTI',
            'nim' => '670000001',
            'prodi_id' => $prodiTI->id,
            'email' => 'admin@siasat.uksw.edu',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        $mahasiswa = User::create([
            'name' => 'Atabik Maulana Firdaus',
            'nim' => '672024062',
            'prodi_id' => $prodiTI->id,
            'email' => '672024062@student.uksw.edu',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
        ]);

        // 3. Master Dosen Pengampu
        $dosenHendry = Lecturer::create([
            'prodi_id' => $prodiTI->id,
            'nidn' => '0615087501',
            'name' => 'Dr. Ir. Hendry, M.Kom.',
            'email' => 'hendry@uksw.edu',
        ]);

        $dosenYos = Lecturer::create([
            'prodi_id' => $prodiTI->id,
            'nidn' => '0622048802',
            'name' => 'Yos Richard Beeh, S.T., M.Cs.',
            'email' => 'yos.beeh@uksw.edu',
        ]);

        $dosenSuprihadi = Lecturer::create([
            'prodi_id' => $prodiTI->id,
            'nidn' => '0610117801',
            'name' => 'Suprihadi, S.Si., M.Kom.',
            'email' => 'suprihadi@uksw.edu',
        ]);

        $dosenRadius = Lecturer::create([
            'prodi_id' => $prodiTI->id,
            'nidn' => '0604098601',
            'name' => 'Radius Tanone, S.Kom., M.Cs.',
            'email' => 'radius.tanone@uksw.edu',
        ]);

        $dosenKristoko = Lecturer::create([
            'prodi_id' => $prodiTI->id,
            'nidn' => '0619037602',
            'name' => 'Kristoko Dwi Hartomo, M.Kom.',
            'email' => 'kristoko@uksw.edu',
        ]);

        $dosenHanna = Lecturer::create([
            'prodi_id' => $prodiTI->id,
            'nidn' => '0612057301',
            'name' => 'Dr. Hanna Arini Parhusip, M.Sc.',
            'email' => 'hanna.parhusip@uksw.edu',
        ]);

        // 4. Master Periode Semester
        $ganjil = Semester::create(['name' => 'Ganjil 2026/2027']);
        $genap = Semester::create(['name' => 'Genap 2026/2027']);

        // 5. Master Mata Kuliah & Jadwal Kuliah
        $coursesData = [
            [
                'semester_id' => $ganjil->id,
                'prodi_id' => $prodiTI->id,
                'code' => 'TI401',
                'name' => 'Tugas Rancang (TR)',
                'sks' => 4,
                'quota' => 34,
                'lecturer_id' => $dosenHendry->id,
                'lecturer' => $dosenHendry->name,
                'day' => 'Selasa',
                'start_time' => '08:00',
                'end_time' => '11:00',
                'room' => 'FTI 465',
                'schedule' => 'Selasa, 08:00 - 11:00 (FTI 465)',
            ],
            [
                'semester_id' => $ganjil->id,
                'prodi_id' => $prodiTI->id,
                'code' => 'TI302',
                'name' => 'Pemrograman Web Lanjut',
                'sks' => 3,
                'quota' => 39,
                'lecturer_id' => $dosenYos->id,
                'lecturer' => $dosenYos->name,
                'day' => 'Rabu',
                'start_time' => '10:00',
                'end_time' => '13:00',
                'room' => 'Lab FTI 302',
                'schedule' => 'Rabu, 10:00 - 13:00 (Lab FTI 302)',
            ],
            [
                'semester_id' => $ganjil->id,
                'prodi_id' => $prodiTI->id,
                'code' => 'TI305',
                'name' => 'Sistem Basis Data Terdistribusi',
                'sks' => 3,
                'quota' => 38,
                'lecturer_id' => $dosenSuprihadi->id,
                'lecturer' => $dosenSuprihadi->name,
                'day' => 'Kamis',
                'start_time' => '08:00',
                'end_time' => '11:00',
                'room' => 'FTI 312',
                'schedule' => 'Kamis, 08:00 - 11:00 (FTI 312)',
            ],
            [
                'semester_id' => $ganjil->id,
                'prodi_id' => $prodiTI->id,
                'code' => 'TI308',
                'name' => 'Jaringan Komputer & Keamanan',
                'sks' => 3,
                'quota' => 30,
                'lecturer_id' => $dosenRadius->id,
                'lecturer' => $dosenRadius->name,
                'day' => 'Jumat',
                'start_time' => '09:00',
                'end_time' => '12:00',
                'room' => 'Lab Jarkom',
                'schedule' => 'Jumat, 09:00 - 12:00 (Lab Jarkom)',
            ],
            [
                'semester_id' => $ganjil->id,
                'prodi_id' => $prodiTI->id,
                'code' => 'TI310',
                'name' => 'Interaksi Manusia dan Komputer',
                'sks' => 3,
                'quota' => 45,
                'lecturer_id' => $dosenKristoko->id,
                'lecturer' => $dosenKristoko->name,
                'day' => 'Senin',
                'start_time' => '13:00',
                'end_time' => '16:00',
                'room' => 'FTI 401',
                'schedule' => 'Senin, 13:00 - 16:00 (FTI 401)',
            ],
            [
                'semester_id' => $genap->id,
                'prodi_id' => $prodiTI->id,
                'code' => 'TI315',
                'name' => 'Riset Operasi & Optimasi',
                'sks' => 3,
                'quota' => 40,
                'lecturer_id' => $dosenHanna->id,
                'lecturer' => $dosenHanna->name,
                'day' => 'Selasa',
                'start_time' => '13:00',
                'end_time' => '16:00',
                'room' => 'FTI 304',
                'schedule' => 'Selasa, 13:00 - 16:00 (FTI 304)',
            ],
        ];

        $createdCourses = [];
        foreach ($coursesData as $course) {
            $createdCourses[] = Course::create($course);
        }

        // 6. Contoh KRS/KST Awal Mahasiswa
        $krs = Krs::create([
            'user_id' => $mahasiswa->id,
            'krs_number' => 'KRS-20260901-FTI1',
            'total_sks' => 7,
            'status' => 'Disetujui',
        ]);

        $item1 = KrsItem::create([
            'krs_id' => $krs->id,
            'course_id' => $createdCourses[0]->id,
            'sks' => 4,
            'grade' => 'A',
        ]);

        $item2 = KrsItem::create([
            'krs_id' => $krs->id,
            'course_id' => $createdCourses[1]->id,
            'sks' => 3,
            'grade' => 'AB',
        ]);

        // 7. Contoh Tagihan Pembayaran
        Payment::create([
            'user_id' => $mahasiswa->id,
            'krs_id' => $krs->id,
            'invoice_number' => 'INV-20260901-0001',
            'semester_name' => 'Ganjil 2026/2027',
            'total_sks' => 7,
            'amount' => 3250000,
            'payment_method' => 'BRIVA UKSW',
            'status' => 'Lunas',
            'paid_at' => now()->subDays(10),
        ]);

        // 8. Contoh Absensi 3 Pertemuan Awal
        foreach ([$item1, $item2] as $item) {
            for ($m = 1; $m <= 3; $m++) {
                Attendance::create([
                    'krs_item_id' => $item->id,
                    'meeting_number' => $m,
                    'meeting_date' => now()->subWeeks(4 - $m)->toDateString(),
                    'status' => 'Hadir',
                    'notes' => 'Perkuliahan tatap muka',
                ]);
            }
        }

        // 9. Contoh Tugas Perkuliahan & Pengumpulan Peserta KST
        $tugas1 = Assignment::create([
            'course_id' => $createdCourses[0]->id, // TI401 - Tugas Rancang
            'title' => 'Tugas 1: Dokumen SRS & Normalisasi 3NF',
            'description' => 'Kumpulkan tautan Google Drive berisi dokumen SRS lengkap beserta rancangan ERD.',
            'deadline' => now()->addDays(5),
        ]);

        AssignmentSubmission::create([
            'assignment_id' => $tugas1->id,
            'krs_item_id' => $item1->id,
            'submission_link' => 'https://github.com/ataatabik09-cmd/moka-pos-web',
            'score' => 95.00,
            'submitted_at' => now()->subDay(),
        ]);

        $tugas2 = Assignment::create([
            'course_id' => $createdCourses[1]->id, // TI302 - Pemrograman Web Lanjut
            'title' => 'Tugas 2: Implementasi REST API Laravel & React',
            'description' => 'Kumpulkan tautan repositori GitHub proyek full-stack SIAKAD.',
            'deadline' => now()->addDays(7),
        ]);

        AssignmentSubmission::create([
            'assignment_id' => $tugas2->id,
            'krs_item_id' => $item2->id,
        ]);
    }
}