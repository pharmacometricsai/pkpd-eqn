import React from 'react';

export const HalfLifeCurve: React.FC = () => (
  <svg viewBox="0 0 400 200" className="w-full h-auto" aria-labelledby="half-life-title half-life-desc">
    <title id="half-life-title">Half-Life Graph</title>
    <desc id="half-life-desc">A graph demonstrating the concept of half-life, where drug concentration decreases by 50% over consistent time intervals.</desc>
    
    {/* Axes */}
    <line x1="40" y1="20" x2="40" y2="180" stroke="currentColor" strokeWidth="1" />
    <line x1="40" y1="180" x2="380" y2="180" stroke="currentColor" strokeWidth="1" />
    
    {/* Y-axis labels */}
    <text x="35" y="35" textAnchor="end" fontSize="10" fill="currentColor">100%</text>
    <text x="35" y="80" textAnchor="end" fontSize="10" fill="currentColor">50%</text>
    <text x="35" y="125" textAnchor="end" fontSize="10" fill="currentColor">25%</text>
    <text x="20" y="100" textAnchor="middle" fontSize="10" fill="currentColor" transform="rotate(-90 20,100)">Concentration</text>

    {/* X-axis labels */}
    <text x="210" y="195" textAnchor="middle" fontSize="10" fill="currentColor">Time</text>
    <text x="130" y="190" textAnchor="middle" fontSize="10" fill="currentColor">t½</text>
    <text x="220" y="190" textAnchor="middle" fontSize="10" fill="currentColor">t½</text>
    
    {/* Curve */}
    <path d="M 50 30 C 100 40, 200 100, 360 170" stroke="#38bdf8" strokeWidth="2" fill="none"/>
    
    {/* Points on curve */}
    <circle cx="50" cy="30" r="3" fill="#38bdf8" />
    <circle cx="130" cy="80" r="3" fill="#38bdf8" />
    <circle cx="220" cy="125" r="3" fill="#38bdf8" />
    
    {/* Dotted lines */}
    <line x1="130" y1="80" x2="130" y2="180" stroke="currentColor" strokeWidth="1" strokeDasharray="4" />
    <line x1="40" y1="80" x2="130" y2="80" stroke="currentColor" strokeWidth="1" strokeDasharray="4" />
    <line x1="220" y1="125" x2="220" y2="180" stroke="currentColor" strokeWidth="1" strokeDasharray="4" />
    <line x1="40" y1="125" x2="220" y2="125" stroke="currentColor" strokeWidth="1" strokeDasharray="4" />
    
    {/* Half-life arrows */}
    <path d="M 50 180 L 130 180 M 125 177 L 130 180 L 125 183" stroke="currentColor" strokeWidth="1" fill="none"/>
    <path d="M 130 180 L 220 180 M 215 177 L 220 180 L 215 183" stroke="currentColor" strokeWidth="1" fill="none"/>
  </svg>
);