import React, { useEffect, useState } from 'react';

const CountdownTimer = ({ endTime, onExpire }) => {
  const [seconds, setSeconds] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!endTime) return;

    const end = new Date(endTime).getTime();
    const now = Date.now();
    const diff = Math.max(0, Math.floor((end - now) / 1000));
    setSeconds(diff);
    setTotal(diff > 0 ? diff : 60); // fallback total

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        onExpire && onExpire();
      }
    }, 500);

    return () => clearInterval(interval);
  }, [endTime, onExpire]);

  const progress = total > 0 ? (seconds / total) : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress);

  const getColor = () => {
    if (seconds > 30) return '#D4AF37';
    if (seconds > 10) return '#F97316';
    return '#EF4444';
  };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke="rgba(212,175,55,0.15)"
            strokeWidth="6"
          />
          {/* Progress circle */}
          <circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke={getColor()}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.5s ease' }}
          />
        </svg>
        {/* Time display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-bold text-2xl" style={{ color: getColor() }}>
            {mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : secs}
          </span>
          <span className="font-body text-xs" style={{ color: '#A07060' }}>
            {mins > 0 ? 'min' : 'sec'}
          </span>
        </div>
      </div>
      <p className="font-body text-xs mt-2" style={{ color: '#A07060' }}>Time Remaining</p>
    </div>
  );
};

export default CountdownTimer;
