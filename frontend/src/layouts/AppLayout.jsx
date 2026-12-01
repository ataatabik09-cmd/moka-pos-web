import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { GraduationCap, ClipboardList, BookOpen, Award, LogOut } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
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
      ? [{ path: '/products', label: 'Master Mata Kuliah', icon: BookOpen }]
      : []),
    { path: '/reports', label: 'KHS & Riwayat KRS', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-red-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/pos" className="flex items-center gap-2.5 font-bold text-lg">
              <GraduationCap className="w-7 h-7 text-amber-300" />
              <span>SIASAT UKSW</span>
            </Link>
            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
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
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-red-200 uppercase">
                {user.nim ? `${user.nim} • ` : ''}{user.role}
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