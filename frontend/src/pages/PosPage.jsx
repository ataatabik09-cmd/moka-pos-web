import { useState, useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Package,
  CheckCircle2,
  Printer,
  X,
  Loader2,
  AlertCircle,
  Banknote,
  QrCode,
  CreditCard,
} from 'lucide-react';
import api from '../services/api';

const STORAGE_URL = import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000/storage';

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount || 0);

export default function PosPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [payAmount, setPayAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      setError('Gagal memuat data produk dan kategori.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter produk berdasarkan kategori & pencarian
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === '' || product.category_id === Number(selectedCategory);
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Tambah produk ke keranjang
  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setError('');

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setError(`Stok "${product.name}" hanya tersisa ${product.stock}.`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Ubah jumlah item di keranjang
  const updateQuantity = (productId, delta) => {
    setError('');
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty > item.stock) {
            setError(`Stok "${item.name}" hanya tersisa ${item.stock}.`);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setPayAmount('');
    setError('');
  };

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const numericPay = Number(payAmount) || 0;
  const changeAmount = numericPay - totalAmount;

  // Otomatis isi uang pas jika memilih QRIS atau Debit
  const handleSelectPaymentMethod = (method) => {
    setPaymentMethod(method);
    if (method !== 'cash' && totalAmount > 0) {
      setPayAmount(String(totalAmount));
    }
  };

  // Proses Checkout ke API Laravel
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (numericPay < totalAmount) {
      setError('Nominal pembayaran kurang dari total belanja.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        pay_amount: numericPay,
        payment_method: paymentMethod,
      };

      const res = await api.post('/transactions', payload);
      setReceipt(res.data.data);
      clearCart();
      fetchData(); // Refresh stok terbaru
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      if (validationErrors) {
        const firstMsg = Object.values(validationErrors)[0]?.[0];
        setError(firstMsg || 'Validasi transaksi gagal.');
      } else {
        setError(err.response?.data?.message || 'Gagal memproses transaksi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-5rem)]">
      {/* KOLOM KIRI: Katalog Produk */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Search & Filter Kategori */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4 space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === ''
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Produk
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(String(cat.id))}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === String(cat.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Daftar Produk */}
        <div className="flex-1 overflow-y-auto pr-1">
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Memuat katalog produk...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="h-64 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center text-slate-400">
              <Package className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm">Produk tidak ditemukan</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredProducts.map((product) => {
                const outOfStock = product.stock <= 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => addToCart(product)}
                    className={`bg-white rounded-xl border text-left overflow-hidden flex flex-col transition-all ${
                      outOfStock
                        ? 'border-slate-200 opacity-60 cursor-not-allowed'
                        : 'border-slate-200 hover:border-blue-500 hover:shadow-sm cursor-pointer active:scale-[0.99]'
                    }`}
                  >
                    <div className="aspect-4/3 bg-slate-100 relative flex items-center justify-center overflow-hidden">
                      {product.image ? (
                        <img
                          src={`${STORAGE_URL}/${product.image}`}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-10 h-10 text-slate-300" />
                      )}
                      <span
                        className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          outOfStock
                            ? 'bg-red-100 text-red-700'
                            : 'bg-white/90 text-slate-700 shadow-xs'
                        }`}
                      >
                        {outOfStock ? 'Habis' : `Stok: ${product.stock}`}
                      </span>
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] text-blue-600 font-medium mb-0.5">
                          {product.category?.name || 'Umum'}
                        </p>
                        <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                      </div>
                      <p className="text-sm font-bold text-slate-900 mt-2">
                        {formatRupiah(product.price)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* KOLOM KANAN: Keranjang & Pembayaran */}
      <div className="w-full lg:w-96 bg-white rounded-xl border border-slate-200 flex flex-col shrink-0">
        {/* Header Keranjang */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-slate-800">Pesanan Baru</h2>
            <span className="px-2 py-0.5 text-xs font-semibold bg-blue-50 text-blue-600 rounded-full">
              {cart.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-red-500 hover:text-red-700 font-medium cursor-pointer"
            >
              Kosongkan
            </button>
          )}
        </div>

        {/* Alert Error */}
        {error && (
          <div className="mx-4 mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-600">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Daftar Item Keranjang */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center py-8">
              <ShoppingCart className="w-10 h-10 mb-2 opacity-40" />
              <p className="text-sm font-medium">Keranjang masih kosong</p>
              <p className="text-xs mt-1">Klik produk di sebelah kiri untuk menambahkan</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 last:border-0"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-medium text-slate-800 truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {formatRupiah(item.price)} x {item.quantity}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold text-slate-800">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="w-7 h-7 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 flex items-center justify-center ml-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Form Pembayaran */}
        <form onSubmit={handleCheckout} className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl space-y-3">
          {/* Metode Pembayaran */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cash', label: 'Tunai', icon: Banknote },
                { id: 'qris', label: 'QRIS', icon: QrCode },
                { id: 'debit', label: 'Debit', icon: CreditCard },
              ].map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => handleSelectPaymentMethod(method.id)}
                    className={`py-2 px-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      paymentMethod === method.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input Nominal Bayar */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-600">
                Uang Diterima (Rp)
              </label>
              {totalAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setPayAmount(String(totalAmount))}
                  className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Uang Pas
                </button>
              )}
            </div>
            <input
              type="number"
              min="0"
              required
              disabled={cart.length === 0}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            />
            {/* Tombol Cepat Pecahan Uang */}
            {paymentMethod === 'cash' && totalAmount > 0 && (
              <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                {[20000, 50000, 100000].map((nominal) => (
                  <button
                    key={nominal}
                    type="button"
                    onClick={() => setPayAmount(String(nominal))}
                    className="py-1 text-[11px] font-medium bg-white border border-slate-200 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                  >
                    {formatRupiah(nominal)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ringkasan Total & Kembalian */}
          <div className="pt-2 border-t border-slate-200 space-y-1 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Total Tagihan</span>
              <span className="font-bold text-slate-900 text-base">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Kembalian</span>
              <span
                className={`font-semibold ${
                  changeAmount < 0 ? 'text-red-500' : 'text-emerald-600'
                }`}
              >
                {payAmount === '' ? 'Rp 0' : formatRupiah(Math.max(0, changeAmount))}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0 || submitting || numericPay < totalAmount}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <span>Bayar & Cetak Struk</span>
            )}
          </button>
        </form>
      </div>

      {/* MODAL STRUK PEMBAYARAN */}
      {receipt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex justify-end">
              <button
                onClick={() => setReceipt(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Transaksi Berhasil</h3>
              <p className="text-xs text-slate-500">{receipt.invoice_number}</p>
            </div>

            <div className="border-y border-dashed border-slate-300 py-3 my-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Kasir</span>
                <span className="font-medium text-slate-800">{receipt.user?.name}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Metode</span>
                <span className="font-medium text-slate-800 uppercase">
                  {receipt.payment_method}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Waktu</span>
                <span className="font-medium text-slate-800">
                  {new Date(receipt.created_at).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto text-xs mb-3">
              {receipt.items?.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div>
                    <p className="font-medium text-slate-800">{item.product?.name}</p>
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

            <div className="border-t border-dashed border-slate-300 pt-3 space-y-1 text-xs">
              <div className="flex justify-between font-bold text-sm text-slate-900">
                <span>Total</span>
                <span>{formatRupiah(receipt.total_amount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Bayar</span>
                <span>{formatRupiah(receipt.pay_amount)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Kembalian</span>
                <span>{formatRupiah(receipt.change_amount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Struk</span>
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}