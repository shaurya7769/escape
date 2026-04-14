import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../hooks/useAuthStore';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { Eye, EyeOff, MapPin, ChevronDown } from 'lucide-react';

const LoginPage = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'otp'
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', username: '', skatepark: '' });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [tempToken, setTempToken] = useState('');

  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const { data: skateparks = [] } = useQuery({
    queryKey: ['skateparks'],
    queryFn: async () => { const { data } = await api.get('/auth/skateparks'); return data.data; },
    enabled: mode === 'register',
  });

  const handleInput = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleOtpChange = (val, idx) => {
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
    if (!val && idx > 0) document.getElementById(`otp-${idx - 1}`)?.focus();
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) document.getElementById(`otp-${idx - 1}`)?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...otp];
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setOtp(next);
    document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'otp') {
        const code = otp.join('');
        if (code.length !== 6) { toast.error('Enter the full 6-digit code'); return; }
        const { data } = await api.post('/auth/verify-otp', { tempToken, otpCode: code });
        setAuth(data.user, data.token);
        toast.success(`Welcome back, ${data.user.username}! 🛹`);
        navigate('/feed');
        return;
      }
      if (mode === 'login') {
        const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
        if (data.status === 'pending_otp') {
          setTempToken(data.tempToken);
          setMode('otp');
          toast('Check your email for your code', { icon: '📬' });
          return;
        }
        setAuth(data.user, data.token);
        navigate('/feed');
      } else {
        if (!form.username || !form.email || !form.password)
          return toast.error('All fields are required');
        const { data } = await api.post('/auth/register', {
          username: form.username, email: form.email, password: form.password,
          skatepark_location: form.skatepark || null,
        });
        if (data.status === 'pending_otp') {
          setTempToken(data.tempToken);
          setMode('otp');
          toast('Account created! Check your email for your code', { icon: '📬' });
          return;
        }
        setAuth(data.user, data.token);
        toast.success('Account created! Welcome to Escape 🛹');
        navigate('/feed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      {/* Background art */}
      <div className="login-bg-art" aria-hidden>
        <div className="art-circle" />
        <div className="art-line" />
        <div className="art-grid" />
      </div>

      <div className="login-card animate-fade-in">
        {/* Header */}
        <div className="login-brand">
          <span className="login-brand-mark">◈</span>
          <h1 className="login-title">ESCAPE</h1>
          <p className="login-sub">
            {mode === 'otp' ? 'Check your email for a 6-digit code' : mode === 'register' ? 'Create your skater profile' : 'Sign in to your skate account'}
          </p>
        </div>

        {/* Mode tabs */}
        {mode !== 'otp' && (
          <div className="login-tabs">
            <button className={`login-tab ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Sign In</button>
            <button className={`login-tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Create Account</button>
            <div className="login-tab-indicator" style={{ transform: `translateX(${mode === 'register' ? '100%' : '0'})` }} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {/* OTP mode */}
          {mode === 'otp' && (
            <>
              <div className="otp-wrap" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    className="otp-input"
                    value={digit}
                    onChange={e => handleOtpChange(e.target.value, i)}
                    onKeyDown={e => handleOtpKeyDown(e, i)}
                    maxLength={1}
                    autoFocus={i === 0}
                    autoComplete="off"
                  />
                ))}
              </div>
              <p className="otp-hint">Didn't receive a code? <button type="button" className="link-btn">Resend</button></p>
            </>
          )}

          {/* Login mode */}
          {mode === 'login' && (
            <>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-input" placeholder="skater@escape.app" value={form.email} onChange={handleInput} required autoFocus />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input name="password" type={showPw ? 'text' : 'password'} className="form-input" placeholder="••••••••" value={form.password} onChange={handleInput} required style={{ paddingRight: '42px' }} />
                  <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', padding: '2px' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Register mode */}
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input name="username" type="text" className="form-input" placeholder="sk8er_pro" value={form.username} onChange={handleInput} required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-input" placeholder="you@escape.app" value={form.email} onChange={handleInput} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input name="password" type={showPw ? 'text' : 'password'} className="form-input" placeholder="Min. 8 characters" value={form.password} onChange={handleInput} required style={{ paddingRight: '42px' }} />
                  <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', padding: '2px' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label"><MapPin size={12} style={{ display: 'inline', marginRight: '5px' }} />Your Home Skatepark <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <select name="skatepark" className="form-select" value={form.skatepark} onChange={handleInput}>
                  <option value="">Select your park...</option>
                  {skateparks.map(sp => <option key={sp} value={sp}>{sp}</option>)}
                </select>
              </div>
              <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '10px', lineHeight: 1.5 }}>
                Your coach will assign tricks and sessions. Accounts start as Student — admins promote coaches.
              </p>
            </>
          )}

          <button type="submit" className="btn btn--primary btn--full" disabled={loading} style={{ marginTop: '20px', padding: '13px', fontSize: '0.9rem' }}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : mode === 'otp' ? 'Verify Code' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {mode === 'otp' && (
          <button type="button" className="link-btn" style={{ marginTop: '16px', display: 'block', textAlign: 'center', width: '100%' }} onClick={() => { setMode('login'); setOtp(['','','','','','']); }}>
            ← Back to sign in
          </button>
        )}
      </div>

      <style>{`
        .login-root {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          background: var(--bg);
          padding: 24px;
          position: relative;
          overflow: hidden;
        }

        .login-bg-art {
          position: absolute; inset: 0; pointer-events: none; overflow: hidden;
        }
        .art-circle {
          position: absolute; width: 500px; height: 500px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.025);
          top: -100px; right: -100px;
          animation: float 8s ease-in-out infinite;
        }
        .art-line {
          position: absolute; bottom: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent);
        }
        .art-grid {
          position: absolute; inset: 0;
          background-image: linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px);
          background-size: 48px 48px;
        }

        .login-card {
          width: 100%; max-width: 400px;
          background: var(--surface);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-xl);
          padding: 36px;
          box-shadow: 0 40px 100px rgba(0,0,0,0.6);
          position: relative; z-index: 1;
        }

        .login-brand { text-align: center; margin-bottom: 28px; }
        .login-brand-mark { font-size: 2rem; display: block; margin-bottom: 10px; line-height: 1; opacity: 0.9; }
        .login-title { font-size: 1.1rem; font-weight: 900; letter-spacing: 0.2em; color: var(--white); margin-bottom: 6px; }
        .login-sub { font-size: 0.82rem; color: var(--text-muted); line-height: 1.5; }

        .login-tabs {
          display: flex; position: relative;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 3px;
          margin-bottom: 24px;
          overflow: hidden;
        }
        .login-tab {
          flex: 1; padding: 8px; font-size: 0.82rem; font-weight: 700;
          background: transparent; border: none;
          color: var(--text-muted); border-radius: var(--radius-sm);
          position: relative; z-index: 1;
          transition: color var(--t-base) var(--ease);
        }
        .login-tab.active { color: var(--white); }
        .login-tab-indicator {
          position: absolute; top: 3px; bottom: 3px;
          left: 3px; width: calc(50% - 3px);
          background: var(--surface-hover);
          border: 1px solid var(--border-bright);
          border-radius: var(--radius-sm);
          transition: transform var(--t-base) var(--ease);
        }

        .login-form { display: flex; flex-direction: column; }

        /* OTP inputs */
        .otp-wrap { display: flex; gap: 8px; justify-content: center; margin: 8px 0 16px; }
        .otp-input {
          width: 46px; height: 56px;
          background: var(--surface-2); border: 1px solid var(--border);
          border-radius: var(--radius-md);
          color: var(--white); font-size: 1.4rem; font-weight: 800;
          text-align: center; outline: none;
          transition: border-color var(--t-fast), box-shadow var(--t-fast);
          font-family: var(--font-mono);
        }
        .otp-input:focus { border-color: var(--white); box-shadow: 0 0 0 3px rgba(255,255,255,0.06); }
        .otp-input:not(:placeholder-shown) { border-color: var(--border-bright); }
        .otp-hint { font-size: 0.78rem; color: var(--text-muted); text-align: center; margin-top: 8px; }
        .link-btn { background: none; border: none; color: var(--gray-1); font-size: inherit; cursor: pointer; text-decoration: underline; font-family: inherit; }
      `}</style>
    </div>
  );
};

export default LoginPage;
