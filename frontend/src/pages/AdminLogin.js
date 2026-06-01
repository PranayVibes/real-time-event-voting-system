import React, { useState } from 'react';
import { adminAPI } from '../services/api';
import Header from '../components/Header';

const AdminLogin = ({ onLogin }) => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.login(form);
      localStorage.setItem('adminToken', res.data.token);
      onLogin();
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="spotlight-bg min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Header subtitle="Admin Control Panel" />

        <div className="gold-card rounded-2xl p-8 mt-4">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">🔐</div>
            <h2 className="font-display text-xl font-bold" style={{ color: '#F5E6D3' }}>Admin Access</h2>
            <p className="font-body text-xs mt-1" style={{ color: '#A07060' }}>Authorized personnel only</p>
          </div>

          <div className="gold-divider mb-6"></div>

          <div className="space-y-4">
            <div>
              <label className="font-body text-xs font-medium block mb-1.5" style={{ color: '#A07060' }}>
                USERNAME
              </label>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                placeholder="Enter username"
                className="w-full px-4 py-3 rounded-xl font-body text-sm outline-none"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(212,175,55,0.3)',
                  color: '#F5E6D3',
                }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit(e)}
              />
            </div>

            <div>
              <label className="font-body text-xs font-medium block mb-1.5" style={{ color: '#A07060' }}>
                PASSWORD
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl font-body text-sm outline-none"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(212,175,55,0.3)',
                  color: '#F5E6D3',
                }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit(e)}
              />
            </div>

            {error && (
              <div className="rounded-xl p-3 bg-red-900/30 border border-red-500/40">
                <p className="font-body text-xs text-center" style={{ color: '#fca5a5' }}>{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading || !form.username || !form.password}
              className="btn-gold w-full py-3.5 rounded-xl font-body font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Authenticating...' : 'Login to Admin Panel'}
            </button>
          </div>

          <div className="gold-divider mt-6 mb-4"></div>
          <p className="font-body text-xs text-center" style={{ color: '#5A3540' }}>
           
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
