<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    public function index()
    {
        return response()->json(Course::with('semester')->orderBy('code')->get());
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Akses ditolak. Hanya Admin Akademik.'], 403);
        }

        $validated = $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'code' => 'required|string|max:30|unique:courses,code',
            'name' => 'required|string|max:255',
            'sks' => 'required|integer|min:1|max:6',
            'quota' => 'required|integer|min:0',
            'lecturer' => 'required|string|max:255',
            'schedule' => 'required|string|max:255',
        ]);

        $course = Course::create($validated)->load('semester');

        return response()->json($course, 201);
    }

    public function update(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Akses ditolak. Hanya Admin Akademik.'], 403);
        }

        $course = Course::findOrFail($id);

        $validated = $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'code' => 'required|string|max:30|unique:courses,code,' . $course->id,
            'name' => 'required|string|max:255',
            'sks' => 'required|integer|min:1|max:6',
            'quota' => 'required|integer|min:0',
            'lecturer' => 'required|string|max:255',
            'schedule' => 'required|string|max:255',
        ]);

        $course->update($validated);

        return response()->json($course->load('semester'));
    }

    public function destroy(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Akses ditolak. Hanya Admin Akademik.'], 403);
        }

        Course::findOrFail($id)->delete();

        return response()->json(['message' => 'Mata kuliah berhasil dihapus.']);
    }
}