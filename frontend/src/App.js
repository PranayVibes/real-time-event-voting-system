import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import VotingPage from './pages/VotingPage';
import AdminPage from './pages/AdminPage';
import DisplayPage from './pages/DisplayPage';
import './index.css';

function Home() {
  return (
    <div className="spotlight-bg min-h-screen flex flex-col items-center justify-center p-6">
      <div className="text-center mb-10">
        <div className="text-4xl mb-4">♛</div>
        <h1 className="font-display text-5xl sm:text-6xl font-black gold-text mb-2">Mr & Mrs</h1>
        <h2 className="font-display text-4xl sm:text-5xl font-bold" style={{ color: '#F5E6D3' }}>
          Farewell <span className="gold-text">2026</span>
        </h2>
        <div className="gold-divider mt-4 max-w-xs mx-auto"></div>
        <p className="font-body text-sm mt-4" style={{ color: '#A07060' }}>Choose your portal below</p>
      </div>

      <div className="grid grid-cols-1 gap-4 w-full max-w-xs">
        <Link to="/vote"
          className="btn-gold py-4 px-8 rounded-2xl font-body font-bold text-base text-center block">
          🗳️ Vote Now
        </Link>
        <Link to="/admin"
          className="py-4 px-8 rounded-2xl font-body font-semibold text-sm text-center block transition-all hover:-translate-y-0.5"
          style={{ background: 'rgba(139,0,0,0.2)', border: '1px solid rgba(139,0,0,0.4)', color: '#F5E6D3' }}>
          🔐 Admin Panel
        </Link>
      </div>

      <p className="font-body text-xs mt-10" style={{ color: '#5A3540' }}>
        Class of 2026 • Farewell Ceremony
      </p>
    </div>
  );
}

function App() {
  return (
    <SocketProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vote" element={<VotingPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/display" element={<DisplayPage />} />
        </Routes>
      </BrowserRouter>
    </SocketProvider>
  );
}

export default App;
