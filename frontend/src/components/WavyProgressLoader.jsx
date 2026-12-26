import React from 'react';
import { Sprout } from 'lucide-react';

/**
 * Minimal AgriWise Botanical Loader
 * Shows only the clean dual-ring rotating emblem with centered sprout.
 */
export default function WavyProgressLoader({
  text = 'Loading...',
  compact = false,
  color = '#2F6B3E',
  accentColor = '#C68314',
}) {
  const ringSize = compact ? 30 : 56;
  const innerInset = compact ? 4 : 7;
  const badgeSize = compact ? 16 : 30;
  const iconSize = compact ? 10 : 16;

  const emblem = (
    <div
      style={{
        position: 'relative',
        width: `${ringSize}px`,
        height: `${ringSize}px`,
        margin: compact ? 0 : '0 auto',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {/* Outer Green Ring */}
      <div
        className="agri-spinner-outer"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: `${compact ? '2.2px' : '3px'} solid #E8F2EA`,
          borderTopColor: color,
          borderRightColor: '#6EC081',
          boxSizing: 'border-box',
        }}
      />

      {/* Inner Amber Accent Arc */}
      <div
        className="agri-spinner-inner"
        style={{
          position: 'absolute',
          inset: `${innerInset}px`,
          borderRadius: '50%',
          border: `${compact ? '1.6px' : '2px'} solid transparent`,
          borderBottomColor: accentColor,
          opacity: 0.78,
          boxSizing: 'border-box',
        }}
      />

      {/* Center Sprout Badge */}
      <div
        style={{
          width: `${badgeSize}px`,
          height: `${badgeSize}px`,
          borderRadius: '50%',
          background: '#EAF6EC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color,
        }}
      >
        <Sprout size={iconSize} strokeWidth={2.2} />
      </div>
    </div>
  );

  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={text}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          padding: '4px 0',
        }}
      >
        {emblem}
        {text && (
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#254D31' }}>
            {text}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={text}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      {emblem}
    </div>
  );
}
