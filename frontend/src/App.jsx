import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import PosPage from './pages/PosPage';
import ProductsPage from './pages/ProductsPage';
import ReportsPage from './pages/ReportsPage';

function RootRedirect() {
  const token = localStorage.getItem('token');
  const userString = localStorage.getItem('user');

  if (!token || !userString) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);
    return <Navigate to={user.role === 'admin' ? '/dashboard' : '/pos'} replace />;
  } catch {
    return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Publik */}
        <Route path="/login" element={<LoginPage />} />

        {/* Halaman Terproteksi (Admin & Kasir) */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'kasir']} />}>
          <Route element={<AppLayout />}>
            <Route path="/pos" element={<PosPage />} />
            <Route path="/transactions" element={<ReportsPage />} />
          </Route>
        </Route>

        {/* Halaman Khusus Admin */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<ReportsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/categories" element={<Navigate to="/products" replace />} />
          </Route>
        </Route>

        {/* Default & Fallback Route */}
        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}