import { useEffect, useState } from 'react';
import axios from 'axios';
import { Building2, GraduationCap, Users, Calendar, Plus, Trash2, Pencil, Check, X } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function MasterAcademicPage() {
  const [activeTab, setActiveTab] = useState('faculties');

  // Data master
  const [faculties, setFaculties] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [semesters, setSemesters] = useState([]);

  // Form states
  const [facultyForm, setFacultyForm] = useState({ code: '', name: '' });
  const [prodiForm, setProdiForm] = useState({ faculty_id: '', code: '', name: '' });
  const [lecturerForm, setLecturerForm] = useState({ prodi_id: '', nidn: '', name: '', email: '' });
  const [semesterName, setSemesterName] = useState('');

  // Edit state khusus Semester
  const [editingSemesterId, setEditingSemesterId] = useState(null);
  const [editingSemesterName, setEditingSemesterName] = useState('');

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const loadAllData = async () => {
    try {
      const [fRes, pRes, lRes, sRes] = await Promise.all([
        axios.get(`${API_URL}/faculties`, { headers }),
        axios.get(`${API_URL}/prodis`, { headers }),
        axios.get(`${API_URL}/lecturers`, { headers }),
        axios.get(`${API_URL}/semesters`, { headers }),
      ]);
      setFaculties(fRes.data);
      setProdis(pRes.data);
      setLecturers(lRes.data);
      setSemesters(sRes.data);

      setProdiForm((prev) => ({ ...prev, faculty_id: prev.faculty_id || fRes.data[0]?.id || '' }));
      setLecturerForm((prev) => ({ ...prev, prodi_id: prev.prodi_id || pRes.data[0]?.id || '' }));
    } catch (err) {
      console.error('Gagal memuat data master akademik:', err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // --- HANDLER FAKULTAS ---
  const handleAddFaculty = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/faculties`, facultyForm, { headers });
      setFacultyForm({ code: '', name: '' });
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah fakultas.');
    }
  };

  const handleDeleteFaculty = async (id) => {
    if (!confirm('Hapus fakultas ini? Prodi di bawahnya juga akan terhapus.')) return;
    await axios.delete(`${API_URL}/faculties/${id}`, { headers });
    loadAllData();
  };

  // --- HANDLER PRODI ---
  const handleAddProdi = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/prodis`, prodiForm, { headers });
      setProdiForm({ faculty_id: faculties[0]?.id || '', code: '', name: '' });
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah program studi.');
    }
  };

  const handleDeleteProdi = async (id) => {
    if (!confirm('Hapus program studi ini?')) return;
    await axios.delete(`${API_URL}/prodis/${id}`, { headers });
    loadAllData();
  };

  // --- HANDLER DOSEN ---
  const handleAddLecturer = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/lecturers`, lecturerForm, { headers });
      setLecturerForm({ prodi_id: prodis[0]?.id || '', nidn: '', name: '', email: '' });
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah dosen.');
    }
  };

  const handleDeleteLecturer = async (id) => {
    if (!confirm('Hapus data dosen ini?')) return;
    await axios.delete(`${API_URL}/lecturers/${id}`, { headers });
    loadAllData();
  };

  // --- HANDLER SEMESTER ---
  const handleAddSemester = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/semesters`, { name: semesterName }, { headers });
      setSemesterName('');
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah periode semester.');
    }
  };

  const handleUpdateSemester = async (id) => {
    try {
      await axios.put(`${API_URL}/semesters/${id}`, { name: editingSemesterName }, { headers });
      setEditingSemesterId(null);
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah semester.');
    }
  };

  const handleDeleteSemester = async (id) => {
    if (!confirm('Hapus periode semester ini?')) return;
    await axios.delete(`${API_URL}/semesters/${id}`, { headers });
    loadAllData();
  };

  const tabs = [
    { id: 'faculties', label: 'Fakultas', icon: Building2, count: faculties.length },
    { id: 'prodis', label: 'Program Studi', icon: GraduationCap, count: prodis.length },
    { id: 'lecturers', label: 'Dosen', icon: Users, count: lecturers.length },
    { id: 'semesters', label: 'Periode Semester', icon: Calendar, count: semesters.length },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <h1 className="text-lg font-bold text-slate-900">Master Data Akademik</h1>
        <p className="text-xs text-slate-500">
          Kelola data Fakultas, Program Studi, Dosen Pengampu, dan Periode Akademik (Semester).
        </p>
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                active
                  ? 'bg-red-800 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-red-950 text-amber-300' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FAKULTAS */}
      {activeTab === 'faculties' && (
        <div className="space-y-4">
          <form onSubmit={handleAddFaculty} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
            <input
              required
              placeholder="Kode Fakultas (misal: FTI)"
              value={facultyForm.code}
              onChange={(e) => setFacultyForm({ ...facultyForm, code: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm md:w-48"
            />
            <input
              required
              placeholder="Nama Fakultas (misal: Fakultas Teknologi Informasi)"
              value={facultyForm.name}
              onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm flex-1"
            />
            <button type="submit" className="flex items-center justify-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Tambah Fakultas
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Fakultas</th>
                  <th className="px-4 py-3 text-center">Jumlah Prodi</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {faculties.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-red-800">{f.code}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{f.name}</td>
                    <td className="px-4 py-3 text-center">{f.prodis?.length || 0} Prodi</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteFaculty(f.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {faculties.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-slate-400">Belum ada data fakultas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PROGRAM STUDI */}
      {activeTab === 'prodis' && (
        <div className="space-y-4">
          <form onSubmit={handleAddProdi} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              required
              value={prodiForm.faculty_id}
              onChange={(e) => setProdiForm({ ...prodiForm, faculty_id: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="">-- Pilih Fakultas --</option>
              {faculties.map((f) => (
                <option key={f.id} value={f.id}>{f.code} - {f.name}</option>
              ))}
            </select>
            <input
              required
              placeholder="Kode Prodi (misal: TI)"
              value={prodiForm.code}
              onChange={(e) => setProdiForm({ ...prodiForm, code: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Nama Program Studi (misal: Teknik Informatika)"
              value={prodiForm.name}
              onChange={(e) => setProdiForm({ ...prodiForm, name: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <button type="submit" className="flex items-center justify-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Tambah Prodi
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Program Studi</th>
                  <th className="px-4 py-3">Fakultas Induk</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {prodis.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-red-800">{p.code}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-slate-600">{p.faculty?.name || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteProdi(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {prodis.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-slate-400">Belum ada data program studi.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DOSEN */}
      {activeTab === 'lecturers' && (
        <div className="space-y-4">
          <form onSubmit={handleAddLecturer} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3">
            <select
              value={lecturerForm.prodi_id}
              onChange={(e) => setLecturerForm({ ...lecturerForm, prodi_id: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="">-- Pilih Prodi --</option>
              {prodis.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              required
              placeholder="NIDN / NIP"
              value={lecturerForm.nidn}
              onChange={(e) => setLecturerForm({ ...lecturerForm, nidn: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Nama Lengkap & Gelar"
              value={lecturerForm.name}
              onChange={(e) => setLecturerForm({ ...lecturerForm, name: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email Dosen"
              value={lecturerForm.email}
              onChange={(e) => setLecturerForm({ ...lecturerForm, email: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <button type="submit" className="flex items-center justify-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Tambah Dosen
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">NIDN</th>
                  <th className="px-4 py-3">Nama Dosen</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Program Studi</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {lecturers.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-red-800">{l.nidn}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{l.name}</td>
                    <td className="px-4 py-3 text-slate-600">{l.email}</td>
                    <td className="px-4 py-3 text-slate-600">{l.prodi?.name || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteLecturer(l.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {lecturers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-6 text-center text-slate-400">Belum ada data dosen.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PERIODE SEMESTER */}
      {activeTab === 'semesters' && (
        <div className="space-y-4">
          <form onSubmit={handleAddSemester} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
            <input
              required
              placeholder="Nama Periode Semester (misal: Antara 2026/2027)"
              value={semesterName}
              onChange={(e) => setSemesterName(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm flex-1"
            />
            <button type="submit" className="flex items-center justify-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Tambah Semester
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3 w-20">ID</th>
                  <th className="px-4 py-3">Periode Kuliah / Semester</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {semesters.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-slate-500">#{s.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {editingSemesterId === s.id ? (
                        <input
                          value={editingSemesterName}
                          onChange={(e) => setEditingSemesterName(e.target.value)}
                          className="border rounded px-2 py-1 text-sm w-full max-w-sm"
                        />
                      ) : (
                        s.name
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {editingSemesterId === s.id ? (
                        <>
                          <button
                            onClick={() => handleUpdateSemester(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold"
                          >
                            <Check className="w-3.5 h-3.5" /> Simpan
                          </button>
                          <button
                            onClick={() => setEditingSemesterId(null)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-semibold"
                          >
                            <X className="w-3.5 h-3.5" /> Batal
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingSemesterId(s.id);
                              setEditingSemesterName(s.name);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 text-amber-800 text-xs font-semibold hover:bg-amber-200"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteSemester(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}