import React from 'react';

const ResultsChart = ({ candidates, title, icon }) => {
  if (!candidates || candidates.length === 0) return null;

  const maxVotes = Math.max(...candidates.map(c => c.votes), 1);
  const total = candidates.reduce((sum, c) => sum + c.votes, 0);

  return (
    <div className="gold-card rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">{icon}</span>
        <h3 className="font-display text-lg font-bold gold-text">{title}</h3>
        <span className="ml-auto font-body text-xs px-2 py-1 rounded-full"
          style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.3)' }}>
          {total} votes
        </span>
      </div>
      <div className="gold-divider mb-4"></div>

      <div className="space-y-3">
        {candidates
          .sort((a, b) => b.votes - a.votes)
          .map((c, i) => {
            const pct = total > 0 ? Math.round((c.votes / total) * 100) : 0;
            const barWidth = maxVotes > 0 ? (c.votes / maxVotes) * 100 : 0;
            const isLeading = i === 0 && c.votes > 0;

            return (
              <div key={c._id} className="relative">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {isLeading && <span className="text-sm">🏆</span>}
                    <span className="font-body text-sm font-medium" style={{ color: '#F5E6D3' }}>
                      {c.performanceNumber ? `#${c.performanceNumber} - ` : ''}{c.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-body text-xs" style={{ color: '#A07060' }}>{pct}%</span>
                    <span className="font-display font-bold text-sm" style={{ color: '#D4AF37' }}>{c.votes}</span>
                  </div>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(212,175,55,0.1)' }}>
                  <div
                    className="h-full rounded-full bar-fill"
                    style={{
                      width: `${barWidth}%`,
                      background: isLeading
                        ? 'linear-gradient(90deg, #D4AF37, #F0D060)'
                        : 'linear-gradient(90deg, #8B0000, #C41E3A)',
                    }}
                  />
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default ResultsChart;
