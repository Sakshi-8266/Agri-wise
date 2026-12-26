import React from 'react';

/**
 * Minimal Agri-Wise Brand & AI Emblem
 * Dual-ring botanical mark (forest emerald & harvest amber arcs) framing a central sprout.
 */
export default function CustomAgriLogo({
  size = 36,
  variant = 'full', // 'full' | 'icon' | 'ai'
  inverted = false,
  className = '',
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
      {/* Subtle circular track */}
      <circle
        cx="24"
        cy="24"
        r="20"
        stroke={inverted ? 'rgba(234, 246, 236, 0.35)' : '#E8F2EA'}
        strokeWidth="3.2"
      />

      {/* Top-right primary forest green arc */}
      <path
        d="M 17.8 5.0 A 20 20 0 0 1 43.3 18.8"
        stroke="#2F6B3E"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Lower-right fresh leaf green arc */}
      <path
        d="M 43.3 18.8 A 20 20 0 0 1 28.2 43.6"
        stroke="#6EC081"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Inner left harvest amber crescent */}
      <path
        d="M 13.8 34.2 A 14.5 14.5 0 0 1 13.8 13.8"
        stroke="#C68314"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Soft sage inner circle */}
      <circle
        cx="24"
        cy="24"
        r="11.2"
        fill="#EAF6EC"
      />

      {/* Centered crisp botanical sprout */}
      <g
        transform="translate(15.6, 15.6) scale(0.7)"
        stroke="#2F6B3E"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 20h10" />
        <path d="M10 20c5.5-2.5.8-6.4 3-10" />
        <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
        <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
      </g>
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
          <div
            style={{
              fontSize: '0.86rem',
              fontWeight: 800,
              letterSpacing: '-0.01em',
              color: inverted ? '#FAF7EE' : '#1D221B',
              lineHeight: 1,
            }}
          >
            Rakshak AI
          </div>
          <div
            style={{
              fontSize: '0.62rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#C68314',
              textTransform: 'uppercase',
              lineHeight: 1,
              marginTop: '3px',
            }}
          >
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
        <div
          style={{
            fontSize: '1.28rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: inverted ? '#FAF7EE' : '#1D221B',
            lineHeight: 1.05,
            fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          }}
        >
          agriwise
        </div>
        <div
          style={{
            fontSize: '0.62rem',
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: inverted ? '#CBEAD1' : '#589D68',
            textTransform: 'uppercase',
            lineHeight: 1,
            marginTop: '3px',
          }}
        >
          FIELD DESK
        </div>
      </div>
    </div>
  );
}
