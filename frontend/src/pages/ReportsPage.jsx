import { useEffect, useState } from 'react';
import axios from 'axios';
import { Award, BookCheck, FileText, Download, Printer, X, GraduationCap } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

const GRADE_POINTS = {
  A: 4.0,
  AB: 3.5,
  B: 3.0,
  BC: 2.5,
  C: 2.0,
  D: 1.0,
  E: 0.0,
};

export default function ReportsPage() {
  const [krsList, setKrsList] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [downloadKrs, setDownloadKrs] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchKrs = async () => {
    const res = await axios.get(`${API_URL}/krs`, { headers });
    setKrsList(res.data);
  };

  useEffect(() => {
    fetchKrs();
  }, []);

  const handleGradeChange = async (itemId, grade) => {
    await axios.put(
      `${API_URL}/krs-items/${itemId}/grade`,
      { grade: grade || null },
      { headers }
    );
    fetchKrs();
  };

  // Hitung IPK Kumulatif
  const allItems = krsList.flatMap((k) => k.items || []);
  const totalSks = allItems.reduce((sum, i) => sum + Number(i.sks), 0);
  const gradedItems = allItems.filter((i) => i.grade && GRADE_POINTS[i.grade] !== undefined);
  const gradedSks = gradedItems.reduce((sum, i) => sum + Number(i.sks), 0);
  const totalBobot = gradedItems.reduce(
    (sum, i) => sum + Number(i.sks) * GRADE_POINTS[i.grade],
    0
  );
  const ipk = gradedSks > 0 ? (totalBobot / gradedSks).toFixed(2) : '0.00';

  // Helper hitung IPS per dokumen KRS / Semester
  const calculateIps = (items = []) => {
    const valid = items.filter((i) => i.grade && GRADE_POINTS[i.grade] !== undefined);
    const sksCount = valid.reduce((s, i) => s + Number(i.sks), 0);
    const mutuCount = valid.reduce((s, i) => s + Number(i.sks) * GRADE_POINTS[i.grade], 0);
    return sksCount > 0 ? (mutuCount / sksCount).toFixed(2) : '0.00';
  };

  // Daftar semester unik untuk filter
  const semesterOptions = Array.from(
    new Set(
      krsList
        .map((k) => k.items?.[0]?.course?.semester?.name)
        .filter(Boolean)
    )
  );

  const filteredKrsList = krsList.filter((k) => {
    if (selectedSemester === 'all') return true;
    return k.items?.[0]?.course?.semester?.name === selectedSemester;
  });

  return (
    <div className="space-y-6">
      {/* Ringkasan Akademik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-100 text-red-800">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Dokumen KRS</p>
            <p className="text-2xl font-bold text-slate-900">{krsList.length} KRS</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
            <BookCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total SKS Diambil</p>
            <p className="text-2xl font-bold text-slate-900">{totalSks} SKS</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-100 text-blue-800">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">IPS Semester Terbaru</p>
            <p className="text-2xl font-bold text-blue-700">
              {krsList.length > 0 ? calculateIps(krsList[0].items) : '0.00'}
            </p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total IPK Kumulatif</p>
            <p className="text-2xl font-bold text-emerald-700">{ipk}</p>
          </div>
        </div>
      </div>

      {/* Filter Semester */}
      {semesterOptions.length > 0 && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-2 no-print">
          <span className="text-xs font-semibold text-slate-600 mr-2">Filter Semester:</span>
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
          {semesterOptions.map((sem) => (
            <button
              key={sem}
              onClick={() => setSelectedSemester(sem)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                selectedSemester === sem
                  ? 'bg-red-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sem}
            </button>
          ))}
        </div>
      )}

      {/* Daftar Riwayat KRS & KHS per Semester */}
      {filteredKrsList.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
          Belum ada data KRS tercatat. Silakan lakukan registrasi mata kuliah di menu Registrasi KRS.
        </div>
      ) : (
        filteredKrsList.map((krs) => {
          const semesterLabel = krs.items?.[0]?.course?.semester?.name || 'Semester Aktif';
          const ips = calculateIps(krs.items);

          return (
            <div
              key={krs.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden no-print"
            >
              <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-red-800 text-sm">{krs.krs_number}</span>
                    <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-semibold">
                      {semesterLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Mahasiswa: <strong>{krs.user?.name}</strong> ({krs.user?.nim})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 font-bold">
                    IPS Semester: {ips}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-semibold">
                    {krs.status} • {krs.total_sks} SKS
                  </span>
                  <button
                    onClick={() => setDownloadKrs(krs)}
                    className="inline-flex items-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-3 py-1.5 rounded-lg font-semibold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh KRS
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-slate-50/50">
                    <tr>
                      <th className="px-5 py-2.5">Kode</th>
                      <th className="px-5 py-2.5">Mata Kuliah</th>
                      <th className="px-5 py-2.5">Dosen Pengampu</th>
                      <th className="px-5 py-2.5 text-center">SKS</th>
                      <th className="px-5 py-2.5 text-center">Nilai Huruf</th>
                      <th className="px-5 py-2.5 text-center">Bobot</th>
                      <th className="px-5 py-2.5 text-center">Mutu (SKS×Bobot)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {krs.items?.map((item) => {
                      const bobot =
                        item.grade && GRADE_POINTS[item.grade] !== undefined
                          ? GRADE_POINTS[item.grade]
                          : null;
                      const mutu = bobot !== null ? (Number(item.sks) * bobot).toFixed(1) : '-';

                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-bold text-slate-800">
                            {item.course?.code}
                          </td>
                          <td className="px-5 py-3 font-medium text-slate-900">
                            {item.course?.name}
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-600">
                            {item.course?.lecturer}
                          </td>
                          <td className="px-5 py-3 text-center font-semibold">{item.sks}</td>
                          <td className="px-5 py-3 text-center">
                            {user.role === 'admin' ? (
                              <select
                                value={item.grade || ''}
                                onChange={(e) => handleGradeChange(item.id, e.target.value)}
                                className="border border-slate-300 rounded px-2 py-1 text-xs font-bold"
                              >
                                <option value="">Belum Dinilai</option>
                                {Object.keys(GRADE_POINTS).map((g) => (
                                  <option key={g} value={g}>
                                    {g}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded bg-slate-100 font-bold text-xs text-slate-800">
                                {item.grade || 'Belum Dinilai'}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-center text-xs font-semibold text-slate-600">
                            {bobot !== null ? bobot.toFixed(1) : '-'}
                          </td>
                          <td className="px-5 py-3 text-center text-xs font-bold text-slate-800">
                            {mutu}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })
      )}

      {/* Modal Unduh / Cetak Dokumen Resmi KRS */}
      {downloadKrs && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3 no-print">
              <span className="text-sm font-bold text-slate-800">
                Pratinjau Dokumen Kartu Rencana Studi (KRS)
              </span>
              <button onClick={() => setDownloadKrs(null)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
              </button>
            </div>

            <div id="printable-krs" className="space-y-4 text-slate-900">
              <div className="flex items-center gap-3 border-b-2 border-red-800 pb-4">
                <div className="p-2.5 bg-red-800 text-amber-300 rounded-xl">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-lg font-bold uppercase tracking-wide text-red-900">
                    Universitas Kristen Satya Wacana
                  </h2>
                  <p className="text-xs text-slate-600">
                    Fakultas Teknologi Informasi — Kartu Rencana Studi (KRS) Resmi
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <p>
                  <span className="font-semibold">Nama Mahasiswa:</span> {downloadKrs.user?.name}
                </p>
                <p>
                  <span className="font-semibold">Nomor KRS:</span> {downloadKrs.krs_number}
                </p>
                <p>
                  <span className="font-semibold">NIM:</span> {downloadKrs.user?.nim}
                </p>
                <p>
                  <span className="font-semibold">Semester:</span>{' '}
                  {downloadKrs.items?.[0]?.course?.semester?.name || '-'}
                </p>
                <p>
                  <span className="font-semibold">Status:</span> {downloadKrs.status}
                </p>
                <p>
                  <span className="font-semibold">Total Beban Studi:</span>{' '}
                  {downloadKrs.total_sks} SKS
                </p>
              </div>

              <table className="w-full text-xs border border-slate-300">
                <thead className="bg-slate-100 border-b border-slate-300">
                  <tr>
                    <th className="p-2 border-r text-left">No</th>
                    <th className="p-2 border-r text-left">Kode</th>
                    <th className="p-2 border-r text-left">Mata Kuliah</th>
                    <th className="p-2 border-r text-left">Dosen & Jadwal</th>
                    <th className="p-2 text-center">SKS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {downloadKrs.items?.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="p-2 border-r">{idx + 1}</td>
                      <td className="p-2 border-r font-bold">{item.course?.code}</td>
                      <td className="p-2 border-r font-medium">{item.course?.name}</td>
                      <td className="p-2 border-r">
                        <div>{item.course?.lecturer}</div>
                        <div className="text-slate-500">{item.course?.schedule}</div>
                      </td>
                      <td className="p-2 text-center font-bold">{item.sks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-between text-xs pt-6">
                <div className="text-center">
                  <p>Mahasiswa,</p>
                  <p className="mt-12 font-bold underline">{downloadKrs.user?.name}</p>
                  <p>NIM: {downloadKrs.user?.nim}</p>
                </div>
                <div className="text-center">
                  <p>Salatiga, {new Date().toLocaleDateString('id-ID')}</p>
                  <p>Dosen Wali / Akademik FTI,</p>
                  <p className="mt-12 font-bold underline">Admin Akademik FTI UKSW</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t no-print">
              <button
                onClick={() => setDownloadKrs(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-800 hover:bg-red-900 text-white text-sm font-semibold"
              >
                <Printer className="w-4 h-4" />
                Simpan PDF / Cetak KRS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}