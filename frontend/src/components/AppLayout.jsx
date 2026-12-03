import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap,
  ClipboardList,
  BookOpen,
  Building2,
  FileText,
  Award,
  CalendarCheck,
  CreditCard,
  LogOut,
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/auth/logout`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (_) {
      // ignore
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const navItems = [
    { path: '/pos', label: 'Registrasi KRS', icon: ClipboardList },
    ...(user.role === 'admin'
      ? [
          { path: '/master-academic', label: 'Master Akademik', icon: Building2 },
          { path: '/products', label: 'Master Mata Kuliah', icon: BookOpen },
        ]
      : []),
    { path: '/assignments', label: 'Tugas Kuliah', icon: FileText },
    { path: '/reports', label: 'KHS & Riwayat KRS', icon: Award },
    { path: '/attendance', label: 'Absensi Kuliah', icon: CalendarCheck },
    {
      path: '/payments',
      label: user.role === 'admin' ? 'Transaksi Keuangan' : 'Pembayaran Kuliah',
      icon: CreditCard,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-red-800 text-white shadow-md no-print">
        <div className="max-w-7xl mx-auto px-4 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/pos" className="flex items-center gap-2.5 font-bold text-lg">
              <GraduationCap className="w-7 h-7 text-amber-300" />
              <span>SIAKAD UKSW</span>
            </Link>
            <nav className="flex flex-wrap items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                      active
                        ? 'bg-red-950 text-amber-300'
                        : 'text-red-100 hover:bg-red-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-red-200 uppercase">
                {user.nim ? `${user.nim} • ` : ''}
                {user.role}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-red-950 hover:bg-black/40 px-3 py-2 rounded-lg text-xs font-semibold transition"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}