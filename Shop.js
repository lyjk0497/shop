import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import './Shop.css';

const CATS = [
  { id: 'all', label: 'الكل', icon: '👟' },
  { id: 'running', label: 'رياضي', icon: '🏃' },
  { id: 'casual', label: 'كاجوال', icon: '😎' },
  { id: 'formal', label: 'رسمي', icon: '👔' },
  { id: 'sport', label: 'سبورت', icon: '⚡' },
  { id: 'outdoor', label: 'خارجي', icon: '🏔️' },
  { id: 'sandals', label: 'صندل', icon: '🩴' },
];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const urlCat = params.get('category') || 'all';
  const [category, setCategory] = useState(urlCat);

  useEffect(() => {
    setCategory(urlCat);
  }, [urlCat]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const q = new URLSearchParams();
        if (category !== 'all') q.set('category', category);
        if (search) q.set('search', search);
        const { data } = await api.get(`/products?${q}`);
        setProducts(data);
      } catch {}
      setLoading(false);
    }
    load();
  }, [category, search]);

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput.trim().slice(0, 50));
  }

  async function addToCart(productId, size) {
    if (!user) { navigate('/login'); return; }
    try {
      await api.post('/cart', { product_id: productId, size });
      toast.success('✅ تمت الإضافة!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'خطأ');
    }
  }

  return (
    <div className="shop-page">
      <div className="shop-header">
        <div className="shop-header-inner">
          <h1>🛍️ المتجر</h1>
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="search"
                placeholder="ابحث عن حذاء..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                maxLength={50}
              />
              {search && (
                <button type="button" className="clear-search"
                        onClick={() => { setSearch(''); setSearchInput(''); }}>✕</button>
              )}
            </div>
            <button type="submit" className="btn btn-primary search-btn">بحث</button>
          </form>
        </div>
      </div>

      <div className="shop-layout">
        {/* Sidebar filters */}
        <aside className="shop-sidebar">
          <h3>الفئات</h3>
          {CATS.map(c => (
            <button
              key={c.id}
              className={`sidebar-cat ${category === c.id ? 'active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              <span>{c.icon}</span> {c.label}
            </button>
          ))}
        </aside>

        <main className="shop-main">
          <div className="shop-meta">
            <span>{products.length} منتج</span>
            {search && <span className="search-tag">نتائج: "{search}" <button onClick={() => { setSearch(''); setSearchInput(''); }}>✕</button></span>}
          </div>

          {loading ? (
            <div className="products-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="product-skeleton">
                  <div className="skeleton" style={{ height: 200 }}/>
                  <div className="skeleton" style={{ height: 16, marginTop: 12, width: '65%' }}/>
                  <div className="skeleton" style={{ height: 14, marginTop: 8, width: '45%' }}/>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <span>🔎</span>
              <p>لا توجد نتائج</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((p, i) => (
                <div key={p.id} className="fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ProductCard product={p} onAddToCart={addToCart} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
