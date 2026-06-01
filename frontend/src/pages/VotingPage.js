import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import CandidateCard from '../components/CandidateCard';
import CountdownTimer from '../components/CountdownTimer';
import { votingAPI } from '../services/api';
import { getDeviceId, getVotedCategories, markVoted } from '../utils/deviceId';
import { useSocket } from '../context/SocketContext';

const VotingPage = () => {
  const { socket } = useSocket();
  const deviceId = getDeviceId();

  const [status, setStatus] = useState({
    isActive: false,
    endTime: null,
    sessionId: null,
    category: 'both',
    candidates: [],
    showResults: false,
  });

  const [selectedMr, setSelectedMr] = useState(null);
  const [selectedMrs, setSelectedMrs] = useState(null);
  const [votedCategories, setVotedCategories] = useState(getVotedCategories());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState({ mr: false, mrs: false });
  const [message, setMessage] = useState(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await votingAPI.getStatus();
      setStatus(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Status fetch failed', err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const poll = setInterval(fetchStatus, 5000);
    return () => clearInterval(poll);
  }, [fetchStatus]);

  useEffect(() => {
    if (!socket) return;

    socket.on('votingStarted', (data) => {
      setStatus(prev => ({
        ...prev,
        isActive: true,
        endTime: data.endTime,
        sessionId: data.sessionId,
        category: data.category,
      }));
      setMessage(null);
    });

    socket.on('votingStopped', () => {
      setStatus(prev => ({ ...prev, isActive: false }));
    });

    socket.on('votesReset', () => {
      setVotedCategories([]);
      localStorage.removeItem('votedCategories');
      setSelectedMr(null);
      setSelectedMrs(null);
    });

    return () => {
      socket.off('votingStarted');
      socket.off('votingStopped');
      socket.off('votesReset');
    };
  }, [socket]);

  const handleVote = async (category) => {
    const selected = category === 'mr' ? selectedMr : selectedMrs;
    if (!selected) return;

    setSubmitting(prev => ({ ...prev, [category]: true }));
    try {
      await votingAPI.castVote({
        deviceId,
        candidateId: selected._id,
        category,
      });
      markVoted(category);
      const updated = [...votedCategories, category];
      setVotedCategories(updated);
      setMessage({ type: 'success', category, text: `Vote submitted for ${selected.name}! ✨` });
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong. Try again.';
      if (msg.includes('already voted')) {
        markVoted(category);
        setVotedCategories(prev => [...prev, category]);
      }
      setMessage({ type: 'error', text: msg });
    } finally {
      setSubmitting(prev => ({ ...prev, [category]: false }));
    }
  };

  const mrCandidates = status.candidates.filter(c => c.category === 'mr');
  const mrsCandidates = status.candidates.filter(c => c.category === 'mrs');

  const votedMr = votedCategories.includes('mr');
  const votedMrs = votedCategories.includes('mrs');

  if (loading) {
    return (
      <div className="spotlight-bg min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-2 border-t-transparent mx-auto mb-4 animate-spin"
            style={{ borderColor: '#D4AF37', borderTopColor: 'transparent' }}></div>
          <p className="font-body" style={{ color: '#A07060' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="spotlight-bg min-h-screen">
      <div className="max-w-lg mx-auto px-4 pb-12">
        <Header subtitle="Cast your vote for the stars of the evening" />

        {/* Status Banner */}
        <div className={`rounded-xl p-4 mb-6 text-center flex items-center justify-center gap-3
          ${status.isActive
            ? 'bg-green-900/30 border border-green-500/40'
            : 'bg-gray-900/40 border border-gray-600/30'
          }`}>
          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${status.isActive ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
          <span className="font-body font-medium text-sm" style={{ color: status.isActive ? '#86efac' : '#A07060' }}>
            {status.isActive ? 'Voting is LIVE — Cast your vote now!' : 'Voting is currently closed'}
          </span>
        </div>

        {/* Message toast */}
        {message && (
          <div className={`rounded-xl p-4 mb-6 text-center ${
            message.type === 'success'
              ? 'bg-green-900/30 border border-green-500/40'
              : 'bg-red-900/30 border border-red-500/40'
          }`}>
            <p className="font-body font-medium text-sm" style={{ color: message.type === 'success' ? '#86efac' : '#fca5a5' }}>
              {message.text}
            </p>
          </div>
        )}

        {/* Timer */}
        {status.isActive && status.endTime && (
          <div className="flex justify-center mb-6">
            <CountdownTimer endTime={status.endTime} onExpire={() => setStatus(prev => ({ ...prev, isActive: false }))} />
          </div>
        )}

        {/* Not active state */}
        {!status.isActive && (
          <div className="gold-card rounded-2xl p-8 text-center mb-6">
            <div className="text-5xl mb-4">🎭</div>
            <h2 className="font-display text-2xl font-bold mb-2" style={{ color: '#F5E6D3' }}>
              Voting Not Started
            </h2>
            <p className="font-body text-sm" style={{ color: '#A07060' }}>
              Please wait for the event host to begin voting.
            </p>
          </div>
        )}

        {/* Voting sections */}
        {status.isActive && (
          <>
            {/* MR FAREWELL */}
            {(status.category === 'mr' || status.category === 'both') && mrCandidates.length > 0 && (
              <div className="gold-card rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">👑</div>
                  <div>
                    <h2 className="font-display text-xl font-bold gold-text">Mr. Farewell</h2>
                    {votedMr && <p className="font-body text-xs text-green-400">✓ Voted</p>}
                  </div>
                </div>
                <div className="gold-divider mb-4"></div>
                <div className="space-y-3">
                  {mrCandidates.map(c => (
                    <CandidateCard
                      key={c._id}
                      candidate={c}
                      selected={selectedMr?._id === c._id}
                      onSelect={setSelectedMr}
                      disabled={!status.isActive || votedMr}
                      voted={votedMr}
                    />
                  ))}
                </div>
                {!votedMr && (
                  <button
                    className="btn-gold w-full mt-4 py-3 rounded-xl font-body font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    disabled={!selectedMr || submitting.mr}
                    onClick={() => handleVote('mr')}
                  >
                    {submitting.mr ? 'Submitting...' : selectedMr ? `Vote for ${selectedMr.name}` : 'Select a candidate'}
                  </button>
                )}
                {votedMr && (
                  <div className="mt-4 py-3 rounded-xl text-center font-body text-sm font-medium border border-green-500/40 bg-green-900/20" style={{ color: '#86efac' }}>
                    ✓ Your vote has been recorded
                  </div>
                )}
              </div>
            )}

            {/* MRS FAREWELL */}
            {(status.category === 'mrs' || status.category === 'both') && mrsCandidates.length > 0 && (
              <div className="gold-card rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">👸</div>
                  <div>
                    <h2 className="font-display text-xl font-bold" style={{ color: '#F5E6D3' }}>
                      <span className="gold-text">Mrs.</span> Farewell
                    </h2>
                    {votedMrs && <p className="font-body text-xs text-green-400">✓ Voted</p>}
                  </div>
                </div>
                <div className="gold-divider mb-4"></div>
                <div className="space-y-3">
                  {mrsCandidates.map(c => (
                    <CandidateCard
                      key={c._id}
                      candidate={c}
                      selected={selectedMrs?._id === c._id}
                      onSelect={setSelectedMrs}
                      disabled={!status.isActive || votedMrs}
                      voted={votedMrs}
                    />
                  ))}
                </div>
                {!votedMrs && (
                  <button
                    className="btn-gold w-full mt-4 py-3 rounded-xl font-body font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    disabled={!selectedMrs || submitting.mrs}
                    onClick={() => handleVote('mrs')}
                  >
                    {submitting.mrs ? 'Submitting...' : selectedMrs ? `Vote for ${selectedMrs.name}` : 'Select a candidate'}
                  </button>
                )}
                {votedMrs && (
                  <div className="mt-4 py-3 rounded-xl text-center font-body text-sm font-medium border border-green-500/40 bg-green-900/20" style={{ color: '#86efac' }}>
                    ✓ Your vote has been recorded
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div className="text-center mt-8">
          <div className="gold-divider mb-4"></div>
          <p className="font-body text-xs" style={{ color: '#5A3540' }}>
            Each device may vote once per category • Votes are final
          </p>
        </div>
      </div>
    </div>
  );
};

export default VotingPage;
