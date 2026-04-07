import React, { useState } from 'react';
import useAuthStore from '../hooks/useAuthStore';
import api from '../services/api';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [secret, setSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [isSetupMode, setIsSetupMode] = useState(false);

  const handleSetup2FA = async () => {
    try {
      setLoading(true);
      const { data } = await api.post('/auth/2fa/setup');
      setQrCode(data.qrCodeUrl);
      setSecret(data.secret);
      setIsSetupMode(true);
      toast.success('Scan the QR code with your authenticator app');
    } catch (error) {
      toast.error('Failed to initiate 2FA setup');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/auth/2fa/verify', { token: totpCode });
      toast.success('2FA successfully enabled!');
      setIsSetupMode(false);
      setQrCode(null);
      setSecret('');
      setTotpCode('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid 2FA code');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2FA = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/auth/2fa/disable', { token: totpCode });
      toast.success('2FA successfully disabled');
      setTotpCode('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid 2FA code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-page" style={{ padding: '24px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Security Settings</h1>
      
      <div className="card" style={{ background: 'var(--color-surface)', padding: '24px', borderRadius: 'var(--radius-lg)' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Two-Factor Authentication (2FA)</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
          Enhance your account security by enabling two-factor authentication.
        </p>

        {!isSetupMode ? (
          <div>
            <button 
              className="btn btn--primary" 
              onClick={handleSetup2FA}
              disabled={loading}
              style={{ marginRight: '12px' }}
            >
              Requirements / Enable 2FA
            </button>
            <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '12px', color: 'var(--color-danger)' }}>Disable 2FA</h3>
              <form onSubmit={handleDisable2FA} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input 
                  type="text" 
                  placeholder="Enter 2FA Code" 
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  maxLength={6}
                  required
                  style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg)',
                    color: 'white'
                  }}
                />
                <button type="submit" className="btn btn--danger" disabled={loading}>
                  Disable
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="setup-2fa">
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <img src={qrCode} alt="2FA QR Code" style={{ background: 'white', padding: '16px', borderRadius: '8px' }} />
              <p style={{ marginTop: '12px', fontFamily: 'monospace', color: 'var(--color-accent)' }}>
                Secret: {secret}
              </p>
            </div>
            <form onSubmit={handleVerify2FA} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input 
                type="text" 
                placeholder="Enter 6-digit code" 
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                maxLength={6}
                required
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg)',
                  color: 'white',
                  width: '100%'
                }}
              />
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn--primary" style={{ flex: 1 }} disabled={loading}>
                  Verify & Enable
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setIsSetupMode(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
