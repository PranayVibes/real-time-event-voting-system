import React from 'react';

const Header = ({ subtitle }) => {
  return (
    <div className="text-center py-8 px-4">
      {/* Decorative top line */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <div className="flex-1 max-w-24 gold-divider"></div>
        <div className="text-gold-400 text-xs tracking-[0.3em] uppercase font-body font-medium">
          Class of 2026
        </div>
        <div className="flex-1 max-w-24 gold-divider"></div>
      </div>

      {/* Crown decoration */}
      <div className="text-2xl mb-2">♛</div>

      {/* Main title */}
      <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold mb-2 leading-tight">
        <span className="gold-text">Mr & Mrs</span>
      </h1>
      <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-1">
        <span style={{ color: '#F5E6D3' }}>Farewell</span>
        <span className="gold-text"> 2026</span>
      </h2>

      {subtitle && (
        <p className="font-body text-sm sm:text-base mt-3" style={{ color: '#A07060' }}>
          {subtitle}
        </p>
      )}

      {/* Bottom decoration */}
      <div className="flex items-center justify-center gap-4 mt-4">
        <div className="flex-1 max-w-32 gold-divider"></div>
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#D4AF37' }}></div>
        <div className="flex-1 max-w-32 gold-divider"></div>
      </div>
    </div>
  );
};

export default Header;
