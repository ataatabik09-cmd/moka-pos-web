import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { GraduationCap, Lock, Mail, UserCheck, ShieldCheck } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function LoginPage() {
  const [email, setEmail] = useState('672024062@student.uksw.edu');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@siasat.uksw.edu');
      setPassword('password123');
    } else {
      setEmail('672024062@student.uksw.edu');
      setPassword('password123');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/pos');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal terhubung ke server SIAKAD.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-red-800 p-6 text-white text-center">
          <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <GraduationCap className="w-8 h-8 text-amber-300" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">SIAKAD UKSW</h1>
          <p className="text-red-100 text-sm mt-1">
            Sistem Informasi Akademik Satya Wacana — FTI
          </p>
        </div>
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email / NIM Mahasiswa atau Dosen
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-700 focus:outline-none text-sm"
                placeholder="672024062@student.uksw.edu"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Kata Sandi</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-700 focus:outline-none text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-800 hover:bg-red-900 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Memverifikasi Akun...' : 'Masuk ke SIAKAD'}
          </button>
          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center mb-2">Isi Cepat Akun Pengujian:</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('mahasiswa')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                <UserCheck className="w-3.5 h-3.5 text-red-700" />
                Akun Mahasiswa
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                Akun Admin / Dosen
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}