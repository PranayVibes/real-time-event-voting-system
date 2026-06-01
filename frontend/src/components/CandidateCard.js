import React from 'react';

const CandidateCard = ({ candidate, selected, onSelect, disabled, voted }) => {
  const handleClick = () => {
    if (!disabled && !voted) {
      onSelect(candidate);
    }
  };

  return (
    <div
      className={`candidate-card gold-card rounded-xl p-4 sm:p-5 flex items-center gap-4 stagger-item
        ${selected ? 'selected' : ''}
        ${disabled || voted ? 'disabled' : ''}
      `}
      onClick={handleClick}
    >
      {/* Number badge */}
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-display font-bold text-lg"
        style={{
          background: selected
            ? 'linear-gradient(135deg, #D4AF37, #F0D060)'
            : 'rgba(212,175,55,0.1)',
          color: selected ? '#1A0008' : '#D4AF37',
          border: `2px solid ${selected ? '#D4AF37' : 'rgba(212,175,55,0.3)'}`,
          transition: 'all 0.3s ease',
        }}
      >
        {candidate.performanceNumber || '#'}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-lg truncate" style={{ color: '#F5E6D3' }}>
          {candidate.name}
        </p>
        {candidate.performanceNumber && (
          <p className="font-body text-xs" style={{ color: '#A07060' }}>
            Performance No. {candidate.performanceNumber}
          </p>
        )}
      </div>

      {/* Selection indicator */}
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
        style={{
          background: selected ? '#D4AF37' : 'transparent',
          border: `2px solid ${selected ? '#D4AF37' : 'rgba(212,175,55,0.3)'}`,
          transition: 'all 0.3s ease',
        }}
      >
        {selected && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6L5 9L10 3" stroke="#1A0008" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>
    </div>
  );
};

export default CandidateCard;
