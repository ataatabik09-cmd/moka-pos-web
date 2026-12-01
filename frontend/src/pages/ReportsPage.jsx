import { useEffect, useState } from 'react';
import axios from 'axios';
import { Award, BookCheck, FileText } from 'lucide-react';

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

  const allItems = krsList.flatMap((k) => k.items || []);
  const totalSks = allItems.reduce((sum, i) => sum + Number(i.sks), 0);
  const gradedItems = allItems.filter((i) => i.grade && GRADE_POINTS[i.grade] !== undefined);
  const gradedSks = gradedItems.reduce((sum, i) => sum + Number(i.sks), 0);
  const totalBobot = gradedItems.reduce((sum, i) => sum + Number(i.sks) * GRADE_POINTS[i.grade], 0);
  const ipk = gradedSks > 0 ? (totalBobot / gradedSks).toFixed(2) : '0.00';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Indeks Prestasi Kumulatif (IPK)</p>
            <p className="text-2xl font-bold text-emerald-700">{ipk}</p>
          </div>
        </div>
      </div>

      {krsList.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
          Belum ada data KRS tercatat. Silakan lakukan registrasi mata kuliah di menu Registrasi KRS.
        </div>
      ) : (
        krsList.map((krs) => (
          <div key={krs.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-red-800 text-sm">{krs.krs_number}</span>
                <span className="text-xs text-slate-500 ml-3">
                  Mahasiswa: <strong>{krs.user?.name}</strong> ({krs.user?.nim})
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  {krs.status}
                </span>
                <span className="font-bold text-slate-800">Total: {krs.total_sks} SKS</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-2.5">Kode</th>
                    <th className="px-5 py-2.5">Mata Kuliah</th>
                    <th className="px-5 py-2.5">Dosen Pengampu</th>
                    <th className="px-5 py-2.5 text-center">SKS</th>
                    <th className="px-5 py-2.5 text-center">Nilai KHS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {krs.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3 font-bold text-slate-800">{item.course?.code}</td>
                      <td className="px-5 py-3 font-medium text-slate-900">{item.course?.name}</td>
                      <td className="px-5 py-3 text-xs text-slate-600">{item.course?.lecturer}</td>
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
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded bg-slate-100 font-bold text-xs text-slate-800">
                            {item.grade || 'Belum Dinilai'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}