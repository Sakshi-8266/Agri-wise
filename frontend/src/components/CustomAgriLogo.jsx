import React from 'react';

/**
 * Custom Agri-Wise Brand & AI Logo
 * Replaces generic cyclic arrows and stars AI icons with a bespoke,
 * high-contrast agricultural intelligence emblem: an organic leaf fused with
 * neural data contours and harvest gold accent nodes.
 */
export default function CustomAgriLogo({ 
  size = 36, 
  variant = 'full', // 'full' | 'icon' | 'ai'
  inverted = false,
  className = ''
}) {
  const iconSvg = (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 48 48" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', flexShrink: 0 }}
      className={className}
    >
      <defs>
        {/* Fresh Light Leaf Growth Brand Gradient */}
        <linearGradient id="agriHarvestGrad" x1="6" y1="42" x2="38" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#72BE84" />
          <stop offset="55%" stopColor="#9EDBB0" />
          <stop offset="100%" stopColor="#D7F0DC" />
        </linearGradient>

        {/* Sunlit Gold AI Intelligence Accent */}
        <linearGradient id="harvestAmberGrad" x1="18" y1="6" x2="42" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2DC9B" />
          <stop offset="100%" stopColor="#C68314" />
        </linearGradient>

        {/* Soft Ambient Warm Glow */}
        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#72BE84" floodOpacity="0.24" />
        </filter>
      </defs>

      {/* Background Badge Container */}
      <rect 
        x="2" 
        y="2" 
        width="44" 
        height="44" 
        rx="12" 
        fill={inverted ? '#DDF0E0' : '#CBEAD1'} 
        stroke={inverted ? '#9EDBB0' : '#8FD19E'} 
        strokeWidth="1.4"
      />

      {/* Central Sprout Stem */}
      <path 
        d="M24 40 V22" 
        stroke="#4F9360" 
        strokeWidth="2.5" 
        strokeLinecap="round" 
      />

      {/* Left Leaf Blade - Earth & Harvest */}
      <path 
        d="M24 28 C16 28 11 22 13 14 C18 14 24 19 24 28 Z" 
        fill="url(#agriHarvestGrad)" 
        stroke="#4F9360" 
        strokeWidth="1.2"
      />

      {/* Right Leaf Blade - Neural AI & Intelligence */}
      <path 
        d="M24 22 C32 20 37 13 35 7 C29 8 24 14 24 22 Z" 
        fill="url(#harvestAmberGrad)" 
        stroke="#FDF5DF" 
        strokeWidth="1.2"
        filter="url(#softGlow)"
      />

      {/* Neural AI Nodes & Circuit Connections */}
      <circle cx="33" cy="9" r="2.2" fill="#ffffff" />
      <circle cx="37" cy="19" r="1.8" fill="#FDF5DF" />
      <path 
        d="M33 9 L37 19 L26 23" 
        stroke="#ffffff" 
        strokeWidth="1" 
        strokeDasharray="2 2" 
        opacity="0.85" 
      />

      {/* Base Earth Soil Anchor Arc */}
      <path 
        d="M15 40 Q24 42 33 40" 
        stroke="#7C4A27" 
        strokeWidth="2" 
        strokeLinecap="round" 
      />
    </svg>
  );

  if (variant === 'icon') {
    return iconSvg;
  }

  if (variant === 'ai') {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
        {iconSvg}
        <div>
          <div style={{ 
            fontSize: '0.86rem', 
            fontWeight: 800, 
            letterSpacing: '-0.01em', 
            color: inverted ? '#FAF7EE' : '#1D221B',
            lineHeight: 1
          }}>
            Rakshak AI
          </div>
          <div style={{ 
            fontSize: '0.62rem', 
            fontWeight: 700, 
            letterSpacing: '0.12em', 
            color: '#C68314',
            textTransform: 'uppercase',
            lineHeight: 1,
            marginTop: '3px'
          }}>
            Agronomic Copilot
          </div>
        </div>
      </div>
    );
  }

  // Full Brand Logo
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '11px', textDecoration: 'none' }}>
      {iconSvg}
      <div>
        <div style={{ 
          fontSize: '1.28rem', 
          fontWeight: 800, 
          letterSpacing: '-0.03em', 
          color: inverted ? '#FAF7EE' : '#1D221B',
          lineHeight: 1.05,
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif"
        }}>
          agriwise
        </div>
        <div style={{ 
          fontSize: '0.62rem', 
          fontWeight: 700, 
          letterSpacing: '0.18em', 
          color: inverted ? '#CBEAD1' : '#589D68', 
          textTransform: 'uppercase',
          lineHeight: 1,
          marginTop: '3px'
        }}>
          FIELD DESK
        </div>
      </div>
    </div>
  );
}
