import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Cart.css';

function CartMascot({ empty }) {
  return (
    <div className={`cart-mascot ${empty ? 'float' : ''}`}>
      <svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" width="120" height="120">
        {empty ? (
          <>
            <circle cx="70" cy="70" r="55" fill="#F0EBE1"/>
            <text x="70" y="85" textAnchor="middle" fontSize="40">🛒</text>
            <circle cx="55" cy="58" r="6" fill="#8A7968"/>
            <circle cx="85" cy="58" r="6" fill="#8A7968"/>
            <path d="M52 80 Q70 75 88 80" stroke="#8A7968" strokeWidth="3" fill="none" strokeLinecap="round"/>
          </>
        ) : (
          <>
            <circle cx="70" cy="70" r="55" fill="#FFF3E0"/>
            <text x="70" y="85" textAnchor="middle" fontSize="40">🎉</text>
            <circle cx="55" cy="55" r="6" fill="#2C2416"/>
            <circle cx="85" cy="55" r="6" fill="#2C2416"/>
            <path d="M52 75 Q70 88 88 75" stroke="#2C2416" strokeWidth="3" fill="none" strokeLinecap="round"/>
          </>
        )}
      </svg>
    </div>
  );
}

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadCart = useCallback(async () => {
    if (!user) { navigate('/login'); return; }
    try {
      const { data } = await api.get('/cart');
      setItems(data);
    } catch {}
    setLoading(false);
  }, [user, navigate]);

  useEffect(() => { loadCart(); }, [loadCart]);

  async function removeItem(id) {
    try {
      await api.delete(`/cart/${id}`);
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('تمت الإزالة من السلة');
    } catch {
      toast.error('حدث خطأ');
    }
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (loading) return (
    <div className="cart-loading">
      <div className="spinner" style={{ borderTopColor: 'var(--terracotta)' }}/>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="cart-inner">
        <h1 className="cart-title">🛒 سلة التسوق</h1>

        {items.length === 0 ? (
          <div className="cart-empty fade-up">
            <CartMascot empty />
            <h3>سلتك فارغة!</h3>
            <p>أضف بعض الأحذية الرائعة لسلتك</p>
            <Link to="/shop" className="btn btn-primary">تسوق الآن 👟</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {items.map(item => (
                <div key={item.id} className="cart-item fade-up">
                  <img src={item.image_url} alt={item.name}
                       onError={e => e.target.src='https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200'}/>
                  <div className="item-info">
                    <div className="item-brand">{item.brand}</div>
                    <div className="item-name">{item.name}</div>
                    <div className="item-meta">
                      <span className="size-badge">مقاس {item.size}</span>
                      <span className="qty-badge">× {item.quantity}</span>
                    </div>
                  </div>
                  <div className="item-price">{(item.price * item.quantity).toFixed(2)} $</div>
                  <button className="remove-btn" onClick={() => removeItem(item.id)} title="إزالة">✕</button>
                </div>
              ))}
            </div>

            <div className="cart-summary fade-up">
              <CartMascot />
              <h3>ملخص الطلب</h3>
              <div className="summary-row"><span>المنتجات ({items.length})</span><span>{total.toFixed(2)} $</span></div>
              <div className="summary-row"><span>الشحن</span><span className="free">مجاني 🚚</span></div>
              <div className="summary-total"><span>الإجمالي</span><span>{total.toFixed(2)} $</span></div>
              <button className="btn btn-primary checkout-btn" onClick={() => toast.success('سيتم إضافة الدفع قريباً! 🎉')}>
                إتمام الشراء 🎉
              </button>
              <Link to="/shop" className="continue-link">← متابعة التسوق</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
