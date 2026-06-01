import React, { useState, useEffect, useCallback } from 'react';
import { votingAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import CountdownTimer from '../components/CountdownTimer';

const DisplayPage = () => {
  const { socket } = useSocket();
  const [status, setStatus] = useState({ isActive: false, endTime: null, showResults: false });
  const [stats, setStats] = useState({ mrCandidates: [], mrsCandidates: [] });

  const fetchStatus = useCallback(async () => {
    try {
      const res = await votingAPI.getStatus();
      setStatus(res.data);
    } catch {}
  }, []);

  useEffect(() => {
    fetchStatus();
    const poll = setInterval(fetchStatus, 4000);
    return () => clearInterval(poll);
  }, [fetchStatus]);

  useEffect(() => {
    if (!socket) return;
    socket.on('votingStarted', (d) => setStatus(prev => ({ ...prev, isActive: true, endTime: d.endTime })));
    socket.on('votingStopped', () => setStatus(prev => ({ ...prev, isActive: false })));
    socket.on('resultsToggled', (d) => setStatus(prev => ({ ...prev, showResults: d.show })));
    socket.on('votesReset', () => setStats({ mrCandidates: [], mrsCandidates: [] }));
    return () => {
      socket.off('votingStarted');
      socket.off('votingStopped');
      socket.off('resultsToggled');
      socket.off('votesReset');
    };
  }, [socket]);

  return (
    <div className="spotlight-bg min-h-screen flex flex-col items-center justify-center p-8">
      {/* Title */}
      <div className="text-center mb-12">
        <div className="text-4xl mb-3">♛</div>
        <h1 className="font-display text-6xl md:text-8xl font-black mb-2 gold-text">
          Mr & Mrs
        </h1>
        <h2 className="font-display text-5xl md:text-7xl font-bold" style={{ color: '#F5E6D3' }}>
          Farewell <span className="gold-text">2026</span>
        </h2>
        <div className="flex items-center justify-center gap-4 mt-6">
          <div className="flex-1 max-w-48 gold-divider"></div>
          <div className="w-2 h-2 rounded-full" style={{ background: '#D4AF37' }}></div>
          <div className="flex-1 max-w-48 gold-divider"></div>
        </div>
      </div>

      {/* Status indicator */}
      <div className={`rounded-3xl px-12 py-6 text-center mb-8 ${
        status.isActive
          ? 'border-2 border-green-400/60 bg-green-900/20'
          : 'border-2 border-gray-600/40 bg-gray-900/20'
      }`}
        style={{ minWidth: '400px' }}>
        <div className="flex items-center justify-center gap-4 mb-2">
          <div className={`w-4 h-4 rounded-full ${status.isActive ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
          <span className="font-display text-3xl font-bold"
            style={{ color: status.isActive ? '#86efac' : '#A07060' }}>
            {status.isActive ? 'VOTING IS LIVE' : 'VOTING CLOSED'}
          </span>
        </div>
        {!status.isActive && !status.showResults && (
          <p className="font-body text-lg" style={{ color: '#A07060' }}>
            Waiting for host to begin...
          </p>
        )}
      </div>

      {/* Countdown */}
      {status.isActive && status.endTime && (
        <div className="mb-8 scale-150">
          <CountdownTimer endTime={status.endTime} onExpire={() => setStatus(prev => ({ ...prev, isActive: false }))} />
        </div>
      )}

      {/* Instruction for voting */}
      {status.isActive && (
        <div className="text-center mt-4">
          <p className="font-body text-xl" style={{ color: '#D4AF37' }}>
            📱 Scan QR code or visit the voting link to cast your vote
          </p>
        </div>
      )}

      {/* Results (only shown if admin reveals) */}
      {status.showResults && (
        <div className="mt-8 w-full max-w-3xl">
          <div className="text-center mb-6">
            <h3 className="font-display text-3xl font-bold gold-text">🏆 Results</h3>
          </div>
          <div className="gold-divider mb-6"></div>
          <p className="font-body text-center text-lg" style={{ color: '#A07060' }}>
            Results being revealed by host...
          </p>
        </div>
      )}

      {/* Branding footer */}
      <div className="fixed bottom-6 text-center">
        <div className="gold-divider mb-3" style={{ maxWidth: '400px', margin: '0 auto 12px' }}></div>
        <p className="font-body text-sm" style={{ color: '#5A3540' }}>
          Class of 2026 • Farewell Ceremony
        </p>
      </div>
    </div>
  );
};

export default DisplayPage;
