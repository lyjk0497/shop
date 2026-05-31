import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import toast from 'react-hot-toast';
import './Login.css';

// Animated shoe character SVG
function ShoeCharacter({ mood = 'happy' }) {
  return (
    <div className="shoe-character float">
      <svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" width="160" height="160">
        {/* Body / shoe shape */}
        <ellipse cx="80" cy="115" rx="58" ry="22" fill="#C96A42" opacity="0.15"/>
        <path d="M25 105 Q30 75 55 70 L95 68 Q120 67 130 80 Q140 92 135 105 Q130 118 80 122 Q35 122 25 105Z"
              fill="#C96A42"/>
        <path d="M55 70 L55 50 Q56 38 68 35 L85 34 Q97 34 98 45 L98 68"
              fill="#E5845E"/>
        {/* Sole */}
        <path d="M25 108 Q80 125 135 108 L135 115 Q80 132 25 115Z" fill="#2C2416"/>
        {/* Laces */}
        <line x1="62" y1="58" x2="90" y2="56" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="62" y1="65" x2="90" y2="63" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="62" y1="72" x2="90" y2="70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        {/* Eyes */}
        <circle cx="104" cy="78" r="8" fill="white"/>
        <circle cx="118" cy="76" r="7" fill="white"/>
        {mood === 'happy' ? (
          <>
            <circle cx="105" cy="79" r="4" fill="#2C2416"/>
            <circle cx="119" cy="77" r="3.5" fill="#2C2416"/>
            <circle cx="106" cy="78" r="1.5" fill="white"/>
            <circle cx="120" cy="76" r="1.2" fill="white"/>
            {/* smile */}
            <path d="M100 90 Q112 98 125 88" stroke="#2C2416" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          </>
        ) : (
          <>
            <circle cx="105" cy="79" r="4" fill="#2C2416"/>
            <circle cx="119" cy="77" r="3.5" fill="#2C2416"/>
            <circle cx="106" cy="78" r="1.5" fill="white"/>
            {/* worried */}
            <path d="M100 95 Q112 89 125 95" stroke="#2C2416" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            {/* sweat */}
            <ellipse cx="130" cy="72" rx="3" ry="5" fill="#6BADE5" opacity="0.7"/>
          </>
        )}
        {/* Sparkles */}
        <text x="20" y="45" fontSize="14" opacity="0.6">✨</text>
        <text x="130" y="50" fontSize="10" opacity="0.5">⭐</text>
      </svg>
      <p className="shoe-speech">{mood === 'happy' ? 'مرحباً بك في STEPLY! 👟' : 'خطأ في البيانات، حاول مجدداً'}</p>
    </div>
  );
}

// Floating background shoes
function BgShoe({ style, flip }) {
  return (
    <svg viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg"
         style={{ ...style, transform: `${flip ? 'scaleX(-1)' : ''} ${style.transform || ''}` }}>
      <path d="M5 38 Q8 22 22 18 L52 17 Q65 17 70 26 Q75 35 72 40 Q68 46 40 47 Q10 47 5 38Z" fill="currentColor" opacity="0.12"/>
      <path d="M22 18 L22 8 Q23 3 30 2 L44 2 Q51 2 51 8 L51 17" fill="currentColor" opacity="0.1"/>
      <path d="M5 40 Q40 50 72 40 L72 45 Q40 55 5 45Z" fill="currentColor" opacity="0.08"/>
    </svg>
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mood, setMood] = useState('happy');
  const { login, register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  function validate() {
    const e = {};
    if (mode === 'register') {
      if (!form.username || form.username.length < 3) e.username = 'الاسم 3 أحرف على الأقل';
    }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'بريد إلكتروني غير صالح';
    if (!form.password || form.password.length < 8) e.password = 'كلمة المرور 8 أحرف على الأقل';
    if (mode === 'register') {
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password))
        e.password = 'يجب أن تحتوي حرف كبير وصغير ورقم';
      if (form.password !== form.confirmPassword) e.confirmPassword = 'كلمتا المرور غير متطابقتين';
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      setMood('sad');
      return;
    }
    setErrors({});
    setLoading(true);

    if (mode === 'login') {
      const result = await login(form.email, form.password);
      if (result.success) {
        setMood('happy');
        toast.success('مرحباً بك! 🎉');
        navigate('/');
      } else {
        setMood('sad');
        toast.error(result.error);
      }
    } else {
      const result = await register(form.username, form.email, form.password);
      if (result.success) {
        toast.success('تم إنشاء حسابك! سجل الدخول الآن');
        setMode('login');
        setForm({ ...form, password: '', confirmPassword: '' });
      } else {
        setMood('sad');
        toast.error(result.error);
      }
    }
    setLoading(false);
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(er => ({ ...er, [e.target.name]: '' }));
    if (mood === 'sad') setMood('happy');
  }

  return (
    <div className="login-page">
      {/* Animated background shoes */}
      <BgShoe style={{ position:'absolute',top:'8%',left:'5%',width:'120px',color:'#C96A42'}} />
      <BgShoe style={{ position:'absolute',bottom:'15%',right:'3%',width:'90px',color:'#C96A42'}} flip />
      <BgShoe style={{ position:'absolute',top:'55%',left:'2%',width:'70px',color:'#C96A42'}} />
      <BgShoe style={{ position:'absolute',top:'20%',right:'6%',width:'100px',color:'#C96A42'}} flip />

      <div className="login-container fade-up">
        {/* Brand */}
        <div className="login-brand">
          <span className="brand-icon">👟</span>
          <h1>STEPLY</h1>
          <p>متجر الأحذية العصرية</p>
        </div>

        {/* Character */}
        <ShoeCharacter mood={mood} />

        {/* Tab switch */}
        <div className="login-tabs">
          <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setErrors({}); setMood('happy'); }}>
            تسجيل الدخول
          </button>
          <button className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setErrors({}); setMood('happy'); }}>
            حساب جديد
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="login-form" noValidate autoComplete="off">
          {mode === 'register' && (
            <div className={`field ${errors.username ? 'has-error' : ''}`}>
              <label>اسم المستخدم</label>
              <div className="input-wrap">
                <span className="icon">👤</span>
                <input name="username" type="text" placeholder="اسمك هنا..." value={form.username} onChange={handleChange} maxLength={30} autoComplete="username"/>
              </div>
              {errors.username && <span className="err">{errors.username}</span>}
            </div>
          )}

          <div className={`field ${errors.email ? 'has-error' : ''}`}>
            <label>البريد الإلكتروني</label>
            <div className="input-wrap">
              <span className="icon">📧</span>
              <input name="email" type="email" placeholder="example@email.com" value={form.email} onChange={handleChange} autoComplete="email"/>
            </div>
            {errors.email && <span className="err">{errors.email}</span>}
          </div>

          <div className={`field ${errors.password ? 'has-error' : ''}`}>
            <label>كلمة المرور</label>
            <div className="input-wrap">
              <span className="icon">🔒</span>
              <input name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={handleChange} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/>
              <button type="button" className="toggle-pass" onClick={() => setShowPassword(s => !s)}>
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span className="err">{errors.password}</span>}
          </div>

          {mode === 'register' && (
            <div className={`field ${errors.confirmPassword ? 'has-error' : ''}`}>
              <label>تأكيد كلمة المرور</label>
              <div className="input-wrap">
                <span className="icon">🔑</span>
                <input name="confirmPassword" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password"/>
              </div>
              {errors.confirmPassword && <span className="err">{errors.confirmPassword}</span>}
            </div>
          )}

          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            {loading ? <span className="spinner"/> : mode === 'login' ? '🚀 دخول' : '✨ إنشاء حساب'}
          </button>
        </form>

        {mode === 'login' && (
          <p className="demo-hint">
            🧪 تجربة: <strong>admin@shoeshop.com</strong> / <strong>Admin@12345</strong>
          </p>
        )}
      </div>
    </div>
  );
}
