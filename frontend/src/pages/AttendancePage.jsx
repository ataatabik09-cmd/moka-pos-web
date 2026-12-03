import { useState, useEffect } from 'react';
import axios from 'axios';

export default function AttendancePage() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const [krsItems, setKrsItems] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  // Form Buka / Tutup Sesi Absen (1 Kelas sekaligus)
  const [sessionForm, setSessionForm] = useState({
    course_id: '',
    meeting_number: 1,
    meeting_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  // Form Input / Edit Manual per Mahasiswa (Admin)
  const [form, setForm] = useState({
    krs_item_id: '',
    meeting_number: 1,
    meeting_date: new Date().toISOString().split('T')[0],
    status: 'Hadir',
    notes: '',
  });

  const fetchData = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/attendances', { headers });
      setKrsItems(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Gagal memuat data presensi dari server SIAKAD.');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Ambil daftar mata kuliah unik dari krsItems untuk dropdown Buka/Tutup Sesi
  const uniqueCourses = Array.from(
    new Map(
      krsItems
        .filter((item) => item.course)
        .map((item) => [item.course.id, item.course])
    ).values()
  );

  // ADMIN: Buka Sesi Absensi untuk semua mahasiswa di mata kuliah terpilih
  const handleBukaSesi = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        'http://127.0.0.1:8000/api/attendances/buka',
        sessionForm,
        { headers }
      );
      alert(res.data.message || 'Sesi absensi berhasil dibuka!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuka sesi absensi.');
    }
  };

  // ADMIN: Tutup Sesi Absensi
  const handleTutupSesi = async (courseId, meetingNumber) => {
    if (!courseId || !meetingNumber) {
      alert('Pilih mata kuliah dan nomor pertemuan terlebih dahulu.');
      return;
    }
    try {
      const res = await axios.post(
        'http://127.0.0.1:8000/api/attendances/tutup',
        {
          course_id: courseId,
          meeting_number: Number(meetingNumber),
        },
        { headers }
      );
      alert(res.data.message || 'Sesi absensi telah ditutup.');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menutup sesi absensi.');
    }
  };

  // ADMIN: Catat / Ubah Presensi Manual per Mahasiswa
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:8000/api/attendances', form, { headers });
      alert('Presensi berhasil disimpan!');
      setForm((prev) => ({
        ...prev,
        meeting_number: Number(prev.meeting_number) + 1,
        notes: '',
      }));
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan presensi.');
    }
  };

  // MAHASISWA: Klik Hadir saat sesi dibuka
  const handleKlikHadir = async (attendanceId) => {
    setLoadingId(attendanceId);
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/api/attendances/${attendanceId}/hadir`,
        {},
        { headers }
      );
      alert(res.data.message || 'Absensi berhasil! Status Anda tercatat Hadir.');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal melakukan absensi.');
    } finally {
      setLoadingId(null);
    }
  };

  const statusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'hadir':
        return 'bg-green-100 text-green-800';
      case 'izin':
        return 'bg-yellow-100 text-yellow-800';
      case 'sakit':
        return 'bg-blue-100 text-blue-800';
      case 'alpha':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getSummary = (records = []) => {
    const count = (type) =>
      records.filter((r) => r.status?.toLowerCase() === type).length;
    const hadir = count('hadir');
    const izin = count('izin');
    const sakit = count('sakit');
    const alpha = count('alpha');
    const persen = records.length > 0 ? Math.round((hadir / records.length) * 100) : 0;
    return { hadir, izin, sakit, alpha, persen };
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Presensi Perkuliahan</h1>

      {/* PANEL KHUSUS ADMIN / DOSEN */}
      {user.role === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Form Buka / Tutup Sesi Absensi Kelas */}
          <form
            onSubmit={handleBukaSesi}
            className="bg-white p-4 rounded-lg shadow border-t-4 border-green-700 space-y-3"
          >
            <h2 className="font-semibold text-green-800">
              Buka / Tutup Sesi Absen Mandiri (Mahasiswa)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <select
                required
                value={sessionForm.course_id}
                onChange={(e) =>
                  setSessionForm({ ...sessionForm, course_id: e.target.value })
                }
                className="border p-2 rounded md:col-span-2"
              >
                <option value="">-- Pilih Mata Kuliah --</option>
                {uniqueCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} - {course.name}
                  </option>
                ))}
              </select>

              <input
                required
                type="number"
                min="1"
                max="16"
                placeholder="Pertemuan Ke-"
                value={sessionForm.meeting_number}
                onChange={(e) =>
                  setSessionForm({ ...sessionForm, meeting_number: e.target.value })
                }
                className="border p-2 rounded"
              />

              <input
                required
                type="date"
                value={sessionForm.meeting_date}
                onChange={(e) =>
                  setSessionForm({ ...sessionForm, meeting_date: e.target.value })
                }
                className="border p-2 rounded"
              />

              <input
                type="text"
                placeholder="Topik / Materi Perkuliahan (opsional)"
                value={sessionForm.notes}
                onChange={(e) =>
                  setSessionForm({ ...sessionForm, notes: e.target.value })
                }
                className="border p-2 rounded md:col-span-2"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 font-medium text-sm"
              >
                Buka Absen
              </button>
              <button
                type="button"
                onClick={() =>
                  handleTutupSesi(sessionForm.course_id, sessionForm.meeting_number)
                }
                className="bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700 font-medium text-sm"
              >
                Tutup Absen
              </button>
            </div>
          </form>

          {/* 2. Form Input / Edit Manual per Mahasiswa */}
          <form
            onSubmit={handleSubmit}
            className="bg-white p-4 rounded-lg shadow border-t-4 border-red-700 space-y-3"
          >
            <h2 className="font-semibold text-red-800">
              Catat / Ubah Presensi Manual (Per Mahasiswa)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <select
                required
                value={form.krs_item_id}
                onChange={(e) => setForm({ ...form, krs_item_id: e.target.value })}
                className="border p-2 rounded md:col-span-2"
              >
                <option value="">-- Pilih Mata Kuliah & Mahasiswa KST --</option>
                {krsItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.course?.code} - {item.course?.name}
                    {item.krs?.user ? ` (${item.krs.user.nim} - ${item.krs.user.name})` : ''}
                  </option>
                ))}
              </select>

              <input
                required
                type="number"
                min="1"
                max="16"
                placeholder="Pertemuan Ke-"
                value={form.meeting_number}
                onChange={(e) => setForm({ ...form, meeting_number: e.target.value })}
                className="border p-2 rounded"
              />

              <input
                required
                type="date"
                value={form.meeting_date}
                onChange={(e) => setForm({ ...form, meeting_date: e.target.value })}
                className="border p-2 rounded"
              />

              <select
                required
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="border p-2 rounded"
              >
                <option value="Hadir">Hadir</option>
                <option value="Izin">Izin</option>
                <option value="Sakit">Sakit</option>
                <option value="Alpha">Alpha</option>
              </select>

              <input
                type="text"
                placeholder="Catatan / Topik (opsional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="border p-2 rounded"
              />
            </div>
            <button
              type="submit"
              className="bg-red-700 text-white px-4 py-2 rounded hover:bg-red-800 font-medium text-sm"
            >
              Simpan Presensi Manual
            </button>
          </form>
        </div>
      )}

      {/* Daftar Rekap Kehadiran per Mata Kuliah */}
      <div className="space-y-4">
        {krsItems.length === 0 ? (
          <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
            Belum ada mata kuliah terdaftar di KRS.
          </div>
        ) : (
          krsItems.map((item) => {
            const records = [...(item.attendances || [])].sort(
              (a, b) => a.meeting_number - b.meeting_number
            );
            const summary = getSummary(records);

            return (
              <div
                key={item.id}
                className="bg-white p-4 rounded-lg shadow border-l-4 border-red-700"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                  <div>
                    <span className="text-xs font-semibold bg-red-100 text-red-800 px-2 py-1 rounded">
                      {item.course?.code} - {item.course?.name}
                    </span>
                    {user.role === 'admin' && item.krs?.user && (
                      <p className="text-sm font-semibold text-gray-700 mt-1">
                        Mahasiswa: {item.krs.user.nim} - {item.krs.user.name}
                      </p>
                    )}
                  </div>

                  {/* Ringkasan Kehadiran */}
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                      Hadir: {summary.hadir}
                    </span>
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                      Izin: {summary.izin}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      Sakit: {summary.sakit}
                    </span>
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                      Alpha: {summary.alpha}
                    </span>
                    <span className="bg-gray-800 text-white px-2 py-1 rounded">
                      Kehadiran: {summary.persen}%
                    </span>
                  </div>
                </div>

                {/* Tabel Detail Pertemuan */}
                <div className="mt-3 pt-3 border-t overflow-x-auto">
                  {records.length === 0 ? (
                    <p className="text-sm text-gray-400">
                      Belum ada data pertemuan tercatat.
                    </p>
                  ) : (
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b text-gray-600">
                          <th className="py-1.5">Pertemuan</th>
                          <th>Tanggal</th>
                          <th>Status</th>
                          <th>Catatan</th>
                          <th>Aksi / Sesi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((rec) => {
                          const isHadir = rec.status?.toLowerCase() === 'hadir';

                          return (
                            <tr key={rec.id} className="border-b">
                              <td className="py-2 font-medium">
                                Pertemuan ke-{rec.meeting_number}
                              </td>
                              <td>
                                {rec.meeting_date
                                  ? new Date(rec.meeting_date).toLocaleDateString('id-ID')
                                  : '-'}
                              </td>
                              <td>
                                <span
                                  className={`px-2 py-0.5 rounded text-xs font-semibold ${statusBadge(
                                    rec.status
                                  )}`}
                                >
                                  {rec.status}
                                </span>
                              </td>
                              <td className="text-gray-600">{rec.notes || '-'}</td>
                              <td className="py-2">
                                {/* Tampilan Kolom Aksi untuk ADMIN */}
                                {user.role === 'admin' && (
                                  rec.is_open ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded">
                                        Sesi Dibuka
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleTutupSesi(item.course?.id, rec.meeting_number)
                                        }
                                        className="text-xs bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 rounded"
                                      >
                                        Tutup
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-gray-400">Tertutup</span>
                                  )
                                )}

                                {/* Tampilan Kolom Aksi untuk MAHASISWA */}
                                {user.role !== 'admin' && (
                                  rec.is_open ? (
                                    isHadir ? (
                                      <span className="text-xs font-semibold text-green-700">
                                        ✓ Sudah Absen
                                        {rec.attended_at
                                          ? ` (${new Date(rec.attended_at).toLocaleTimeString('id-ID', {
                                              hour: '2-digit',
                                              minute: '2-digit',
                                            })})`
                                          : ''}
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={loadingId === rec.id}
                                        onClick={() => handleKlikHadir(rec.id)}
                                        className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded shadow-sm transition"
                                      >
                                        {loadingId === rec.id ? 'Memproses...' : 'Klik Hadir'}
                                      </button>
                                    )
                                  ) : (
                                    <span className="text-xs text-gray-400">
                                      {isHadir ? '✓ Tercatat' : 'Sesi Ditutup'}
                                    </span>
                                  )
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}