<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\KrsItem;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        $query = KrsItem::with(['krs.user', 'course.semester', 'attendances']);

        if ($request->user()->role !== 'admin') {
            $query->whereHas('krs', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });
        } elseif ($request->filled('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Dosen / Admin yang dapat mengisi absensi.'], 403);
        }

        $validated = $request->validate([
            'krs_item_id' => 'required|exists:krs_items,id',
            'meeting_number' => 'required|integer|min:1|max:16',
            'meeting_date' => 'required|date',
            'status' => 'required|in:Hadir,Izin,Sakit,Alpha',
            'notes' => 'nullable|string|max:255',
        ]);

        $attendance = Attendance::updateOrCreate(
            [
                'krs_item_id' => $validated['krs_item_id'],
                'meeting_number' => $validated['meeting_number'],
            ],
            [
                'meeting_date' => $validated['meeting_date'],
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? null,
            ]
        );

        return response()->json($attendance, 201);
    }

    // 1. ADMIN: Buka sesi absen untuk 1 mata kuliah & pertemuan tertentu
    public function bukaAbsen(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Dosen / Admin yang dapat membuka absensi.'], 403);
        }

        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'meeting_number' => 'required|integer|min:1|max:16',
            'meeting_date' => 'required|date',
            'notes' => 'nullable|string|max:255',
        ]);

        $krsItems = KrsItem::where('course_id', $validated['course_id'])->get();

        if ($krsItems->isEmpty()) {
            return response()->json(['message' => 'Tidak ada mahasiswa yang mengambil mata kuliah ini.'], 404);
        }

        foreach ($krsItems as $item) {
            $attendance = Attendance::firstOrNew([
                'krs_item_id' => $item->id,
                'meeting_number' => $validated['meeting_number'],
            ]);

            // Jika baru pertama dibuka, set default Alpha. Jika dibuka ulang, pertahankan status yang sudah ada.
            if (!$attendance->exists) {
                $attendance->status = 'Alpha';
            }

            $attendance->meeting_date = $validated['meeting_date'];
            $attendance->is_open = true;
            $attendance->notes = $validated['notes'] ?? $attendance->notes;
            $attendance->save();
        }

        return response()->json([
            'message' => 'Sesi absensi pertemuan ke-' . $validated['meeting_number'] . ' berhasil dibuka.',
        ]);
    }

    // 2. ADMIN: Tutup sesi absen
    public function tutupAbsen(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Dosen / Admin yang dapat menutup absensi.'], 403);
        }

        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'meeting_number' => 'required|integer|min:1|max:16',
        ]);

        $krsItemIds = KrsItem::where('course_id', $validated['course_id'])->pluck('id');

        Attendance::whereIn('krs_item_id', $krsItemIds)
            ->where('meeting_number', $validated['meeting_number'])
            ->update(['is_open' => false]);

        return response()->json([
            'message' => 'Sesi absensi pertemuan ke-' . $validated['meeting_number'] . ' telah ditutup.',
        ]);
    }

    // 3. MAHASISWA: Klik hadir saat sesi dibuka
    public function klikHadir(Request $request, $id)
    {
        $attendance = Attendance::with('krsItem.krs')->findOrFail($id);

        // Pastikan baris absensi milik mahasiswa yang sedang login
        if ($attendance->krsItem->krs->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Anda tidak memiliki akses ke data absensi ini.'], 403);
        }

        // Cek apakah sesi masih dibuka oleh admin/dosen
        if (!$attendance->is_open) {
            return response()->json(['message' => 'Sesi absensi sudah ditutup oleh Dosen / Admin.'], 403);
        }

        $attendance->update([
            'status' => 'Hadir',
            'attended_at' => now(),
        ]);

        return response()->json([
            'message' => 'Absensi berhasil! Status Anda tercatat Hadir.',
            'data' => $attendance,
        ]);
    }
}