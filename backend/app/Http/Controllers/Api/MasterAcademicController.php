<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Faculty;
use App\Models\Prodi;
use App\Models\Lecturer;
use App\Models\Semester;
use Illuminate\Http\Request;

class MasterAcademicController extends Controller
{
    private function checkAdmin(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            abort(403, 'Akses ditolak. Hanya Admin Akademik.');
        }
    }

    // --- FAKULTAS ---
    public function indexFaculties() {
        return response()->json(Faculty::with('prodis')->get());
    }

    public function storeFaculty(Request $request) {
        $this->checkAdmin($request);
        $data = $request->validate([
            'code' => 'required|string|max:20|unique:faculties,code',
            'name' => 'required|string|max:255',
        ]);
        return response()->json(Faculty::create($data), 201);
    }

    public function destroyFaculty(Request $request, $id) {
        $this->checkAdmin($request);
        Faculty::findOrFail($id)->delete();
        return response()->json(['message' => 'Fakultas dihapus']);
    }

    // --- PRODI ---
    public function indexProdis() {
        return response()->json(Prodi::with('faculty')->get());
    }

    public function storeProdi(Request $request) {
        $this->checkAdmin($request);
        $data = $request->validate([
            'faculty_id' => 'required|exists:faculties,id',
            'code' => 'required|string|max:20|unique:prodis,code',
            'name' => 'required|string|max:255',
        ]);
        return response()->json(Prodi::create($data)->load('faculty'), 201);
    }

    public function destroyProdi(Request $request, $id) {
        $this->checkAdmin($request);
        Prodi::findOrFail($id)->delete();
        return response()->json(['message' => 'Prodi dihapus']);
    }

    // --- DOSEN ---
    public function indexLecturers() {
        return response()->json(Lecturer::with('prodi')->get());
    }

    public function storeLecturer(Request $request) {
        $this->checkAdmin($request);
        $data = $request->validate([
            'prodi_id' => 'nullable|exists:prodis,id',
            'nidn' => 'required|string|max:30|unique:lecturers,nidn',
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:lecturers,email',
        ]);
        return response()->json(Lecturer::create($data)->load('prodi'), 201);
    }

    public function destroyLecturer(Request $request, $id) {
        $this->checkAdmin($request);
        Lecturer::findOrFail($id)->delete();
        return response()->json(['message' => 'Dosen dihapus']);
    }

    // --- UPDATE & DELETE SEMESTER (Melengkapi SF-12) ---
    public function updateSemester(Request $request, $id) {
        $this->checkAdmin($request);
        $semester = Semester::findOrFail($id);
        $data = $request->validate(['name' => 'required|string|max:255']);
        $semester->update($data);
        return response()->json($semester);
    }

    public function destroySemester(Request $request, $id) {
        $this->checkAdmin($request);
        Semester::findOrFail($id)->delete();
        return response()->json(['message' => 'Semester dihapus']);
    }
}