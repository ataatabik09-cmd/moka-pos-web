<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Krs;
use App\Models\KrsItem;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class KrsController extends Controller
{
    public function index(Request $request)
    {
        $query = Krs::with(['user', 'items.course.semester'])->latest();

        if ($request->user()->role !== 'admin') {
            $query->where('user_id', $request->user()->id);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_ids' => 'required|array|min:1',
            'course_ids.*' => 'required|exists:courses,id',
        ]);

        $courseIds = array_unique($validated['course_ids']);

        return DB::transaction(function () use ($request, $courseIds) {
            $courses = Course::with('semester')->whereIn('id', $courseIds)->lockForUpdate()->get();
            $totalSks = $courses->sum('sks');

            if ($totalSks > 24) {
                return response()->json(['message' => 'Batas maksimal pengambilan KRS adalah 24 SKS.'], 422);
            }

            foreach ($courses as $course) {
                if ($course->quota <= 0) {
                    return response()->json([
                        'message' => "Kuota kelas mata kuliah {$course->name} ({$course->code}) sudah penuh."
                    ], 422);
                }
            }

            $krs = Krs::create([
                'user_id' => $request->user()->id,
                'krs_number' => 'KRS-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4)),
                'total_sks' => $totalSks,
                'status' => 'Disetujui',
            ]);

            foreach ($courses as $course) {
                KrsItem::create([
                    'krs_id' => $krs->id,
                    'course_id' => $course->id,
                    'sks' => $course->sks,
                    'grade' => null,
                ]);
                $course->decrement('quota', 1);
            }

            $semesterName = $courses->first()?->semester?->name ?? 'Ganjil 2026/2027';
            $totalAmount = 1500000 + ($totalSks * 250000);

            Payment::create([
                'user_id' => $request->user()->id,
                'krs_id' => $krs->id,
                'invoice_number' => 'INV-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4)),
                'semester_name' => $semesterName,
                'total_sks' => $totalSks,
                'amount' => $totalAmount,
                'payment_method' => 'BRIVA UKSW',
                'status' => 'Belum Lunas',
            ]);

            return response()->json($krs->load(['user', 'items.course.semester']), 201);
        });
    }

    public function updateGrade(Request $request, $itemId)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Dosen / Admin Akademik yang dapat menginput nilai.'], 403);
        }

        $validated = $request->validate([
            'grade' => 'nullable|in:A,AB,B,BC,C,D,E',
        ]);

        $item = KrsItem::findOrFail($itemId);
        $item->update(['grade' => $validated['grade']]);

        return response()->json($item->load('course'));
    }
}