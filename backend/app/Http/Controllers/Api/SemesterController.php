<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use Illuminate\Http\Request;

class SemesterController extends Controller
{
    public function index()
    {
        return response()->json(Semester::all());
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Hanya Admin Akademik yang dapat menambah semester.'], 403);
        }

        $validated = $request->validate(['name' => 'required|string|max:255']);
        $semester = Semester::create($validated);

        return response()->json($semester, 201);
    }
}