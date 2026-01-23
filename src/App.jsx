import { useState, useEffect } from 'react';

const locations = [
  { name: 'Cabin John', region: 'MD', timezone: 'America/New_York', flag: '🇺🇸' },
  { name: 'Redmond', region: 'WA', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
  { name: 'Beijing', region: 'CN', timezone: 'Asia/Shanghai', flag: '🇨🇳' },
  { name: 'London', region: 'UK', timezone: 'Europe/London', flag: '🇬🇧' },
];

function ClockFace({ time, isDaytime }) {
  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const secondDeg = seconds * 6;

  const colors = isDaytime 
    ? { face: '#f8f8f8', border: '#e0e0e0', marker: '#333', hour: '#222', minute: '#444', accent: '#e63946' }
    : { face: '#1a1a24', border: '#2a2a36', marker: '#666', hour: '#d4af37', minute: '#aaa', accent: '#e63946' };

  return (
    <div className="relative w-14 h-14 rounded-full flex-shrink-0" style={{
      background: colors.face,
      border: `2px solid ${colors.border}`
    }}>
      {/* Hour markers */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            width: i % 3 === 0 ? '2px' : '1px',
            height: i % 3 === 0 ? '4px' : '2px',
            background: colors.marker,
            left: '50%',
            top: '3px',
            transformOrigin: '50% 24px',
            transform: `translateX(-50%) rotate(${i * 30}deg)`,
            opacity: i % 3 === 0 ? 1 : 0.4
          }}
        />
      ))}
      
      {/* Hour hand */}
      <div
        className="absolute rounded-full origin-bottom"
        style={{
          width: '2px',
          height: '14px',
          bottom: '50%',
          left: 'calc(50% - 1px)',
          background: colors.hour,
          transform: `rotate(${hourDeg}deg)`,
        }}
      />
      {/* Minute hand */}
      <div
        className="absolute rounded-full origin-bottom"
        style={{
          width: '1.5px',
          height: '18px',
          bottom: '50%',
          left: 'calc(50% - 0.75px)',
          background: colors.minute,
          transform: `rotate(${minuteDeg}deg)`,
        }}
      />
      {/* Second hand */}
      <div
        className="absolute origin-bottom"
        style={{
          width: '1px',
          height: '20px',
          bottom: '50%',
          left: 'calc(50% - 0.5px)',
          background: colors.accent,
          transform: `rotate(${secondDeg}deg)`,
        }}
      />
      {/* Center dot */}
      <div className="absolute w-1.5 h-1.5 rounded-full left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" 
        style={{ background: colors.accent }} 
      />
    </div>
  );
}

function TimeCard({ location }) {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const localTime = new Date(time.toLocaleString('en-US', { timeZone: location.timezone }));
  
  const formattedTime = time.toLocaleTimeString('en-US', {
    timeZone: location.timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
  
  const formattedDate = time.toLocaleDateString('en-US', {
    timeZone: location.timezone,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const hours = localTime.getHours();
  const isDaytime = hours >= 6 && hours < 18;

  return (
    <div 
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-700"
      style={{
        background: isDaytime ? '#ffffff' : '#16161f',
        border: isDaytime ? '1px solid #e8e8e8' : '1px solid #252530',
      }}
    >
      <ClockFace time={localTime} isDaytime={isDaytime} />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">{location.flag}</span>
          <h2 className="text-sm font-medium" style={{
            color: isDaytime ? '#222' : '#eee',
          }}>
            {location.name}
          </h2>
          <span className="text-xs" style={{ color: isDaytime ? '#999' : '#555' }}>
            {location.region}
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 mt-0.5">
          <span 
            className="inline-block w-1.5 h-1.5 rounded-full"
            style={{ background: isDaytime ? '#fbbf24' : '#818cf8' }}
          />
          <span className="text-xs" style={{ color: isDaytime ? '#999' : '#555' }}>
            {formattedDate}
          </span>
        </div>
      </div>
      
      <div className="font-mono text-2xl tabular-nums" style={{
        fontFamily: "'SF Mono', 'JetBrains Mono', Menlo, monospace",
        color: isDaytime ? '#222' : '#d4af37',
        letterSpacing: '-0.01em'
      }}>
        {formattedTime}
      </div>
    </div>
  );
}

export default function WorldClock() {
  const sortedLocations = [...locations].sort((a, b) => {
    const now = new Date();
    const offsetA = new Date(now.toLocaleString('en-US', { timeZone: a.timezone })).getTime() - now.getTime();
    const offsetB = new Date(now.toLocaleString('en-US', { timeZone: b.timezone })).getTime() - now.getTime();
    return offsetB - offsetA; // Highest offset (furthest ahead) first
  });

  return (
    <div className="min-h-screen p-5" style={{
      background: '#f0f0f0',
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400&display=swap');
      `}</style>
      
      <div className="max-w-sm mx-auto">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-base font-semibold" style={{ color: '#333' }}>
            World Clock
          </h1>
          <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
            background: '#e0e0e0',
            color: '#666'
          }}>
            Live
          </span>
        </div>
        
        <div className="flex flex-col gap-1.5">
          {sortedLocations.map((location) => (
            <TimeCard key={location.timezone} location={location} />
          ))}
        </div>
      </div>
    </div>
  );
}
