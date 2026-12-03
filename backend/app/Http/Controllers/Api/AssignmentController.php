<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\KrsItem;
use Illuminate\Http\Request;

class AssignmentController extends Controller
{
    // Tampilkan daftar tugas beserta status pengumpulan peserta KST
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Assignment::with(['course', 'submissions.krsItem.krs.user']);

        if ($user->role !== 'admin') {
            // Mahasiswa hanya melihat tugas dari mata kuliah yang ada di KRS-nya
            $courseIds = KrsItem::whereHas('krs', fn($q) => $q->where('user_id', $user->id))
                ->pluck('course_id');
            $query->whereIn('course_id', $courseIds);
        }

        return response()->json($query->latest()->get());
    }

    // Admin/Dosen membuat tugas baru
    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Dosen/Admin yang dapat membuat tugas.'], 403);
        }

        $data = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'required|date',
        ]);

        $assignment = Assignment::create($data);

        // Otomatis buatkan slot tugas untuk semua mahasiswa yang mengambil mata kuliah ini
        $krsItems = KrsItem::where('course_id', $data['course_id'])->get();
        foreach ($krsItems as $item) {
            AssignmentSubmission::create([
                'assignment_id' => $assignment->id,
                'krs_item_id' => $item->id,
            ]);
        }

        return response()->json($assignment->load(['course', 'submissions.krsItem.krs.user']), 201);
    }

    // Mahasiswa mengumpulkan link/jawaban tugas
    public function submit(Request $request, $id)
    {
        $user = $request->user();
        $data = $request->validate([
            'submission_link' => 'required|string|max:500',
        ]);

        $submission = AssignmentSubmission::where('assignment_id', $id)
            ->whereHas('krsItem.krs', fn($q) => $q->where('user_id', $user->id))
            ->firstOrFail();

        $submission->update([
            'submission_link' => $data['submission_link'],
            'submitted_at' => now(),
        ]);

        return response()->json($submission);
    }

    // Admin/Dosen memberi nilai tugas
    public function grade(Request $request, $submissionId)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Dosen/Admin yang dapat menilai tugas.'], 403);
        }

        $data = $request->validate([
            'score' => 'required|numeric|min:0|max:100',
        ]);

        $submission = AssignmentSubmission::findOrFail($submissionId);
        $submission->update(['score' => $data['score']]);

        return response()->json($submission);
    }
}