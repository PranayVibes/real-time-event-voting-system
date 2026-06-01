import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { adminAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import Header from '../components/Header';
import ResultsChart from '../components/ResultsChart';

const DURATIONS = [30, 45, 60, 90, 120, 180];

const AdminDashboard = ({ onLogout }) => {
  const { socket } = useSocket();

  const [stats, setStats] = useState({ mrCandidates: [], mrsCandidates: [], totalVotes: 0, session: null });
  const [newCandidate, setNewCandidate] = useState({ name: '', performanceNumber: '', category: 'mr' });
  const [addingCandidate, setAddingCandidate] = useState(false);
  const [duration, setDuration] = useState(60);
  const [votingCategory, setVotingCategory] = useState('both');
  const [sessionActive, setSessionActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeTab, setActiveTab] = useState('control');
  const confettiFired = useRef(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchStats = useCallback(async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data);
      const s = res.data.session;
      const isActive = s?.isActive && new Date() < new Date(s?.endTime);
      setSessionActive(!!isActive);
      setLoading(false);
    } catch (err) {
      console.error('Stats fetch error', err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const poll = setInterval(fetchStats, 3000);
    return () => clearInterval(poll);
  }, [fetchStats]);

  useEffect(() => {
    if (!socket) return;
    socket.on('voteUpdate', () => fetchStats());
    socket.on('votingStarted', () => { setSessionActive(true); confettiFired.current = false; });
    socket.on('votingStopped', () => {
      setSessionActive(false);
      if (!confettiFired.current) {
        confettiFired.current = true;
        fireConfetti();
      }
    });
    socket.on('votesReset', () => fetchStats());
    return () => {
      socket.off('voteUpdate');
      socket.off('votingStarted');
      socket.off('votingStopped');
      socket.off('votesReset');
    };
  }, [socket, fetchStats]);

  const fireConfetti = () => {
    const count = 200;
    const defaults = { origin: { y: 0.7 } };
    const fire = (particleRatio, opts) => {
      confetti({ ...defaults, ...opts, particleCount: Math.floor(count * particleRatio) });
    };
    fire(0.25, { spread: 26, startVelocity: 55, colors: ['#D4AF37', '#F0D060'] });
    fire(0.2, { spread: 60, colors: ['#8B0000', '#C41E3A'] });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ['#D4AF37', '#ffffff'] });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45, colors: ['#D4AF37'] });
  };

  const handleAddCandidate = async () => {
    if (!newCandidate.name.trim()) return;
    setAddingCandidate(true);
    try {
      await adminAPI.addCandidate(newCandidate);
      setNewCandidate(p => ({ ...p, name: '', performanceNumber: '' }));
      fetchStats();
      showToast('Candidate added successfully!');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to add candidate', 'error');
    } finally {
      setAddingCandidate(false);
    }
  };

  const handleDeleteCandidate = async (id) => {
    try {
      await adminAPI.deleteCandidate(id);
      fetchStats();
      showToast('Candidate removed');
    } catch {
      showToast('Failed to delete candidate', 'error');
    }
  };

  const handleStartVoting = async () => {
    try {
      await adminAPI.startVoting({ duration, category: votingCategory });
      setSessionActive(true);
      showToast(`Voting started! ${duration}s countdown begun.`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to start voting', 'error');
    }
  };

  const handleStopVoting = async () => {
    try {
      await adminAPI.stopVoting();
      setSessionActive(false);
      fireConfetti();
      showToast('Voting stopped!');
    } catch {
      showToast('Failed to stop voting', 'error');
    }
  };

  const handleReveal = async () => {
    try {
      const res = await adminAPI.revealResults();
      showToast(res.data.showResults ? 'Results revealed to audience!' : 'Results hidden from audience');
    } catch {
      showToast('Failed to toggle results', 'error');
    }
  };

  const handleReset = async () => {
    try {
      await adminAPI.resetVotes();
      setConfirmReset(false);
      fetchStats();
      showToast('All votes reset successfully');
    } catch {
      showToast('Failed to reset votes', 'error');
    }
  };

  const allCandidates = [...(stats.mrCandidates || []), ...(stats.mrsCandidates || [])];

  if (loading) {
    return (
      <div className="spotlight-bg min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-2 mx-auto mb-4 animate-spin"
            style={{ borderColor: '#D4AF37', borderTopColor: 'transparent' }}></div>
          <p className="font-body" style={{ color: '#A07060' }}>Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="spotlight-bg min-h-screen">
      <div className="max-w-2xl mx-auto px-4 pb-16">
        {/* Header */}
        <Header subtitle="Admin Control Panel" />

        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 rounded-xl px-5 py-3 font-body text-sm font-medium shadow-2xl
            ${toast.type === 'error' ? 'bg-red-900 border border-red-500/50 text-red-200' : 'bg-green-900 border border-green-500/50 text-green-200'}`}>
            {toast.msg}
          </div>
        )}

        {/* Top bar: Projector + Logout */}
        <div className="flex justify-between items-center mb-4">
          <a href="/display" target="_blank" rel="noopener noreferrer"
            className="font-body text-xs px-4 py-2 rounded-lg border flex items-center gap-1.5 transition-all hover:-translate-y-0.5"
            style={{ borderColor: 'rgba(212,175,55,0.3)', color: '#D4AF37', background: 'rgba(212,175,55,0.06)' }}>
            📺 Projector Display
          </a>
          <button onClick={onLogout} className="font-body text-xs px-4 py-2 rounded-lg border"
            style={{ borderColor: 'rgba(212,175,55,0.2)', color: '#A07060' }}>
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden mb-6 border" style={{ borderColor: 'rgba(212,175,55,0.2)' }}>
          {['control', 'candidates', 'results'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-3 font-body text-sm font-medium capitalize transition-all"
              style={{
                background: activeTab === tab ? 'linear-gradient(135deg, #8B0000, #C41E3A)' : 'rgba(10,0,5,0.6)',
                color: activeTab === tab ? '#F5E6D3' : '#A07060',
              }}
            >
              {tab === 'control' ? '⚙️ Control' : tab === 'candidates' ? '👥 Candidates' : '📊 Results'}
            </button>
          ))}
        </div>

        {/* === CONTROL TAB === */}
        {activeTab === 'control' && (
          <div className="space-y-5">
            {/* Live Status */}
            <div className={`rounded-2xl p-5 text-center border ${
              sessionActive
                ? 'border-green-500/40 bg-green-900/20'
                : 'border-gray-600/30 bg-gray-900/20'
            }`}>
              <div className="flex items-center justify-center gap-3 mb-2">
                <div className={`w-3 h-3 rounded-full ${sessionActive ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                <span className="font-display text-lg font-bold" style={{ color: sessionActive ? '#86efac' : '#A07060' }}>
                  {sessionActive ? 'VOTING IS LIVE' : 'VOTING CLOSED'}
                </span>
              </div>
              <p className="font-body text-xs" style={{ color: '#A07060' }}>
                Total votes cast: <span className="font-bold" style={{ color: '#D4AF37' }}>{stats.totalVotes}</span>
              </p>
            </div>

            {/* Voting Settings */}
            {!sessionActive && (
              <div className="gold-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold" style={{ color: '#F5E6D3' }}>Voting Settings</h3>
                <div className="gold-divider"></div>

                <div>
                  <label className="font-body text-xs font-medium block mb-2" style={{ color: '#A07060' }}>DURATION</label>
                  <div className="grid grid-cols-3 gap-2">
                    {DURATIONS.map(d => (
                      <button
                        key={d}
                        onClick={() => setDuration(d)}
                        className="py-2 rounded-lg font-body text-sm font-medium transition-all"
                        style={{
                          background: duration === d ? 'linear-gradient(135deg, #D4AF37, #F0D060)' : 'rgba(212,175,55,0.08)',
                          color: duration === d ? '#1A0008' : '#D4AF37',
                          border: `1px solid ${duration === d ? '#D4AF37' : 'rgba(212,175,55,0.2)'}`,
                        }}
                      >
                        {d}s
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-body text-xs font-medium block mb-2" style={{ color: '#A07060' }}>CATEGORY</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[['both', 'Both'], ['mr', 'Mr Only'], ['mrs', 'Mrs Only']].map(([val, label]) => (
                      <button
                        key={val}
                        onClick={() => setVotingCategory(val)}
                        className="py-2 rounded-lg font-body text-sm font-medium transition-all"
                        style={{
                          background: votingCategory === val ? 'rgba(139,0,0,0.6)' : 'rgba(139,0,0,0.1)',
                          color: votingCategory === val ? '#F5E6D3' : '#A07060',
                          border: `1px solid ${votingCategory === val ? '#8B0000' : 'rgba(139,0,0,0.2)'}`,
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Control Buttons */}
            <div className="grid grid-cols-1 gap-3">
              {!sessionActive ? (
                <button onClick={handleStartVoting} className="btn-gold py-4 rounded-xl font-body font-bold text-base">
                  ▶ Start Voting ({duration}s)
                </button>
              ) : (
                <button onClick={handleStopVoting} className="btn-crimson py-4 rounded-xl font-body font-bold text-base">
                  ⏹ Stop Voting Now
                </button>
              )}

              <button onClick={handleReveal}
                className="py-3.5 rounded-xl font-body font-semibold text-sm transition-all hover:-translate-y-0.5"
                style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', color: '#D4AF37' }}>
                👁 Toggle Result Visibility (Projector)
              </button>

              {!confirmReset ? (
                <button onClick={() => setConfirmReset(true)}
                  className="py-3 rounded-xl font-body font-semibold text-sm transition-all"
                  style={{ background: 'rgba(255,50,50,0.08)', border: '1px solid rgba(255,50,50,0.2)', color: '#fca5a5' }}>
                  🔄 Reset All Votes
                </button>
              ) : (
                <div className="rounded-xl p-4 border border-red-500/40 bg-red-900/20 text-center">
                  <p className="font-body text-sm mb-3" style={{ color: '#fca5a5' }}>Are you sure? This cannot be undone.</p>
                  <div className="flex gap-3 justify-center">
                    <button onClick={handleReset} className="px-5 py-2 rounded-lg font-body text-sm font-bold bg-red-700 text-white">Yes, Reset</button>
                    <button onClick={() => setConfirmReset(false)} className="px-5 py-2 rounded-lg font-body text-sm"
                      style={{ border: '1px solid rgba(212,175,55,0.2)', color: '#A07060' }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* === CANDIDATES TAB === */}
        {activeTab === 'candidates' && (
          <div className="space-y-5">
            {/* Add Candidate Form */}
            <div className="gold-card rounded-2xl p-5">
              <h3 className="font-display text-base font-bold mb-4" style={{ color: '#F5E6D3' }}>Add New Candidate</h3>
              <div className="gold-divider mb-4"></div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-body text-xs font-medium block mb-1.5" style={{ color: '#A07060' }}>CATEGORY</label>
                    <select
                      value={newCandidate.category}
                      onChange={e => setNewCandidate(p => ({ ...p, category: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl font-body text-sm outline-none"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.3)', color: '#F5E6D3' }}
                    >
                      <option value="mr" style={{ background: '#1A0008' }}>Mr. Farewell</option>
                      <option value="mrs" style={{ background: '#1A0008' }}>Mrs. Farewell</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-body text-xs font-medium block mb-1.5" style={{ color: '#A07060' }}>PERF. NUMBER</label>
                    <input
                      type="text"
                      value={newCandidate.performanceNumber}
                      onChange={e => setNewCandidate(p => ({ ...p, performanceNumber: e.target.value }))}
                      placeholder="e.g. 01"
                      className="w-full px-3 py-2.5 rounded-xl font-body text-sm outline-none"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.3)', color: '#F5E6D3' }}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-body text-xs font-medium block mb-1.5" style={{ color: '#A07060' }}>FULL NAME *</label>
                  <input
                    type="text"
                    value={newCandidate.name}
                    onChange={e => setNewCandidate(p => ({ ...p, name: e.target.value }))}
                    placeholder="Enter candidate's full name"
                    className="w-full px-4 py-3 rounded-xl font-body text-sm outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.3)', color: '#F5E6D3' }}
                    onKeyDown={e => e.key === 'Enter' && handleAddCandidate()}
                  />
                </div>
                <button
                  onClick={handleAddCandidate}
                  disabled={addingCandidate || !newCandidate.name.trim()}
                  className="btn-gold w-full py-3 rounded-xl font-body font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {addingCandidate ? 'Adding...' : '+ Add Candidate'}
                </button>
              </div>
            </div>

            {/* Candidate Lists */}
            {[['mr', '👑 Mr. Farewell', stats.mrCandidates], ['mrs', '👸 Mrs. Farewell', stats.mrsCandidates]].map(([cat, label, list]) => (
              <div key={cat} className="gold-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-base font-bold gold-text">{label}</h3>
                  <span className="font-body text-xs px-2 py-1 rounded-full"
                    style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>
                    {list?.length || 0} candidates
                  </span>
                </div>
                <div className="gold-divider mb-3"></div>
                {!list || list.length === 0 ? (
                  <p className="font-body text-sm text-center py-4" style={{ color: '#5A3540' }}>No candidates yet</p>
                ) : (
                  <div className="space-y-2">
                    {list.map(c => (
                      <div key={c._id} className="flex items-center justify-between rounded-xl px-4 py-3"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,55,0.1)' }}>
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm"
                            style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.3)' }}>
                            {c.performanceNumber || '?'}
                          </span>
                          <div>
                            <p className="font-body text-sm font-medium" style={{ color: '#F5E6D3' }}>{c.name}</p>
                            <p className="font-body text-xs" style={{ color: '#A07060' }}>{c.votes} votes</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteCandidate(c._id)}
                          className="text-red-400 hover:text-red-300 font-body text-xs px-3 py-1.5 rounded-lg transition-colors"
                          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* === RESULTS TAB === */}
        {activeTab === 'results' && (
          <div className="space-y-5">
            <div className="gold-card rounded-2xl p-4 text-center">
              <p className="font-body text-xs" style={{ color: '#A07060' }}>
                Live vote count • Auto-refreshes every 3s
              </p>
              <p className="font-display text-2xl font-bold mt-1 gold-text">{stats.totalVotes} Total Votes</p>
            </div>
            <ResultsChart candidates={stats.mrCandidates} title="Mr. Farewell" icon="👑" />
            <ResultsChart candidates={stats.mrsCandidates} title="Mrs. Farewell" icon="👸" />

            {stats.totalVotes === 0 && (
              <div className="text-center py-8">
                <p className="font-body text-sm" style={{ color: '#5A3540' }}>No votes cast yet</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
