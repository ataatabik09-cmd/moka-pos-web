import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function ProductsPage() {
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    semester_id: '',
    prodi_id: '',
    code: '',
    name: '',
    sks: 3,
    quota: 40,
    lecturer_id: '',
    day: 'Senin',
    start_time: '08:00',
    end_time: '10:00',
    room: '',
  });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    const [cRes, sRes, pRes, lRes] = await Promise.all([
      axios.get(`${API_URL}/courses`, { headers }),
      axios.get(`${API_URL}/semesters`, { headers }),
      axios.get(`${API_URL}/prodis`, { headers }),
      axios.get(`${API_URL}/lecturers`, { headers }),
    ]);
    setCourses(cRes.data);
    setSemesters(sRes.data);
    setProdis(pRes.data);
    setLecturers(lRes.data);

    setForm((prev) => ({
      ...prev,
      semester_id: prev.semester_id || sRes.data[0]?.id || '',
      prodi_id: prev.prodi_id || pRes.data[0]?.id || '',
      lecturer_id: prev.lecturer_id || lRes.data[0]?.id || '',
    }));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      semester_id: semesters[0]?.id || '',
      prodi_id: prodis[0]?.id || '',
      code: '',
      name: '',
      sks: 3,
      quota: 40,
      lecturer_id: lecturers[0]?.id || '',
      day: 'Senin',
      start_time: '08:00',
      end_time: '10:00',
      room: '',
    });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({
      semester_id: c.semester_id || '',
      prodi_id: c.prodi_id || '',
      code: c.code,
      name: c.name,
      sks: c.sks,
      quota: c.quota,
      lecturer_id: c.lecturer_id || '',
      day: c.day || 'Senin',
      start_time: c.start_time ? c.start_time.slice(0, 5) : '08:00',
      end_time: c.end_time ? c.end_time.slice(0, 5) : '10:00',
      room: c.room || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const selectedLecturer = lecturers.find((l) => String(l.id) === String(form.lecturer_id));
      const formattedSchedule = `${form.day}, ${form.start_time} - ${form.end_time}${form.room ? ` (${form.room})` : ''}`;

      const payload = {
        ...form,
        lecturer: selectedLecturer ? selectedLecturer.name : '-',
        schedule: formattedSchedule,
      };

      if (editingId) {
        await axios.put(`${API_URL}/courses/${editingId}`, payload, { headers });
      } else {
        await axios.post(`${API_URL}/courses`, payload, { headers });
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

  const formatScheduleDisplay = (c) => {
    if (c.day && c.start_time && c.end_time) {
      return `${c.day}, ${c.start_time.slice(0, 5)} - ${c.end_time.slice(0, 5)}${c.room ? ` (${c.room})` : ''}`;
    }
    return c.schedule || '-';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Manajemen Master Mata Kuliah & Jadwal</h1>
          <p className="text-xs text-slate-500">Pengaturan kode MK, prodi, bobot SKS, kuota kelas, dosen pengampu, dan jadwal kuliah.</p>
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
              <th className="px-4 py-3">Prodi & Semester</th>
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
                <td className="px-4 py-3 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">{c.prodi?.name || 'Semua Prodi'}</p>
                  <p>{c.semester?.name}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <p className="font-medium text-slate-800">{c.dosen?.name || c.lecturer}</p>
                  <p>{formatScheduleDisplay(c)}</p>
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
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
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
                  required
                  value={form.semester_id}
                  onChange={(e) => setForm({ ...form, semester_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">-- Pilih Semester --</option>
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Program Studi (Prodi)</label>
              <select
                required
                value={form.prodi_id}
                onChange={(e) => setForm({ ...form, prodi_id: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option value="">-- Pilih Program Studi --</option>
                {prodis.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
                ))}
              </select>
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
              <select
                required
                value={form.lecturer_id}
                onChange={(e) => setForm({ ...form, lecturer_id: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option value="">-- Pilih Dosen Pengampu --</option>
                {lecturers.map((l) => (
                  <option key={l.id} value={l.id}>{l.nidn} - {l.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hari Kuliah</label>
                <select
                  required
                  value={form.day}
                  onChange={(e) => setForm({ ...form, day: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ruang / Kelas</label>
                <input
                  required
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  placeholder="FTI 465"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Mulai</label>
                <input
                  type="time"
                  required
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Selesai</label>
                <input
                  type="time"
                  required
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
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