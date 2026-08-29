import React from 'react';

export const AUCCurve: React.FC = () => (
  <svg viewBox="0 0 400 200" className="w-full h-auto" aria-labelledby="auc-title auc-desc">
    <title id="auc-title">Area Under the Curve Graph</title>
    <desc id="auc-desc">A graph showing drug plasma concentration decreasing over time, with the area under the curve highlighted.</desc>
    
    {/* Axes */}
    <line x1="40" y1="20" x2="40" y2="180" stroke="currentColor" strokeWidth="1" />
    <line x1="40" y1="180" x2="380" y2="180" stroke="currentColor" strokeWidth="1" />

    {/* Y-axis labels */}
    <text x="35" y="25" textAnchor="end" fontSize="10" fill="currentColor">Concentration</text>
    
    {/* X-axis labels */}
    <text x="375" y="195" textAnchor="end" fontSize="10" fill="currentColor">Time</text>
    
    {/* Curve */}
    <path d="M 50 40 Q 150 120, 250 150 T 370 175" stroke="#38bdf8" fill="transparent" strokeWidth="2" />

    {/* AUC Fill */}
    <path d="M 50 40 Q 150 120, 250 150 T 370 175 L 370 180 L 50 180 Z" fill="#38bdf8" fillOpacity="0.2" />
    
    <text x="180" y="140" fontSize="12" fontWeight="bold" className="fill-sky-700 dark:fill-sky-300">AUC</text>
  </svg>
);