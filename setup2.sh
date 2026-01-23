#!/bin/bash

# World Clock - Simple GitHub Pages Setup
# Run this in your repo checkout

set -e

echo "🕐 Setting up World Clock (static HTML)..."

# Remove old build files if they exist
rm -rf node_modules package.json package-lock.json vite.config.js tailwind.config.js postcss.config.js src dist .github

# Create index.html
cat > index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>World Clock</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      min-height: 100vh;
      padding: 20px;
      background: #f0f0f0;
      font-family: system-ui, -apple-system, sans-serif;
    }

    .container {
      max-width: 384px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .header h1 {
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .badge {
      font-size: 12px;
      padding: 2px 6px;
      border-radius: 4px;
      background: #e0e0e0;
      color: #666;
    }

    .clock-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .time-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      transition: background 0.7s, border 0.7s;
    }

    .time-card.day {
      background: #ffffff;
      border: 1px solid #e8e8e8;
    }

    .time-card.night {
      background: #16161f;
      border: 1px solid #252530;
    }

    .clock-face {
      position: relative;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .day .clock-face {
      background: #f8f8f8;
      border: 2px solid #e0e0e0;
    }

    .night .clock-face {
      background: #1a1a24;
      border: 2px solid #2a2a36;
    }

    .marker {
      position: absolute;
      left: 50%;
      top: 3px;
      transform-origin: 50% 24px;
    }

    .day .marker { background: #333; }
    .night .marker { background: #666; }

    .hand {
      position: absolute;
      bottom: 50%;
      border-radius: 2px;
      transform-origin: bottom center;
    }

    .hour-hand {
      width: 2px;
      height: 14px;
      left: calc(50% - 1px);
    }

    .minute-hand {
      width: 1.5px;
      height: 18px;
      left: calc(50% - 0.75px);
    }

    .second-hand {
      width: 1px;
      height: 20px;
      left: calc(50% - 0.5px);
      background: #e63946;
    }

    .day .hour-hand { background: #222; }
    .day .minute-hand { background: #444; }
    .night .hour-hand { background: #d4af37; }
    .night .minute-hand { background: #aaa; }

    .center-dot {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      background: #e63946;
    }

    .info {
      flex: 1;
      min-width: 0;
    }

    .location-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .flag {
      font-size: 14px;
    }

    .city {
      font-size: 14px;
      font-weight: 500;
    }

    .day .city { color: #222; }
    .night .city { color: #eee; }

    .region {
      font-size: 12px;
    }

    .day .region { color: #999; }
    .night .region { color: #555; }

    .date-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 2px;
    }

    .indicator {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .day .indicator { background: #fbbf24; }
    .night .indicator { background: #818cf8; }

    .date {
      font-size: 12px;
    }

    .day .date { color: #999; }
    .night .date { color: #555; }

    .time {
      font-family: 'JetBrains Mono', 'SF Mono', Menlo, monospace;
      font-size: 24px;
      letter-spacing: -0.01em;
      font-variant-numeric: tabular-nums;
    }

    .day .time { color: #222; }
    .night .time { color: #d4af37; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>World Clock</h1>
      <span class="badge">Live</span>
    </div>
    <div class="clock-list" id="clockList"></div>
  </div>

  <script>
    const locations = [
      { name: 'Cabin John', region: 'MD', timezone: 'America/New_York', flag: '🇺🇸' },
      { name: 'Redmond', region: 'WA', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
      { name: 'Beijing', region: 'CN', timezone: 'Asia/Shanghai', flag: '🇨🇳' },
      { name: 'London', region: 'UK', timezone: 'Europe/London', flag: '🇬🇧' },
    ];

    // Sort by UTC offset (furthest ahead first)
    const sortedLocations = [...locations].sort((a, b) => {
      const now = new Date();
      const offsetA = new Date(now.toLocaleString('en-US', { timeZone: a.timezone })).getTime() - now.getTime();
      const offsetB = new Date(now.toLocaleString('en-US', { timeZone: b.timezone })).getTime() - now.getTime();
      return offsetB - offsetA;
    });

    function createClockCard(location) {
      const card = document.createElement('div');
      card.className = 'time-card';
      card.dataset.timezone = location.timezone;

      let markersHTML = '';
      for (let i = 0; i < 12; i++) {
        const width = i % 3 === 0 ? 2 : 1;
        const height = i % 3 === 0 ? 4 : 2;
        const opacity = i % 3 === 0 ? 1 : 0.4;
        markersHTML += `<div class="marker" style="width:${width}px;height:${height}px;opacity:${opacity};transform:translateX(-50%) rotate(${i * 30}deg)"></div>`;
      }

      card.innerHTML = `
        <div class="clock-face">
          ${markersHTML}
          <div class="hand hour-hand"></div>
          <div class="hand minute-hand"></div>
          <div class="hand second-hand"></div>
          <div class="center-dot"></div>
        </div>
        <div class="info">
          <div class="location-row">
            <span class="flag">${location.flag}</span>
            <span class="city">${location.name}</span>
            <span class="region">${location.region}</span>
          </div>
          <div class="date-row">
            <span class="indicator"></span>
            <span class="date"></span>
          </div>
        </div>
        <div class="time"></div>
      `;

      return card;
    }

    function updateClock(card, timezone) {
      const now = new Date();
      const localTime = new Date(now.toLocaleString('en-US', { timeZone: timezone }));

      const hours = localTime.getHours();
      const minutes = localTime.getMinutes();
      const seconds = localTime.getSeconds();

      const isDaytime = hours >= 6 && hours < 18;
      card.className = `time-card ${isDaytime ? 'day' : 'night'}`;

      const hourDeg = (hours % 12) * 30 + minutes * 0.5;
      const minuteDeg = minutes * 6 + seconds * 0.1;
      const secondDeg = seconds * 6;

      card.querySelector('.hour-hand').style.transform = `rotate(${hourDeg}deg)`;
      card.querySelector('.minute-hand').style.transform = `rotate(${minuteDeg}deg)`;
      card.querySelector('.second-hand').style.transform = `rotate(${secondDeg}deg)`;

      const formattedTime = now.toLocaleTimeString('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      card.querySelector('.time').textContent = formattedTime;

      const formattedDate = now.toLocaleDateString('en-US', {
        timeZone: timezone,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
      card.querySelector('.date').textContent = formattedDate;
    }

    const clockList = document.getElementById('clockList');
    const cards = [];

    sortedLocations.forEach(location => {
      const card = createClockCard(location);
      clockList.appendChild(card);
      cards.push({ card, timezone: location.timezone });
    });

    function tick() {
      cards.forEach(({ card, timezone }) => updateClock(card, timezone));
    }

    tick();
    setInterval(tick, 1000);
  </script>
</body>
</html>
EOF

# Create .gitignore
cat > .gitignore << 'EOF'
.DS_Store
EOF

echo ""
echo "✅ Done! No build step needed."
echo ""
echo "To deploy:"
echo "  1. GitHub → Settings → Pages → Source: 'Deploy from a branch' → main / root"
echo "  2. Push:"
echo "     git add ."
echo "     git commit -m 'Simple world clock'"
echo "     git push"
echo ""
echo "Live at: https://YOUR_USERNAME.github.io/world-clock/"