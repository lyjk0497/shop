import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './utils/AuthContext';
import api from './utils/api';
import Navbar from './components/Navbar';
import LoginPage from './pages/Login';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Cart from './pages/Cart';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppContent() {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    if (!user) { setCartCount(0); return; }
    api.get('/cart').then(r => setCartCount(r.data.length)).catch(() => {});
  }, [user]);
  return (
    <>
      <Navbar cartCount={cartCount} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
        <Toaster position="top-center" toastOptions={{
          style: { fontFamily: 'Cairo, Tajawal, sans-serif', direction: 'rtl', borderRadius: '12px' },
          success: { style: { background: '#F0FFF4', border: '1.5px solid #5A9E6F', color: '#2C2416' } },
          error:   { style: { background: '#FFF5F5', border: '1.5px solid #C0392B', color: '#C0392B' } },
        }}/>
      </AuthProvider>
    </BrowserRouter>
  );
}
