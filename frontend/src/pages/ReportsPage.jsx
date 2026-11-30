import { useState, useEffect } from 'react';
import {
  Search,
  Calendar,
  ReceiptText,
  TrendingUp,
  ShoppingBag,
  Banknote,
  Eye,
  X,
  Printer,
  Download,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount || 0);

export default function ReportsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedDate) params.date = selectedDate;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/transactions', { params });
      setTransactions(res.data.data || []);
    } catch {
      setError('Gagal memuat data laporan transaksi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [selectedDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTransactions();
  };

  const handleResetFilter = () => {
    setSelectedDate('');
    setSearchQuery('');
  };

  // Ringkasan Statistik Penjualan
  const totalRevenue = transactions.reduce(
    (sum, trx) => sum + Number(trx.total_amount || 0),
    0
  );

  const totalTransactions = transactions.length;

  const totalItemsSold = transactions.reduce((sum, trx) => {
    const trxItems = (trx.items || []).reduce(
      (itemSum, item) => itemSum + Number(item.quantity || 0),
      0
    );
    return sum + trxItems;
  }, 0);

  const averageTransaction =
    totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

  // Export Laporan ke CSV
  const handleExportCSV = () => {
    if (transactions.length === 0) return;

    const headers = [
      'No Invoice',
      'Tanggal',
      'Kasir',
      'Metode Pembayaran',
      'Total Belanja',
      'Nominal Bayar',
      'Kembalian',
    ];

    const rows = transactions.map((trx) => [
      trx.invoice_number,
      new Date(trx.created_at).toLocaleString('id-ID'),
      trx.user?.name || '-',
      (trx.payment_method || 'cash').toUpperCase(),
      trx.total_amount,
      trx.pay_amount,
      trx.change_amount,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `laporan-penjualan-${selectedDate || 'semua'}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Laporan & Riwayat Transaksi
          </h1>
          <p className="text-sm text-slate-500">
            Pantau ringkasan omzet penjualan dan rincian struk transaksi kasir
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          disabled={transactions.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Alert Error */}
      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2.5 text-sm text-red-600">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Kartu Ringkasan Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Banknote className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Total Pendapatan</p>
            <p className="text-lg font-bold text-slate-800 truncate">
              {formatRupiah(totalRevenue)}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ReceiptText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Transaksi</p>
            <p className="text-lg font-bold text-slate-800">
              {totalTransactions} struk
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Produk Terjual</p>
            <p className="text-lg font-bold text-slate-800">
              {totalItemsSold} item
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Rata-rata Order</p>
            <p className="text-lg font-bold text-slate-800 truncate">
              {formatRupiah(averageTransaction)}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tanggal & Pencarian Invoice */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor invoice (contoh: INV-2026...)..."
            className="w-full pl-11 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        <div className="relative">
          <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full sm:w-auto pl-10 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            Cari
          </button>
          {(selectedDate || searchQuery) && (
            <button
              type="button"
              onClick={handleResetFilter}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </form>

      {/* Tabel Riwayat Transaksi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Memuat riwayat transaksi...</span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400">
            <ReceiptText className="w-10 h-10 mb-2 opacity-50" />
            <p className="text-sm">Belum ada transaksi ditemukan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">No. Invoice</th>
                  <th className="py-3.5 px-4">Waktu</th>
                  <th className="py-3.5 px-4">Kasir</th>
                  <th className="py-3.5 px-4">Metode</th>
                  <th className="py-3.5 px-4">Total Belanja</th>
                  <th className="py-3.5 px-4 text-right">Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-semibold text-blue-600">
                      {trx.invoice_number}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {new Date(trx.created_at).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {trx.user?.name || '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold uppercase bg-slate-100 text-slate-700">
                        {trx.payment_method}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {formatRupiah(trx.total_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(trx)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DETAIL STRUK TRANSAKSI */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-800">Detail Transaksi</h3>
                <p className="text-xs text-slate-500">
                  {selectedTransaction.invoice_number}
                </p>
              </div>
              <button
                onClick={() => setSelectedTransaction(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-3 border-b border-dashed border-slate-300 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Kasir</span>
                <span className="font-medium text-slate-800">
                  {selectedTransaction.user?.name || '-'}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Metode Pembayaran</span>
                <span className="font-medium text-slate-800 uppercase">
                  {selectedTransaction.payment_method}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Waktu</span>
                <span className="font-medium text-slate-800">
                  {new Date(selectedTransaction.created_at).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="py-3 space-y-2.5 max-h-48 overflow-y-auto text-xs">
              {selectedTransaction.items?.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div>
                    <p className="font-medium text-slate-800">
                      {item.product?.name || 'Produk dihapus'}
                    </p>
                    <p className="text-slate-400">
                      {item.quantity} x {formatRupiah(item.price)}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-dashed border-slate-300 space-y-1 text-xs">
              <div className="flex justify-between font-bold text-sm text-slate-900">
                <span>Total</span>
                <span>{formatRupiah(selectedTransaction.total_amount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Bayar</span>
                <span>{formatRupiah(selectedTransaction.pay_amount)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Kembalian</span>
                <span>{formatRupiah(selectedTransaction.change_amount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTransaction(null)}
                className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}