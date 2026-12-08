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
        {/* Fresh Green & Emerald Growth Brand Gradient */}
        <linearGradient id="agriHarvestGrad" x1="6" y1="42" x2="38" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#246B43" />
          <stop offset="50%" stopColor="#38A169" />
          <stop offset="100%" stopColor="#B7E4C7" />
        </linearGradient>

        {/* Sunlit Gold AI Intelligence Accent */}
        <linearGradient id="harvestAmberGrad" x1="18" y1="6" x2="42" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        {/* Soft Ambient Warm Glow */}
        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#38A169" floodOpacity="0.30" />
        </filter>
      </defs>

      {/* Background Badge Container */}
      <rect 
        x="2" 
        y="2" 
        width="44" 
        height="44" 
        rx="12" 
        fill={inverted ? '#1E5C3A' : '#246B43'} 
        stroke={inverted ? 'rgba(167, 243, 208, 0.20)' : 'rgba(36, 107, 67, 0.20)'} 
        strokeWidth="1.2"
      />

      {/* Central Sprout Stem */}
      <path 
        d="M24 40 V22" 
        stroke={inverted ? '#B7E4C7' : '#38A169'} 
        strokeWidth="2.5" 
        strokeLinecap="round" 
      />

      {/* Left Leaf Blade - Earth & Harvest */}
      <path 
        d="M24 28 C16 28 11 22 13 14 C18 14 24 19 24 28 Z" 
        fill="url(#agriHarvestGrad)" 
        stroke={inverted ? '#B7E4C7' : '#246B43'} 
        strokeWidth="1.2"
      />

      {/* Right Leaf Blade - Neural AI & Intelligence */}
      <path 
        d="M24 22 C32 20 37 13 35 7 C29 8 24 14 24 22 Z" 
        fill="url(#harvestAmberGrad)" 
        stroke="#FEF3C7" 
        strokeWidth="1.2"
        filter="url(#softGlow)"
      />

      {/* Neural AI Nodes & Circuit Connections */}
      <circle cx="33" cy="9" r="2.2" fill="#ffffff" />
      <circle cx="37" cy="19" r="1.8" fill="#FEF3C7" />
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
        stroke={inverted ? '#B7E4C7' : '#246B43'} 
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
            color: inverted ? '#F2FAF4' : '#246B43',
            lineHeight: 1
          }}>
            Rakshak AI
          </div>
          <div style={{ 
            fontSize: '0.62rem', 
            fontWeight: 700, 
            letterSpacing: '0.12em', 
            color: '#F59E0B',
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
          color: inverted ? '#F2FAF4' : '#246B43',
          lineHeight: 1.05,
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif"
        }}>
          agriwise
        </div>
        <div style={{ 
          fontSize: '0.62rem', 
          fontWeight: 700, 
          letterSpacing: '0.18em', 
          color: inverted ? '#B7E4C7' : '#38A169', 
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
