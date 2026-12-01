import { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Plus, Trash2, CheckCircle2, BookOpen, Calendar, User, Printer } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function PosPage() {
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [receiptKrs, setReceiptKrs] = useState(null);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = async () => {
    const [courseRes, semRes] = await Promise.all([
      axios.get(`${API_URL}/courses`, { headers }),
      axios.get(`${API_URL}/semesters`, { headers }),
    ]);
    setCourses(courseRes.data);
    setSemesters(semRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalSks = selectedCourses.reduce((sum, c) => sum + Number(c.sks), 0);

  const toggleCourse = (course) => {
    if (selectedCourses.some((c) => c.id === course.id)) {
      setSelectedCourses(selectedCourses.filter((c) => c.id !== course.id));
      return;
    }
    if (course.quota <= 0) {
      alert('Kuota kelas mata kuliah ini sudah penuh!');
      return;
    }
    if (totalSks + Number(course.sks) > 24) {
      alert('Batas maksimal pengambilan KRS adalah 24 SKS!');
      return;
    }
    setSelectedCourses([...selectedCourses, course]);
  };

  const handleSubmitKrs = async () => {
    if (selectedCourses.length === 0) return;
    setSubmitting(true);
    try {
      const res = await axios.post(
        `${API_URL}/krs`,
        { course_ids: selectedCourses.map((c) => c.id) },
        { headers }
      );
      setReceiptKrs(res.data);
      setSelectedCourses([]);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan KRS.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCourses = courses.filter((c) => {
    const matchSem = selectedSemester === 'all' || String(c.semester_id) === String(selectedSemester);
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.lecturer.toLowerCase().includes(search.toLowerCase());
    return matchSem && matchSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode MK, nama mata kuliah, atau nama dosen..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-red-700 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSemester('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                selectedSemester === 'all'
                  ? 'bg-red-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Semua Semester
            </button>
            {semesters.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSemester(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  String(selectedSemester) === String(s.id)
                    ? 'bg-red-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => {
            const isSelected = selectedCourses.some((c) => c.id === course.id);
            return (
              <div
                key={course.id}
                onClick={() => toggleCourse(course)}
                className={`bg-white p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-red-700 ring-2 ring-red-700/20 bg-red-50/30'
                    : 'border-slate-200 hover:border-red-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded bg-red-100 text-red-800 text-xs font-bold">
                      {course.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {course.sks} SKS • Sisa Kuota: {course.quota}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{course.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {course.lecturer}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {course.schedule}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">{course.semester?.name}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md ${
                      isSelected
                        ? 'bg-red-800 text-white'
                        : course.quota > 0
                        ? 'bg-slate-100 text-slate-800'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {isSelected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    {isSelected ? 'Terpilih' : course.quota > 0 ? 'Ambil MK' : 'Penuh'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 h-fit sticky top-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-red-800" />
            <h2 className="font-bold text-slate-900">Draft Kartu Rencana Studi</h2>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            {totalSks} / 24 SKS
          </span>
        </div>

        <div className="py-4 space-y-3 max-h-96 overflow-y-auto">
          {selectedCourses.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">
              Klik mata kuliah di sebelah kiri untuk menyusun KRS semester ini.
            </p>
          ) : (
            selectedCourses.map((c) => (
              <div
                key={c.id}
                className="flex items-start justify-between gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200"
              >
                <div>
                  <p className="text-xs font-bold text-red-800">{c.code} ({c.sks} SKS)</p>
                  <p className="text-sm font-semibold text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{c.schedule}</p>
                </div>
                <button
                  onClick={() => toggleCourse(c)}
                  className="text-slate-400 hover:text-red-600 p-1"
                  title="Hapus dari KRS"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Jumlah Mata Kuliah</span>
            <span className="font-bold text-slate-900">{selectedCourses.length} MK</span>
          </div>
          <div className="flex justify-between text-base">
            <span className="font-semibold text-slate-800">Total Beban Studi</span>
            <span className="font-bold text-red-800">{totalSks} SKS</span>
          </div>
          <button
            onClick={handleSubmitKrs}
            disabled={selectedCourses.length === 0 || submitting}
            className="w-full bg-red-800 hover:bg-red-900 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-40"
          >
            {submitting ? 'Menyimpan KRS...' : 'Simpan & Ajukan KRS'}
          </button>
        </div>
      </div>

      {receiptKrs && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="text-center border-b border-slate-200 pb-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-slate-900">Registrasi KRS Berhasil!</h3>
              <p className="text-xs text-slate-500">Nomor Registrasi: {receiptKrs.krs_number}</p>
            </div>
            <div className="text-xs space-y-1 bg-slate-50 p-3 rounded-lg">
              <p><span className="font-semibold">Mahasiswa:</span> {receiptKrs.user?.name} ({receiptKrs.user?.nim})</p>
              <p><span className="font-semibold">Status KRS:</span> {receiptKrs.status}</p>
              <p><span className="font-semibold">Total SKS:</span> {receiptKrs.total_sks} SKS</p>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {receiptKrs.items?.map((item) => (
                <div key={item.id} className="flex justify-between text-xs border-b border-slate-100 pb-2">
                  <div>
                    <p className="font-bold text-slate-800">{item.course?.code} — {item.course?.name}</p>
                    <p className="text-slate-500">{item.course?.schedule}</p>
                  </div>
                  <span className="font-bold text-red-800">{item.sks} SKS</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-1.5 border border-slate-300 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="w-4 h-4" />
                Cetak KRS
              </button>
              <button
                onClick={() => setReceiptKrs(null)}
                className="flex-1 bg-red-800 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-900"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}