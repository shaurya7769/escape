import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../hooks/useAuthStore';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleLogin = (e) => {
    e.preventDefault();
    // Demo login logic (always succeeds for testing)
    const mockUser = {
      id: '123',
      name: 'Skate Pro',
      email: email || 'skater@example.com',
      role: 'student'
    };
    login(mockUser, 'demo_token');
    navigate('/social');
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>🛹 SKATE CMS</h1>
          <p>Sign in to your skate academy</p>
        </div>
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn--primary btn--full">
            Sign In
          </button>
        </form>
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

        .form-group input {
          width: 100%;
          padding: 12px;
          background: var(--color-bg);
          border: 1px solid var(--color-border);
          color: white;
          border-radius: var(--radius-md);
          outline: none;
          transition: border-color 0.2s;
        }

        .form-group input:focus {
          border-color: var(--color-accent);
        }

        .btn--full {
          width: 100%;
          justify-content: center;
          padding: 14px;
          font-size: 1rem;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
