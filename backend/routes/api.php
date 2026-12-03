<?php

use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\KrsController;
use App\Http\Controllers\Api\MasterAcademicController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\SemesterController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Master Semester (Periode Kuliah)
    Route::get('/semesters', [SemesterController::class, 'index']);
    Route::post('/semesters', [SemesterController::class, 'store']);
    Route::put('/semesters/{id}', [MasterAcademicController::class, 'updateSemester']);
    Route::delete('/semesters/{id}', [MasterAcademicController::class, 'destroySemester']);

    // Master Fakultas, Prodi, dan Dosen
    Route::get('/faculties', [MasterAcademicController::class, 'indexFaculties']);
    Route::post('/faculties', [MasterAcademicController::class, 'storeFaculty']);
    Route::delete('/faculties/{id}', [MasterAcademicController::class, 'destroyFaculty']);

    Route::get('/prodis', [MasterAcademicController::class, 'indexProdis']);
    Route::post('/prodis', [MasterAcademicController::class, 'storeProdi']);
    Route::delete('/prodis/{id}', [MasterAcademicController::class, 'destroyProdi']);

    Route::get('/lecturers', [MasterAcademicController::class, 'indexLecturers']);
    Route::post('/lecturers', [MasterAcademicController::class, 'storeLecturer']);
    Route::delete('/lecturers/{id}', [MasterAcademicController::class, 'destroyLecturer']);

    // Master Mata Kuliah & Jadwal
    Route::get('/courses', [CourseController::class, 'index']);
    Route::post('/courses', [CourseController::class, 'store']);
    Route::put('/courses/{id}', [CourseController::class, 'update']);
    Route::delete('/courses/{id}', [CourseController::class, 'destroy']);

    // Registrasi KRS/KST & Penilaian
    Route::get('/krs', [KrsController::class, 'index']);
    Route::post('/krs', [KrsController::class, 'store']);
    Route::put('/krs-items/{itemId}/grade', [KrsController::class, 'updateGrade']);

    // Tugas Perkuliahan (Assignments)
    Route::get('/assignments', [AssignmentController::class, 'index']);
    Route::post('/assignments', [AssignmentController::class, 'store']);
    Route::post('/assignments/{id}/submit', [AssignmentController::class, 'submit']);
    Route::put('/assignment-submissions/{submissionId}/grade', [AssignmentController::class, 'grade']);

    // Pembayaran Kuliah
    Route::get('/payments', [PaymentController::class, 'index']);
    Route::put('/payments/{id}/pay', [PaymentController::class, 'pay']);

    // Presensi Perkuliahan
    Route::get('/attendances', [AttendanceController::class, 'index']);
    Route::post('/attendances', [AttendanceController::class, 'store']);
    Route::post('/attendances/buka', [AttendanceController::class, 'bukaAbsen']);
    Route::post('/attendances/tutup', [AttendanceController::class, 'tutupAbsen']);
    Route::post('/attendances/{id}/hadir', [AttendanceController::class, 'klikHadir']);
});