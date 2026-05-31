import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import './Home.css';

// Hero mascot
function HeroMascot() {
  return (
    <div className="hero-mascot float">
      <svg viewBox="0 0 220 200" xmlns="http://www.w3.org/2000/svg" width="260" height="240">
        {/* Shadow */}
        <ellipse cx="110" cy="192" rx="75" ry="12" fill="rgba(44,36,22,0.12)"/>
        {/* Main shoe - big */}
        <path d="M30 155 Q38 110 75 100 L145 97 Q178 96 190 118 Q200 138 196 158 Q190 176 110 180 Q38 178 30 155Z"
              fill="#C96A42"/>
        <path d="M75 100 L75 72 Q76 55 93 51 L125 50 Q142 50 143 65 L143 97"
              fill="#E5845E"/>
        {/* Sole */}
        <path d="M30 160 Q110 182 196 160 L196 170 Q110 195 30 170Z" fill="#2C2416"/>
        {/* Laces */}
        <line x1="85" y1="82" x2="130" y2="79" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <line x1="85" y1="90" x2="130" y2="87" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <line x1="85" y1="98" x2="130" y2="95" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        {/* Lace bow */}
        <path d="M105 75 Q108 68 115 72 Q122 68 125 75 Q118 80 110 78 Q102 80 105 75Z" fill="white"/>
        {/* Eyes */}
        <circle cx="152" cy="115" r="11" fill="white"/>
        <circle cx="170" cy="112" r="9.5" fill="white"/>
        <circle cx="153" cy="116" r="5.5" fill="#2C2416"/>
        <circle cx="171" cy="113" r="5" fill="#2C2416"/>
        <circle cx="154" cy="115" r="2" fill="white"/>
        <circle cx="172" cy="112" r="1.8" fill="white"/>
        {/* Big smile */}
        <path d="M145 132 Q161 148 180 133" stroke="#2C2416" strokeWidth="3" fill="none" strokeLinecap="round"/>
        {/* Blush */}
        <circle cx="147" cy="128" r="5" fill="#FF9999" opacity="0.5"/>
        <circle cx="182" cy="126" r="4.5" fill="#FF9999" opacity="0.5"/>
        {/* Stars around */}
        <text x="10"  y="80"  fontSize="22" opacity="0.7">⭐</text>
        <text x="185" y="65"  fontSize="18" opacity="0.6">✨</text>
        <text x="200" y="140" fontSize="14" opacity="0.5">💫</text>
        <text x="5"   y="135" fontSize="16" opacity="0.5">🌟</text>
      </svg>
    </div>
  );
}

const CATEGORIES = [
  { id: 'all', label: 'الكل', icon: '👟' },
  { id: 'running', label: 'رياضي', icon: '🏃' },
  { id: 'casual', label: 'كاجوال', icon: '😎' },
  { id: 'formal', label: 'رسمي', icon: '👔' },
  { id: 'sport', label: 'سبورت', icon: '⚡' },
  { id: 'outdoor', label: 'خارجي', icon: '🏔️' },
  { id: 'sandals', label: 'صندل', icon: '🩴' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const [featRes, allRes] = await Promise.all([
          api.get('/products?featured=true'),
          api.get('/products'),
        ]);
        setFeatured(featRes.data.slice(0, 4));
        setAllProducts(allRes.data);
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  async function addToCart(productId, size) {
    if (!user) { navigate('/login'); return; }
    try {
      await api.post('/cart', { product_id: productId, size });
      toast.success('✅ تمت الإضافة للسلة!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'خطأ في الإضافة');
    }
  }

  const filtered = category === 'all'
    ? allProducts
    : allProducts.filter(p => p.category === category);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content fade-up">
          <div className="hero-tag">✨ مجموعة 2025 الجديدة</div>
          <h1 className="hero-title">
            خطواتك<br/>
            <span className="hero-accent">تحكي قصتك</span>
          </h1>
          <p className="hero-sub">أحذية عصرية لكل مناسبة — جودة استثنائية بأسعار مناسبة</p>
          <div className="hero-btns">
            <Link to="/shop" className="btn btn-primary">🛍️ تسوق الآن</Link>
            <a href="#products" className="btn btn-secondary">🔥 العروض</a>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>500+</strong><span>منتج</span></div>
            <div className="stat-div"/>
            <div className="stat"><strong>50k+</strong><span>عميل سعيد</span></div>
            <div className="stat-div"/>
            <div className="stat"><strong>4.9★</strong><span>تقييم</span></div>
          </div>
        </div>
        <HeroMascot />
      </section>

      {/* Category pills */}
      <section className="categories-section" id="products">
        <div className="section-inner">
          <h2 className="section-title">تسوق حسب الفئة</h2>
          <div className="cat-pills">
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                className={`cat-pill ${category === c.id ? 'active' : ''}`}
                onClick={() => setCategory(c.id)}
              >
                <span>{c.icon}</span> {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products grid */}
      <section className="products-section">
        <div className="section-inner">
          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="product-skeleton">
                  <div className="skeleton" style={{ height: 220 }}/>
                  <div className="skeleton" style={{ height: 18, marginTop: 12, width: '60%' }}/>
                  <div className="skeleton" style={{ height: 14, marginTop: 8, width: '40%' }}/>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <span>👟</span>
              <p>لا توجد منتجات في هذه الفئة</p>
            </div>
          ) : (
            <div className="products-grid">
              {filtered.map((p, i) => (
                <div key={p.id} className="fade-up" style={{ animationDelay: `${i * 0.06}s` }}>
                  <ProductCard product={p} onAddToCart={addToCart} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer banner */}
      <section className="promo-banner">
        <div className="promo-inner">
          <div className="promo-text">
            <h3>🚚 شحن مجاني لكل الطلبات</h3>
            <p>اطلب الآن واستلم خلال 24 ساعة</p>
          </div>
          <Link to="/shop" className="btn btn-primary">اطلب الآن</Link>
        </div>
      </section>
    </div>
  );
}
