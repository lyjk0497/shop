import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import toast from 'react-hot-toast';
import './Navbar.css';

export default function Navbar({ cartCount = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    toast.success('تم تسجيل الخروج');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          <span>👟</span>
          <span className="brand-text">STEPLY</span>
        </Link>

        <div className="nav-links desktop-only">
          <Link to="/" className="nav-link">الرئيسية</Link>
          <Link to="/shop" className="nav-link">المتجر</Link>
          <Link to="/shop?category=running" className="nav-link">رياضي</Link>
          <Link to="/shop?category=formal" className="nav-link">رسمي</Link>
        </div>

        <div className="nav-actions">
          <Link to="/cart" className="nav-icon-btn cart-btn">
            <span>🛒</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="user-menu">
              <button className="user-btn" onClick={() => setMenuOpen(o => !o)}>
                <span className="user-avatar">{user.username[0].toUpperCase()}</span>
                <span className="desktop-only">{user.username}</span>
                <span>▾</span>
              </button>
              {menuOpen && (
                <div className="dropdown fade-in">
                  <div className="dropdown-header">
                    <strong>{user.username}</strong>
                    <small>{user.role === 'admin' ? '👑 مدير' : '🛍️ عميل'}</small>
                  </div>
                  {user.role === 'admin' && <Link to="/admin" className="dropdown-item" onClick={() => setMenuOpen(false)}>⚙️ لوحة التحكم</Link>}
                  <button className="dropdown-item logout" onClick={handleLogout}>🚪 تسجيل الخروج</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary nav-login-btn">دخول</Link>
          )}

          <button className="mobile-menu-btn" onClick={() => setMenuOpen(o => !o)}>☰</button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-nav fade-in">
          <Link to="/" onClick={() => setMenuOpen(false)}>🏠 الرئيسية</Link>
          <Link to="/shop" onClick={() => setMenuOpen(false)}>🛍️ المتجر</Link>
          <Link to="/cart" onClick={() => setMenuOpen(false)}>🛒 السلة</Link>
          {user && <button onClick={handleLogout}>🚪 خروج</button>}
        </div>
      )}
    </nav>
  );
}
