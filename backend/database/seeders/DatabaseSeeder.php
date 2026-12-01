<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Semester;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin Akademik FTI',
            'nim' => '670000001',
            'email' => 'admin@siasat.uksw.edu',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Atabik Maulana Firdaus',
            'nim' => '672024062',
            'email' => '672024062@student.uksw.edu',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
        ]);

        $ganjil = Semester::create(['name' => 'Ganjil 2026/2027']);
        $genap = Semester::create(['name' => 'Genap 2026/2027']);

        $courses = [
            [
                'semester_id' => $ganjil->id,
                'code' => 'TI401',
                'name' => 'Tugas Rancang (TR)',
                'sks' => 4,
                'quota' => 35,
                'lecturer' => 'Dr. Ir. Hendry, M.Kom.',
                'schedule' => 'Selasa, 08:00 - 11:00 (FTI 465)',
            ],
            [
                'semester_id' => $ganjil->id,
                'code' => 'TI302',
                'name' => 'Pemrograman Web Lanjut',
                'sks' => 3,
                'quota' => 40,
                'lecturer' => 'Yos Richard Beeh, S.T., M.Cs.',
                'schedule' => 'Rabu, 10:00 - 13:00 (Lab FTI 302)',
            ],
            [
                'semester_id' => $ganjil->id,
                'code' => 'TI305',
                'name' => 'Sistem Basis Data Terdistribusi',
                'sks' => 3,
                'quota' => 38,
                'lecturer' => 'Suprihadi, S.Si., M.Kom.',
                'schedule' => 'Kamis, 08:00 - 11:00 (FTI 312)',
            ],
            [
                'semester_id' => $ganjil->id,
                'code' => 'TI308',
                'name' => 'Jaringan Komputer & Keamanan',
                'sks' => 3,
                'quota' => 30,
                'lecturer' => 'Radius Tanone, S.Kom., M.Cs.',
                'schedule' => 'Jumat, 09:00 - 12:00 (Lab Jarkom)',
            ],
            [
                'semester_id' => $ganjil->id,
                'code' => 'TI310',
                'name' => 'Interaksi Manusia dan Komputer',
                'sks' => 3,
                'quota' => 45,
                'lecturer' => 'Kristoko Dwi Hartomo, M.Kom.',
                'schedule' => 'Senin, 13:00 - 16:00 (FTI 401)',
            ],
            [
                'semester_id' => $genap->id,
                'code' => 'TI315',
                'name' => 'Riset Operasi & Optimasi',
                'sks' => 3,
                'quota' => 40,
                'lecturer' => 'Dr. Hanna Arini Parhusip, M.Sc.',
                'schedule' => 'Selasa, 13:00 - 16:00 (FTI 304)',
            ],
        ];

        foreach ($courses as $course) {
            Course::create($course);
        }
    }
}