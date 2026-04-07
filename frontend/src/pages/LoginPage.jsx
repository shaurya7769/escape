import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../hooks/useAuthStore';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [isPending2FA, setIsPending2FA] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [tempToken, setTempToken] = useState('');
  
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isPending2FA) {
        const { data } = await api.post('/auth/2fa/login', { tempToken, totpCode });
        setAuth(data.user, data.token);
        toast.success(`Welcome back!`);
        navigate('/social');
        return;
      }

      if (isLogin) {
        const { data } = await api.post('/auth/login', { email, password });
        if (data.status === 'pending_2fa') {
          setIsPending2FA(true);
          setTempToken(data.tempToken);
          toast.success('Please enter your 2FA code');
          return;
        }
        setAuth(data.user, data.token);
        toast.success(`Welcome back, ${data.user.username}!`);
      } else {
        const { data } = await api.post('/auth/register', { username, email, password, role });
        setAuth(data.user, data.token);
        toast.success('Account created successfully!');
      }
      navigate('/social');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>🛹 SKATE CMS</h1>
          <p>{isLogin ? 'Sign in to your skate academy' : 'Create your skate profile'}</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {isPending2FA ? (
            <div className="form-group">
              <label>Authentication Code</label>
              <input 
                type="text" 
                placeholder="6-digit code" 
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                maxLength={6}
                required
              />
            </div>
          ) : (
            <>
              {!isLogin && (
                <div className="form-group">
                  <label>Username</label>
                  <input 
                    type="text" 
                    placeholder="skater_pro" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {!isLogin && (
                <div className="form-group">
                  <label>Role</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="form-select"
                  >
                    <option value="student">Student</option>
                    <option value="coach">Coach</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              )}
            </>
          )}
          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Processing...' : (isPending2FA ? 'Verify Code' : (isLogin ? 'Sign In' : 'Create Account'))}
          </button>
        </form>

        {!isPending2FA && (
          <div className="auth-toggle">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button type="button" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        )}
      </div>

      <style>{`
        .login-page {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg);
          padding: 20px;
        }

        .login-card {
          width: 100%;
          max-width: 400px;
          background: var(--color-surface);
          padding: 40px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }

        .login-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .login-header h1 {
          font-size: 1.5rem;
          color: var(--color-accent);
          letter-spacing: 2px;
        }

        .login-header p {
          color: var(--color-text-muted);
          font-size: 0.875rem;
          margin-top: 8px;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-size: 0.875rem;
          color: var(--color-text-muted);
        }

        .form-group input, .form-select {
          width: 100%;
          padding: 12px;
          background: var(--color-bg);
          border: 1px solid var(--color-border);
          color: white;
          border-radius: var(--radius-md);
          outline: none;
          transition: border-color 0.2s;
        }

        .form-select {
          appearance: none;
          cursor: pointer;
        }

        .form-group input:focus, .form-select:focus {
          border-color: var(--color-accent);
        }

        .btn--full {
          width: 100%;
          justify-content: center;
          padding: 14px;
          font-size: 1rem;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .auth-toggle {
          margin-top: 24px;
          text-align: center;
          font-size: 0.875rem;
          color: var(--color-text-muted);
        }

        .auth-toggle button {
          background: none;
          border: none;
          color: var(--color-accent);
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          margin-left: 4px;
        }

        .auth-toggle button:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
