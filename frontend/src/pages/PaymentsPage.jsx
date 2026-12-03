import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  Search,
  Wallet,
  Receipt,
  X,
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [payingModal, setPayingModal] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('BRIVA UKSW');
  const [loadingPay, setLoadingPay] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchPayments = async () => {
    const res = await axios.get(`${API_URL}/payments`, { headers });
    setPayments(res.data);
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const formatRupiah = (angka) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(angka || 0);

  const handleConfirmPay = async () => {
    if (!payingModal) return;
    setLoadingPay(true);
    try {
      await axios.put(
        `${API_URL}/payments/${payingModal.id}/pay`,
        { payment_method: paymentMethod },
        { headers }
      );
      setPayingModal(null);
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses pembayaran.');
    } finally {
      setLoadingPay(false);
    }
  };

  const totalLunas = payments
    .filter((p) => p.status === 'Lunas')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalBelumLunas = payments
    .filter((p) => p.status === 'Belum Lunas')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const filteredPayments = payments.filter((p) => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchSearch =
      p.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
      (p.user?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.user?.nim || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.semester_name || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Ringkasan Keuangan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              {user.role === 'admin' ? 'Total Tagihan Belum Lunas' : 'Tagihan Aktif Anda'}
            </p>
            <p className="text-xl font-bold text-amber-700">{formatRupiah(totalBelumLunas)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              {user.role === 'admin' ? 'Total Pemasukan Lunas' : 'Total Sudah Dibayarkan'}
            </p>
            <p className="text-xl font-bold text-emerald-700">{formatRupiah(totalLunas)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-100 text-red-800">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Transaksi Tercatat</p>
            <p className="text-xl font-bold text-slate-900">{payments.length} Transaksi</p>
          </div>
        </div>
      </div>

      {/* Filter & Pencarian Transaksi */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari No. Invoice, NIM, Nama, Semester..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-red-700 focus:outline-none"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {['all', 'Belum Lunas', 'Lunas'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                statusFilter === st
                  ? 'bg-red-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st === 'all' ? 'Semua Status' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Tagihan & Riwayat Transaksi */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">No. Invoice</th>
              <th className="px-4 py-3">Mahasiswa</th>
              <th className="px-4 py-3">Semester & KRS</th>
              <th className="px-4 py-3 text-right">Nominal Tagihan</th>
              <th className="px-4 py-3 text-center">Metode</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-slate-400 text-sm">
                  Belum ada data tagihan atau transaksi pembayaran.
                </td>
              </tr>
            ) : (
              filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-red-800">{p.invoice_number}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{p.user?.name}</p>
                    <p className="text-xs text-slate-500">{p.user?.nim}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-semibold text-slate-800">{p.semester_name}</p>
                    <p className="text-slate-500">
                      {p.krs?.krs_number} ({p.total_sks} SKS)
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    {formatRupiah(p.amount)}
                  </td>
                  <td className="px-4 py-3 text-center text-xs font-medium text-slate-600">
                    {p.payment_method}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                        p.status === 'Lunas'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.status === 'Lunas' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.status === 'Belum Lunas' ? (
                      <button
                        onClick={() => {
                          setPayingModal(p);
                          setPaymentMethod(p.payment_method || 'BRIVA UKSW');
                        }}
                        className="inline-flex items-center gap-1.5 bg-red-800 hover:bg-red-900 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        {user.role === 'admin' ? 'Konfirmasi Lunas' : 'Bayar Sekarang'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">
                        Lunas{' '}
                        {p.paid_at
                          ? new Date(p.paid_at).toLocaleDateString('id-ID')
                          : ''}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Konfirmasi Pembayaran */}
      {payingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900">Pembayaran Uang Kuliah</h3>
              <button onClick={() => setPayingModal(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
              <p>
                <span className="font-semibold">No. Invoice:</span> {payingModal.invoice_number}
              </p>
              <p>
                <span className="font-semibold">Mahasiswa:</span> {payingModal.user?.name} (
                {payingModal.user?.nim})
              </p>
              <p>
                <span className="font-semibold">Semester:</span> {payingModal.semester_name} (
                {payingModal.total_sks} SKS)
              </p>
              <p className="text-sm font-bold text-red-800 pt-1">
                Total Bayar: {formatRupiah(payingModal.amount)}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pilih Kanal Pembayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="BRIVA UKSW">BRIVA UKSW (Bank BRI)</option>
                <option value="BNI Virtual Account">BNI Virtual Account</option>
                <option value="Mandiri Virtual Account">Mandiri Virtual Account</option>
                <option value="Loket Keuangan UKSW">Loket Keuangan Kampus UKSW</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPayingModal(null)}
                className="px-4 py-2 rounded-lg border text-sm font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmPay}
                disabled={loadingPay}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold disabled:opacity-50"
              >
                {loadingPay ? 'Memproses...' : 'Konfirmasi Pembayaran'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}