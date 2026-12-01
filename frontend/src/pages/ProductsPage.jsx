import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function ProductsPage() {
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    semester_id: '',
    code: '',
    name: '',
    sks: 3,
    quota: 40,
    lecturer: '',
    schedule: '',
  });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    const [cRes, sRes] = await Promise.all([
      axios.get(`${API_URL}/courses`, { headers }),
      axios.get(`${API_URL}/semesters`, { headers }),
    ]);
    setCourses(cRes.data);
    setSemesters(sRes.data);
    if (sRes.data.length > 0 && !form.semester_id) {
      setForm((prev) => ({ ...prev, semester_id: sRes.data[0].id }));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      semester_id: semesters[0]?.id || '',
      code: '',
      name: '',
      sks: 3,
      quota: 40,
      lecturer: '',
      schedule: '',
    });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({
      semester_id: c.semester_id,
      code: c.code,
      name: c.name,
      sks: c.sks,
      quota: c.quota,
      lecturer: c.lecturer,
      schedule: c.schedule,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_URL}/courses/${editingId}`, form, { headers });
      } else {
        await axios.post(`${API_URL}/courses`, form, { headers });
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan mata kuliah.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus mata kuliah ini?')) return;
    await axios.delete(`${API_URL}/courses/${id}`, { headers });
    loadData();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Manajemen Master Mata Kuliah</h1>
          <p className="text-xs text-slate-500">Pengaturan kode MK, bobot SKS, kuota kelas, dosen pengampu, dan jadwal kuliah.</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Tambah Mata Kuliah
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Nama Mata Kuliah</th>
              <th className="px-4 py-3">Semester</th>
              <th className="px-4 py-3">Dosen & Jadwal</th>
              <th className="px-4 py-3 text-center">SKS</th>
              <th className="px-4 py-3 text-center">Kuota</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-bold text-red-800">{c.code}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.semester?.name}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <p className="font-medium text-slate-800">{c.lecturer}</p>
                  <p>{c.schedule}</p>
                </td>
                <td className="px-4 py-3 text-center font-semibold">{c.sks}</td>
                <td className="px-4 py-3 text-center">{c.quota}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => openEdit(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 text-amber-800 text-xs font-semibold hover:bg-amber-200"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900">
                {editingId ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah Baru'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kode MK</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="TI402"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                <select
                  value={form.semester_id}
                  onChange={(e) => setForm({ ...form, semester_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Mata Kuliah</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Rekayasa Perangkat Lunak"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah SKS</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  required
                  value={form.sks}
                  onChange={(e) => setForm({ ...form, sks: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kuota Kelas</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.quota}
                  onChange={(e) => setForm({ ...form, quota: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dosen Pengampu</label>
              <input
                required
                value={form.lecturer}
                onChange={(e) => setForm({ ...form, lecturer: e.target.value })}
                placeholder="Nama Dosen & Gelar"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jadwal & Ruang</label>
              <input
                required
                value={form.schedule}
                onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                placeholder="Senin, 09:00 - 12:00 (FTI 465)"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border text-sm font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-red-800 text-white text-sm font-semibold"
              >
                Simpan Mata Kuliah
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}