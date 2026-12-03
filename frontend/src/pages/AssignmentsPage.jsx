import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Plus, Send, CheckCircle2, Clock } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function AssignmentsPage() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    course_id: '',
    title: '',
    description: '',
    deadline: '',
  });
  const [links, setLinks] = useState({});

  const fetchData = async () => {
    try {
      const [resA, resC] = await Promise.all([
        axios.get(`${API_URL}/assignments`, { headers }),
        axios.get(`${API_URL}/courses`, { headers }),
      ]);
      setAssignments(resA.data);
      setCourses(resC.data);
    } catch (err) {
      console.error('Gagal memuat data tugas:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/assignments`, form, { headers });
      setForm({ course_id: '', title: '', description: '', deadline: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuat tugas.');
    }
  };

  const handleSubmitTask = async (assignmentId) => {
    if (!links[assignmentId]) {
      alert('Masukkan link jawaban tugas terlebih dahulu.');
      return;
    }
    try {
      await axios.post(
        `${API_URL}/assignments/${assignmentId}/submit`,
        { submission_link: links[assignmentId] },
        { headers }
      );
      alert('Tugas berhasil dikumpulkan!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengumpulkan tugas.');
    }
  };

  const handleGrade = async (submissionId, score) => {
    try {
      await axios.put(
        `${API_URL}/assignment-submissions/${submissionId}/grade`,
        { score },
        { headers }
      );
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan nilai tugas.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <h1 className="text-lg font-bold text-slate-900">Tugas Perkuliahan</h1>
        <p className="text-xs text-slate-500">
          Pengelolaan penugasan mata kuliah, pengumpulan tautan jawaban, dan penilaian tugas peserta KST.
        </p>
      </div>

      {user.role === 'admin' && (
        <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-red-800 flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Buat Tugas Baru
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              required
              value={form.course_id}
              onChange={(e) => setForm({ ...form, course_id: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
            <input
              required
              type="text"
              placeholder="Judul Tugas (misal: Tugas 1 - ERD)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              type="datetime-local"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Deskripsi / Instruksi Pengerjaan"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Simpan Tugas
          </button>
        </form>
      )}

      <div className="space-y-4">
        {assignments.length === 0 && (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-400">
            Belum ada tugas perkuliahan tercatat.
          </div>
        )}

        {assignments.map((a) => (
          <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-red-800">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full">
                  <FileText className="w-3 h-3" /> {a.course?.code} - {a.course?.name}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">{a.title}</h3>
                {a.description && <p className="text-sm text-slate-600 mt-0.5">{a.description}</p>}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg">
                <Clock className="w-3.5 h-3.5" /> Batas: {new Date(a.deadline).toLocaleString('id-ID')}
              </span>
            </div>

            {/* Tampilan Mahasiswa */}
            {user.role !== 'admin' &&
              a.submissions?.map((sub) => (
                <div key={sub.id} className="mt-3 pt-3 border-t border-slate-100 flex flex-col md:flex-row gap-2 items-center">
                  <input
                    type="url"
                    placeholder="Tempel link Google Drive / GitHub..."
                    defaultValue={sub.submission_link || ''}
                    onChange={(e) => setLinks({ ...links, [a.id]: e.target.value })}
                    className="border rounded-lg px-3 py-2 text-sm flex-1 w-full"
                  />
                  <button
                    onClick={() => handleSubmitTask(a.id)}
                    className="inline-flex items-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" /> Kumpulkan
                  </button>
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-lg bg-slate-100 text-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Nilai: {sub.score ?? 'Belum Dinilai'}
                  </span>
                </div>
              ))}

            {/* Tampilan Admin / Dosen */}
            {user.role === 'admin' && (
              <div className="mt-3 pt-3 border-t border-slate-100 overflow-x-auto">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Peserta KST ({a.submissions?.length || 0} Mahasiswa):
                </p>
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="px-3 py-2">NIM / Nama Mahasiswa</th>
                      <th className="px-3 py-2">Tautan Jawaban</th>
                      <th className="px-3 py-2">Nilai (0 - 100)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {a.submissions?.map((sub) => (
                      <tr key={sub.id}>
                        <td className="px-3 py-2 font-medium text-slate-800">
                          {sub.krs_item?.krs?.user?.nim} - {sub.krs_item?.krs?.user?.name}
                        </td>
                        <td className="px-3 py-2">
                          {sub.submission_link ? (
                            <a
                              href={sub.submission_link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline font-medium"
                            >
                              Buka Link Tugas
                            </a>
                          ) : (
                            <span className="text-slate-400 text-xs">Belum mengumpulkan</span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="-"
                            defaultValue={sub.score ?? ''}
                            onBlur={(e) => e.target.value !== '' && handleGrade(sub.id, e.target.value)}
                            className="border rounded-lg w-24 px-2 py-1 text-sm"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}