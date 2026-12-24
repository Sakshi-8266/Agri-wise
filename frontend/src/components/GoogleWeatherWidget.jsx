import React, { useMemo, useState, useRef, useEffect } from 'react';
import { RefreshCw, Droplets, Wind, CloudRain, Waves, ChevronDown } from 'lucide-react';

/**
 * Custom crisp SVG weather icons styled after Google Weather's 3D flat-gloss glyphs.
 */
export function GoogleWeatherGlyph({ icon = 'partly-cloudy-day', size = 34, animate = false }) {
  const uid = React.useId().replace(/:/g, '');
  const animClass = animate ? 'gw-anim' : '';
  const wrapStyle = animate
    ? {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: icon === 'clear-day'
          ? 'gwIconSpin 38s linear infinite'
          : 'gwIconFloat 3.6s ease-in-out infinite',
      }
    : { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };

  const renderSvg = () => {
    if (icon === 'clear-night') {
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`moon-${uid}`} x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <path
            d="M31.8 33.4C24.2 33.4 18 27.2 18 19.6C18 15.1 20.1 11.1 23.4 8.6C15.5 9.5 9.4 16.2 9.4 24.4C9.4 33.2 16.5 40.3 25.3 40.3C31.6 40.3 37 36.6 39.5 31.3C37.2 32.6 34.6 33.4 31.8 33.4Z"
            fill={`url(#moon-${uid})`}
          />
        </svg>
      );
    }

  if (icon === 'partly-cloudy-night') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`pmoon-${uid}`} x1="10" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id={`pcloud-${uid}`} x1="18" y1="22" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M27.5 27.5C21.5 27.5 16.6 22.6 16.6 16.6C16.6 13.1 18.2 9.9 20.8 7.9C14.5 8.6 9.6 14 9.6 20.5C9.6 27.5 15.3 33.2 22.3 33.2C27.3 33.2 31.6 30.3 33.7 26C31.8 27 29.7 27.5 27.5 27.5Z"
          fill={`url(#pmoon-${uid})`}
        />
        <path
          d="M19.5 39H35.5C39.1 39 42 36.1 42 32.5C42 29.2 39.5 26.4 36.3 26.1C35.2 22 31.4 19 27 19C21.9 19 17.7 22.9 17.3 27.9C14.4 28.6 12.2 31.2 12.2 34.3C12.2 36.9 15.5 39 19.5 39Z"
          fill={`url(#pcloud-${uid})`}
          stroke="#CBD5E1"
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  if (icon === 'clear-day') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`sun-${uid}`} cx="0.4" cy="0.35" r="0.65">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EAB308" />
          </radialGradient>
        </defs>
        <path
          d="M24 6L28.1 10.6L34.1 9.5L35.4 15.5L41 18L39.1 24L41 30L35.4 32.5L34.1 38.5L28.1 37.4L24 42L19.9 37.4L13.9 38.5L12.6 32.5L7 30L8.9 24L7 18L12.6 15.5L13.9 9.5L19.9 10.6L24 6Z"
          fill={`url(#sun-${uid})`}
        />
        <circle cx="24" cy="24" r="11" fill={`url(#sun-${uid})`} />
      </svg>
    );
  }

  if (icon === 'partly-cloudy-day') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`dsun-${uid}`} cx="0.4" cy="0.35" r="0.65">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EAB308" />
          </radialGradient>
          <linearGradient id={`dcloud-${uid}`} x1="16" y1="22" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M22 7L25.1 10.5L29.6 9.7L30.6 14.2L34.8 16.1L33.4 20.6L34.8 25.1L30.6 27L29.6 31.5L25.1 30.7L22 34.2L18.9 30.7L14.4 31.5L13.4 27L9.2 25.1L10.6 20.6L9.2 16.1L13.4 14.2L14.4 9.7L18.9 10.5L22 7Z"
          fill={`url(#dsun-${uid})`}
        />
        <path
          d="M19.5 39H35.5C39.1 39 42 36.1 42 32.5C42 29.2 39.5 26.4 36.3 26.1C35.2 22 31.4 19 27 19C21.9 19 17.7 22.9 17.3 27.9C14.4 28.6 12.2 31.2 12.2 34.3C12.2 36.9 15.5 39 19.5 39Z"
          fill={`url(#dcloud-${uid})`}
          stroke="#CBD5E1"
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  if (icon === 'cloudy') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`cloud-${uid}`} x1="12" y1="14" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M14.5 35.5H34.5C38.6 35.5 42 32.1 42 28C42 24.2 39.1 21 35.4 20.6C34 15.7 29.5 12 24 12C17.9 12 12.9 16.6 12.2 22.5C8.7 23.3 6 26.4 6 30.1C6 33.1 9.8 35.5 14.5 35.5Z"
          fill={`url(#cloud-${uid})`}
        />
      </svg>
    );
  }

  if (icon === 'storm') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`storm-${uid}`} x1="10" y1="10" x2="38" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <path
          d="M14.5 31H34.5C38.4 31 41.5 27.9 41.5 24C41.5 20.4 38.8 17.5 35.3 17.1C34 12.5 29.7 9 24.5 9C18.7 9 14 13.3 13.3 18.9C10 19.6 7.5 22.5 7.5 26C7.5 28.8 10.6 31 14.5 31Z"
          fill={`url(#storm-${uid})`}
        />
        <path d="M25 27L20 35H25L23 42L30 33H25L28 27H25Z" fill="#FACC15" />
        <path d="M16 35C16 35 14 38 14 39.2C14 40.3 14.9 41.2 16 41.2C17.1 41.2 18 40.3 18 39.2C18 38 16 35 16 35Z" fill="#60A5FA" />
      </svg>
    );
  }

  // Default: rain
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`rcloud-${uid}`} x1="10" y1="10" x2="36" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#4B5563" />
        </linearGradient>
      </defs>
      <path
        d="M14.5 30H34.5C38.4 30 41.5 26.9 41.5 23C41.5 19.4 38.8 16.5 35.3 16.1C34 11.5 29.7 8 24.5 8C18.7 8 14 12.3 13.3 17.9C10 18.6 7.5 21.5 7.5 25C7.5 27.8 10.6 30 14.5 30Z"
        fill={`url(#rcloud-${uid})`}
      />
      <path d="M17 34C17 34 14.8 37.2 14.8 38.6C14.8 39.8 15.8 40.8 17 40.8C18.2 40.8 19.2 39.8 19.2 38.6C19.2 37.2 17 34 17 34Z" fill="#60A5FA" />
      <path d="M24.5 36.5C24.5 36.5 22.3 39.7 22.3 41.1C22.3 42.3 23.3 43.3 24.5 43.3C25.7 43.3 26.7 42.3 26.7 41.1C26.7 39.7 24.5 36.5 24.5 36.5Z" fill="#60A5FA" />
      <path d="M32 33.5C32 33.5 29.8 36.7 29.8 38.1C29.8 39.3 30.8 40.3 32 40.3C33.2 40.3 34.2 39.3 34.2 38.1C34.2 36.7 32 33.5 32 33.5Z" fill="#3B82F6" />
    </svg>
  );
  };

  return (
    <span className={animClass} style={wrapStyle}>
      {renderSvg()}
    </span>
  );
}

/**
 * Real-time HiDPI HTML5 Canvas weather particle & optical atmosphere engine:
 * - Sunny: volumetric sun corona, shimmering crepuscular rays, optical bokeh, thermal pollen motes
 * - Rainy / Storm: 3-layer wind-sheared rain streaks, impact splash droplets, ripples & forked lightning
 * - Cloudy: multi-layer parallax volumetric clouds
 * - Night: multi-tint twinkling starfield, meteors, moonlight bloom & horizon fireflies
 */
function WeatherAtmosphereEffect({ icon = 'partly-cloudy-day', windSpeed = 8 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const isRain = icon === 'rain' || icon === 'storm';
    const isStorm = icon === 'storm';
    const isSunny = icon === 'clear-day' || icon === 'partly-cloudy-day';
    const isCloudy = icon === 'cloudy' || icon === 'partly-cloudy-day' || icon === 'partly-cloudy-night';
    const isNight = icon.includes('night');

    let width = canvas.parentElement?.clientWidth || 720;
    let height = canvas.parentElement?.clientHeight || 280;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas.parentElement) return;
      width = canvas.parentElement.clientWidth || 720;
      height = canvas.parentElement.clientHeight || 280;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    // Seed deterministic-feel particle pools inside effect
    const windTilt = Math.min(4.2, Math.max(1.2, (windSpeed || 8) * 0.2));

    const clouds = isCloudy || isRain
      ? Array.from({ length: isRain ? 7 : 5 }, (_, idx) => ({
          x: (idx / 5) * width - 80,
          y: 16 + (idx % 3) * 32,
          scale: 0.75 + (idx % 3) * 0.35,
          speed: (0.14 + (idx % 3) * 0.08) * (isRain ? 1.5 : 1),
          alpha: isRain ? 0.26 : isNight ? 0.14 : 0.18,
        }))
      : [];

    const drops = isRain
      ? Array.from({ length: 95 }, () => {
          const depth = Math.random(); // 0 = far, 1 = close
          return {
            x: Math.random() * (width + 120) - 40,
            y: Math.random() * height,
            len: 10 + depth * 18,
            vy: 6.2 + depth * 7.8,
            vx: -(windTilt * (0.65 + depth * 0.55)),
            alpha: 0.18 + depth * 0.45,
            lw: 0.8 + depth * 1.1,
            depth,
          };
        })
      : [];

    const splashes = [];
    const ripples = [];

    const motes = isSunny
      ? Array.from({ length: 28 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + Math.random() * 2.2,
          vy: -(0.12 + Math.random() * 0.24),
          vx: 0.1 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.45,
        }))
      : [];

    const stars = isNight
      ? Array.from({ length: 65 }, (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * (height * 0.68),
          r: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.03,
          tint: i % 5 === 0 ? '186, 230, 253' : i % 4 === 0 ? '254, 243, 199' : '248, 250, 252',
        }))
      : [];

    const fireflies = isNight
      ? Array.from({ length: 12 }, () => ({
          x: Math.random() * width,
          y: height - 16 - Math.random() * 44,
          phase: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.35,
        }))
      : [];

    // Wind-responsive meadow grass & wheat stalks along foreground terrain
    const grassBlades = Array.from({ length: 110 }, (_, idx) => {
      const rx = idx / 109;
      return {
        rx,
        h: 10 + (idx % 5) * 3.5 + Math.random() * 6,
        phase: idx * 0.22 + Math.random() * 0.6,
        lean: 0.65 + Math.random() * 0.7,
        isWheat: idx % 7 === 0,
      };
    });

    const hillYAt = (x, baseOffset, amp1, amp2, phaseShift) =>
      height -
      baseOffset -
      Math.sin((x / Math.max(width, 1)) * Math.PI * 2.1 + phaseShift) * amp1 -
      Math.cos((x / Math.max(width, 1)) * Math.PI * 4.3 + phaseShift * 0.7) * amp2;

    const drawHorizonLandscape = (t) => {
      // 1. Far misty mountain/valley silhouette
      const farGrad = ctx.createLinearGradient(0, height - 66, 0, height);
      if (isNight) {
        farGrad.addColorStop(0, 'rgba(165, 180, 252, 0.32)');
        farGrad.addColorStop(1, 'rgba(199, 210, 254, 0.55)');
      } else if (isRain) {
        farGrad.addColorStop(0, 'rgba(148, 163, 184, 0.28)');
        farGrad.addColorStop(1, 'rgba(186, 230, 253, 0.55)');
      } else {
        farGrad.addColorStop(0, 'rgba(167, 223, 180, 0.28)');
        farGrad.addColorStop(1, 'rgba(203, 234, 209, 0.62)');
      }
      ctx.fillStyle = farGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 16) {
        ctx.lineTo(x, hillYAt(x, 42, 10, 4, 0.4));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 2. Soft atmospheric drifting valley mist
      const mistShift = Math.sin(t * 0.28) * 35;
      const mist = ctx.createLinearGradient(0, height - 52, 0, height - 10);
      mist.addColorStop(0, 'rgba(255, 255, 255, 0)');
      mist.addColorStop(0.5, isNight ? 'rgba(238, 242, 255, 0.48)' : 'rgba(255, 255, 255, 0.46)');
      mist.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.ellipse(width * 0.5 + mistShift, height - 30, width * 0.62, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Mid-ground soft rolling terrain
      const midGrad = ctx.createLinearGradient(0, height - 42, 0, height);
      if (isNight) {
        midGrad.addColorStop(0, 'rgba(129, 140, 248, 0.34)');
        midGrad.addColorStop(1, 'rgba(165, 180, 252, 0.58)');
      } else if (isRain) {
        midGrad.addColorStop(0, 'rgba(125, 211, 252, 0.35)');
        midGrad.addColorStop(1, 'rgba(147, 197, 253, 0.58)');
      } else {
        midGrad.addColorStop(0, 'rgba(138, 208, 154, 0.42)');
        midGrad.addColorStop(1, 'rgba(184, 225, 192, 0.72)');
      }
      ctx.fillStyle = midGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 14) {
        ctx.lineTo(x, hillYAt(x, 26, 8, 3, 2.1));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 4. Foreground grassy/agricultural meadow slope
      const fgGrad = ctx.createLinearGradient(0, height - 24, 0, height);
      if (isNight) {
        fgGrad.addColorStop(0, '#7C98A6');
        fgGrad.addColorStop(1, '#5B7B8C');
      } else if (isRain) {
        fgGrad.addColorStop(0, '#6FA39B');
        fgGrad.addColorStop(1, '#4C827A');
      } else {
        fgGrad.addColorStop(0, '#7EC38D');
        fgGrad.addColorStop(1, '#4F9360');
      }
      ctx.fillStyle = fgGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 12) {
        ctx.lineTo(x, hillYAt(x, 12, 5, 2.2, 4.0));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 5. Wind-responsive swaying grass blades & wheat stalks
      const windFreq = 1.4 + Math.min(2.6, (windSpeed || 8) * 0.11);
      const windAmp = 3.2 + Math.min(6.5, (windSpeed || 8) * 0.35);
      for (const b of grassBlades) {
        const bx = b.rx * width;
        const by = hillYAt(bx, 11, 5, 2.2, 4.0) + 2;
        const gust = reducedMotion
          ? 1.5
          : Math.sin(t * windFreq + bx * 0.018 + b.phase) * windAmp * b.lean +
            Math.sin(t * (windFreq * 0.45) + bx * 0.008) * (windAmp * 0.45);
        const tipX = bx + gust;
        const tipY = by - b.h;
        const cpX = bx + gust * 0.35;
        const cpY = by - b.h * 0.55;

        ctx.strokeStyle = b.isWheat
          ? isNight
            ? 'rgba(203, 213, 225, 0.55)'
            : isRain
              ? 'rgba(186, 230, 253, 0.7)'
              : 'rgba(217, 159, 43, 0.72)'
          : isNight
            ? 'rgba(91, 123, 140, 0.85)'
            : isRain
              ? 'rgba(76, 130, 122, 0.8)'
              : 'rgba(62, 125, 78, 0.78)';
        ctx.lineWidth = b.isWheat ? 1.4 : 1.1;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(cpX, cpY, tipX, tipY);
        ctx.stroke();

        // Subtle wheat ear tip on tall stalks
        if (b.isWheat) {
          ctx.fillStyle = isNight
            ? 'rgba(226, 232, 240, 0.6)'
            : isRain
              ? 'rgba(224, 242, 254, 0.75)'
              : 'rgba(234, 179, 8, 0.82)';
          ctx.beginPath();
          ctx.ellipse(tipX, tipY, 1.3, 2.8, gust * 0.06, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    let meteor = null;
    let nextMeteorAt = 2.5 + Math.random() * 4;
    let lightningAlpha = 0;
    let lightningBolt = null;
    let nextLightningAt = 2.0 + Math.random() * 3.5;

    const buildBolt = () => {
      const startX = width * (0.25 + Math.random() * 0.5);
      const pts = [{ x: startX, y: 0 }];
      let cx = startX;
      let cy = 0;
      const steps = 8;
      for (let s = 1; s <= steps; s++) {
        cy = (height * 0.72 * s) / steps;
        cx += (Math.random() - 0.5) * 38;
        pts.push({ x: cx, y: cy });
      }
      return pts;
    };

    const drawCloudPuff = (c) => {
      const baseW = 140 * c.scale;
      const baseH = 42 * c.scale;
      const grad = ctx.createRadialGradient(
        c.x + baseW * 0.5,
        c.y + baseH * 0.45,
        baseH * 0.15,
        c.x + baseW * 0.5,
        c.y + baseH * 0.5,
        baseW * 0.62
      );
      const rgb = isRain ? '148, 163, 184' : '241, 245, 249';
      grad.addColorStop(0, `rgba(${rgb}, ${c.alpha})`);
      grad.addColorStop(0.55, `rgba(${rgb}, ${c.alpha * 0.5})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(c.x + baseW * 0.5, c.y + baseH * 0.5, baseW * 0.58, baseH * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    let rafId = 0;
    let startTime = performance.now();

    const renderFrame = (nowMs) => {
      const t = (nowMs - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      // 1. Sunny atmosphere (tuned for light/white backdrop): warm golden corona, sunbeams, bokeh & pollen
      if (isSunny) {
        const sunX = Math.min(200, width * 0.24);
        const sunY = 58;
        const pulse = 1 + Math.sin(t * 1.1) * 0.08;

        ctx.save();

        // Warm golden solar bloom
        const corona = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 210 * pulse);
        corona.addColorStop(0, 'rgba(250, 204, 21, 0.30)');
        corona.addColorStop(0.35, 'rgba(245, 158, 11, 0.14)');
        corona.addColorStop(0.7, 'rgba(245, 158, 11, 0.04)');
        corona.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = corona;
        ctx.fillRect(0, 0, width, height);

        // Crepuscular volumetric sunbeams (soft diagonal golden cones)
        for (let b = 0; b < 4; b++) {
          const angle = 0.28 + b * 0.24 + Math.sin(t * 0.45 + b) * 0.04;
          const beamAlpha = 0.085 + Math.sin(t * 0.9 + b * 1.7) * 0.03;
          const spread = 0.14 + (b % 2) * 0.05;
          const len = Math.max(width, height) * 1.25;
          const gBeam = ctx.createLinearGradient(sunX, sunY, sunX + Math.cos(angle) * len, sunY + Math.sin(angle) * len);
          gBeam.addColorStop(0, `rgba(245, 158, 11, ${beamAlpha})`);
          gBeam.addColorStop(0.65, `rgba(251, 191, 36, ${beamAlpha * 0.45})`);
          gBeam.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = gBeam;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + Math.cos(angle - spread) * len, sunY + Math.sin(angle - spread) * len);
          ctx.lineTo(sunX + Math.cos(angle + spread) * len, sunY + Math.sin(angle + spread) * len);
          ctx.closePath();
          ctx.fill();
        }

        // Subtle optical bokeh lens flare discs along sun diagonal
        const flareOffsets = [0.28, 0.48, 0.72];
        flareOffsets.forEach((f, idx) => {
          const fx = sunX + f * width * 0.55 + Math.sin(t * 0.4 + idx) * 8;
          const fy = sunY + f * height * 0.55;
          const fr = 14 + idx * 9;
          const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr);
          fg.addColorStop(0, 'rgba(245, 158, 11, 0.12)');
          fg.addColorStop(0.8, 'rgba(251, 191, 36, 0.06)');
          fg.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        });

        // Thermal floating pollen / dust motes
        for (const m of motes) {
          if (!reducedMotion) {
            m.y += m.vy;
            m.x += m.vx + Math.sin(t * 1.4 + m.phase) * 0.25;
            if (m.y < -8) {
              m.y = height + 6;
              m.x = Math.random() * width;
            }
            if (m.x > width + 8) m.x = -6;
          }
          const glow = 0.5 + 0.5 * Math.sin(t * 2.2 + m.phase);
          ctx.fillStyle = `rgba(217, 119, 6, ${m.alpha * glow * 0.75})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // 2. Light-theme night atmosphere: indigo-violet twilight sparkles, meteors & meadow fireflies
      if (isNight) {
        const moonX = Math.min(200, width * 0.24);
        const moonGlow = ctx.createRadialGradient(moonX, 56, 6, moonX, 56, 155);
        moonGlow.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
        moonGlow.addColorStop(0.55, 'rgba(129, 140, 248, 0.06)');
        moonGlow.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = moonGlow;
        ctx.fillRect(0, 0, width, height);

        for (const s of stars) {
          const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * (s.speed * 45) + s.phase));
          ctx.fillStyle = `rgba(79, 70, 229, ${tw * 0.65})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Occasional shooting star
        if (!reducedMotion && !meteor && t > nextMeteorAt) {
          meteor = {
            x: width * (0.18 + Math.random() * 0.45),
            y: 12 + Math.random() * 40,
            vx: 5.5 + Math.random() * 2.5,
            vy: 2.3 + Math.random() * 1.2,
            life: 0,
            maxLife: 0.75,
          };
          nextMeteorAt = t + 6 + Math.random() * 6;
        }
        if (meteor) {
          meteor.x += meteor.vx;
          meteor.y += meteor.vy;
          meteor.life += 0.016;
          const fade = Math.sin((meteor.life / meteor.maxLife) * Math.PI);
          const mg = ctx.createLinearGradient(
            meteor.x - meteor.vx * 11,
            meteor.y - meteor.vy * 11,
            meteor.x,
            meteor.y
          );
          mg.addColorStop(0, 'rgba(59, 130, 246, 0)');
          mg.addColorStop(1, `rgba(79, 70, 229, ${Math.max(0, fade) * 0.75})`);
          ctx.strokeStyle = mg;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(meteor.x - meteor.vx * 11, meteor.y - meteor.vy * 11);
          ctx.lineTo(meteor.x, meteor.y);
          ctx.stroke();
          if (meteor.life >= meteor.maxLife) meteor = null;
        }

        // Gentle meadow fireflies near bottom horizon
        for (const f of fireflies) {
          if (!reducedMotion) {
            f.x += f.vx + Math.sin(t + f.phase) * 0.18;
            f.y += Math.cos(t * 1.3 + f.phase) * 0.12;
            if (f.x < 10) f.x = width - 10;
            if (f.x > width - 10) f.x = 10;
          }
          const pulse = 0.25 + 0.75 * Math.max(0, Math.sin(t * 2.1 + f.phase));
          ctx.fillStyle = `rgba(34, 197, 94, ${pulse * 0.55})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Drifting Volumetric Clouds
      for (const c of clouds) {
        if (!reducedMotion) {
          c.x += c.speed;
          if (c.x > width + 80) c.x = -220 * c.scale;
        }
        drawCloudPuff(c);
      }

      // 4. Atmospheric Horizon Landscape (layered misty hills + wind-swaying meadow & wheat)
      drawHorizonLandscape(t);

      // 5. Rain & Storm Physics tuned for crisp light-blue sky contrast
      if (isRain) {
        const mistGrad = ctx.createLinearGradient(0, height - 70, 0, height);
        mistGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
        mistGrad.addColorStop(1, 'rgba(14, 165, 233, 0.10)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, height - 70, width, 70);

        const groundY = height - 18;
        for (const d of drops) {
          if (!reducedMotion) {
            d.x += d.vx;
            d.y += d.vy;
            if (d.y >= groundY + Math.random() * 14) {
              if (d.depth > 0.62 && splashes.length < 36) {
                ripples.push({ x: d.x, y: groundY + 4, r: 2, maxR: 12 + d.depth * 8, alpha: 0.55 });
                splashes.push(
                  { x: d.x, y: groundY, vx: -0.9 - Math.random() * 0.8, vy: -1.6 - Math.random() * 1.4, life: 1 },
                  { x: d.x, y: groundY, vx: 0.6 + Math.random() * 0.8, vy: -1.4 - Math.random() * 1.4, life: 1 }
                );
              }
              d.y = -20 - Math.random() * 40;
              d.x = Math.random() * (width + 140) - 20;
            }
          }
          const tx = d.x - d.vx * (d.len / d.vy);
          const ty = d.y - d.len;
          const rg = ctx.createLinearGradient(tx, ty, d.x, d.y);
          rg.addColorStop(0, 'rgba(2, 132, 199, 0)');
          rg.addColorStop(1, `rgba(2, 132, 199, ${Math.min(0.75, d.alpha * 1.15)})`);
          ctx.strokeStyle = rg;
          ctx.lineWidth = d.lw;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();
        }

        // Update elliptical ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 0.55;
          rp.alpha -= 0.025;
          if (rp.alpha <= 0 || rp.r >= rp.maxR) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(2, 132, 199, ${rp.alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Update splash micro-droplets with gravity
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.16;
          sp.life -= 0.06;
          if (sp.life <= 0) {
            splashes.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(2, 132, 199, ${sp.life * 0.75})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }

        // Storm lightning bolts + sky flash
        if (isStorm && !reducedMotion) {
          if (t > nextLightningAt) {
            lightningAlpha = 0.45;
            lightningBolt = buildBolt();
            nextLightningAt = t + 3.8 + Math.random() * 4.5;
          }
          if (lightningAlpha > 0.01) {
            ctx.fillStyle = `rgba(254, 240, 138, ${lightningAlpha * 0.4})`;
            ctx.fillRect(0, 0, width, height);
            if (lightningBolt) {
              ctx.strokeStyle = `rgba(59, 130, 246, ${lightningAlpha * 1.8})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              lightningBolt.forEach((p, idx) => {
                if (idx === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
              });
              ctx.stroke();
            }
            lightningAlpha *= 0.84;
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
    };
  }, [icon, windSpeed]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
      aria-hidden="true"
    />
  );
}

function buildLocalFallbackForecast() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  const currHour = now.getHours();
  const isDayNow = currHour >= 6 && currHour <= 18;

  const pattern = [
    { icon: isDayNow ? 'partly-cloudy-day' : 'partly-cloudy-night', hi: 24, lo: 11, rain: 0, prob: 5, cond: isDayNow ? 'Partly cloudy' : 'Clear with periodic clouds' },
    { icon: 'clear-day', hi: 26, lo: 13, rain: 0, prob: 5, cond: 'Sunny & clear' },
    { icon: 'cloudy', hi: 24, lo: 13, rain: 0.4, prob: 20, cond: 'Mostly cloudy' },
    { icon: 'rain', hi: 22, lo: 15, rain: 14.2, prob: 80, cond: 'Rain & scattered showers' },
    { icon: 'partly-cloudy-day', hi: 18, lo: 11, rain: 0.2, prob: 15, cond: 'Partly cloudy' },
    { icon: 'clear-day', hi: 18, lo: 8, rain: 0, prob: 5, cond: 'Sunny & clear' },
    { icon: 'clear-day', hi: 21, lo: 10, rain: 0, prob: 5, cond: 'Sunny & clear' },
  ];

  const forecast = pattern.map((p, idx) => {
    const d = new Date(now.getTime() + idx * 86400000);
    const hourly = Array.from({ length: 7 }, (_, step) => {
      const h24 = 7 + step;
      const tempVal = Math.round(p.lo + ((p.hi - p.lo) * (step + 1)) / 7);
      return {
        time_label: `${h24 > 12 ? h24 - 12 : h24} ${h24 >= 12 ? 'PM' : 'AM'}`,
        hour_24: h24,
        temp: tempVal,
        feels_like: tempVal,
        rain_chance: p.prob,
        precipitation_mm: p.icon === 'rain' ? 2.4 : 0,
        condition: p.cond,
        icon: idx === 0 && step === 0 && !isDayNow ? 'partly-cloudy-night' : (p.icon === 'partly-cloudy-night' ? 'partly-cloudy-day' : p.icon),
        is_day: true,
      };
    });
    return {
      day: days[d.getDay()],
      date: d.toISOString().slice(0, 10),
      temp_max: p.hi,
      temp_min: p.lo,
      precipitation_mm: p.rain,
      rain_chance: p.prob,
      condition: p.cond,
      icon: idx === 0 && !isDayNow ? 'clear-night' : p.icon,
      hourly,
    };
  });

  return {
    temperature: isDayNow ? 22 : 16,
    feels_like: isDayNow ? 22 : 16,
    humidity: 64,
    wind_speed: 8.4,
    condition: isDayNow ? 'Partly cloudy' : 'Clear with periodic clouds',
    is_day: isDayNow,
    current_icon: isDayNow ? 'partly-cloudy-day' : 'partly-cloudy-night',
    aqi: 118,
    aqi_category: 'Moderate air quality',
    pm2_5: 42.5,
    pm10: 78.0,
    hourly: forecast[0].hourly,
    forecast,
  };
}

export default function GoogleWeatherWidget({
  weatherData,
  locationName = 'Meerut',
  loading = false,
  onRefresh,
  title,
}) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedRow, setExpandedRow] = useState(null);

  const normalized = useMemo(() => {
    const base = weatherData && Array.isArray(weatherData.forecast) && weatherData.forecast.length > 0
      ? weatherData
      : buildLocalFallbackForecast();

    const days = base.forecast.slice(0, 7);
    const currHour = new Date().getHours();
    const fallbackDayNow = currHour >= 6 && currHour <= 18;
    const isDayNow = typeof base.is_day === 'boolean' ? base.is_day : fallbackDayNow;

    return {
      temperature: Math.round(Number(base.temperature ?? 16)),
      feelsLike: Math.round(Number(base.feels_like ?? base.temperature ?? 16)),
      humidity: Math.round(Number(base.humidity ?? 64)),
      windSpeed: Math.round(Number(base.wind_speed ?? 8)),
      condition: base.condition || (isDayNow ? 'Partly cloudy' : 'Clear with periodic clouds'),
      isDayNow,
      currentIcon: base.current_icon || (isDayNow ? 'partly-cloudy-day' : 'partly-cloudy-night'),
      aqi: Math.round(Number(base.aqi ?? 118)),
      aqiCategory: base.aqi_category || 'Moderate air quality',
      pm25: Number(base.pm2_5 ?? 42.5),
      pm10: Number(base.pm10 ?? 78.0),
      days: days.map((d, i) => ({
        day: d.day || `Day ${i + 1}`,
        date: d.date || '',
        high: Math.round(Number(d.temp_max ?? d.high ?? 24)),
        low: Math.round(Number(d.temp_min ?? d.low ?? 12)),
        rainMm: Number(d.precipitation_mm ?? 0),
        rainChance: Number(d.rain_chance ?? 0),
        condition: d.condition || 'Clear',
        icon: d.icon || (Number(d.precipitation_mm ?? 0) >= 2 || Number(d.rain_chance ?? 0) >= 60 ? 'rain' : 'partly-cloudy-day'),
        hourly: Array.isArray(d.hourly) && d.hourly.length > 0 ? d.hourly.slice(0, 7) : (base.hourly || []).slice(0, 7),
      })),
    };
  }, [weatherData]);

  const safeIdx = selectedDayIdx < normalized.days.length ? selectedDayIdx : 0;
  const activeDay = normalized.days[safeIdx];
  const isToday = safeIdx === 0;

  const heroTemp = isToday ? normalized.temperature : activeDay.high;
  const heroIcon = isToday ? normalized.currentIcon : activeDay.icon;
  const heroCondition = isToday ? normalized.condition : activeDay.condition;
  const heroSubRight = isToday
    ? `Feels like ${normalized.feelsLike}°`
    : `Low ${activeDay.low}° • Rain ${activeDay.rainChance}%`;

  const hourlyList = activeDay.hourly && activeDay.hourly.length > 0
    ? activeDay.hourly
    : buildLocalFallbackForecast().hourly;

  const isNightBackdrop = heroIcon.includes('night');
  const heroBg = isNightBackdrop
    ? 'linear-gradient(180deg, #FFFFFF 0%, #F5F7FF 56%, #E8EEFC 100%)'
    : heroIcon === 'rain' || heroIcon === 'storm'
      ? 'linear-gradient(180deg, #FFFFFF 0%, #F0F9FF 56%, #E0F2FE 100%)'
      : heroIcon === 'cloudy'
        ? 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 58%, #EEF2F6 100%)'
        : 'linear-gradient(180deg, #FFFFFF 0%, #FFFBEB 55%, #EAF6EC 100%)';

  return (
    <div style={{
      background: '#FFFFFF',
      borderRadius: '24px',
      padding: '20px',
      color: '#1D221B',
      border: '1.5px solid #E2E6DC',
      boxShadow: '0 8px 24px rgba(24, 27, 24, 0.04)',
      fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      {/* Optional compact section bar above Google Weather card */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '14px',
        padding: '0 4px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#1D221B', letterSpacing: '-0.01em' }}>
            {title || `Weather Forecast • ${locationName}`}
          </span>
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            color: '#254D31',
            background: '#F4F7F3',
            border: '1px solid #D5E2D4',
            padding: '2px 10px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Droplets size={11} color="#0284C7" /> {normalized.humidity}%
            </span>
            <span>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Wind size={11} color="#3E7D4E" /> {normalized.windSpeed} km/h
            </span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!isToday && (
            <button
              type="button"
              onClick={() => setSelectedDayIdx(0)}
              style={{
                background: '#EAF6EC',
                color: '#1D2B20',
                border: '1px solid #96CFA3',
                borderRadius: '999px',
                padding: '3px 10px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Back to Now
            </button>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              title="Refresh live weather"
              style={{
                background: '#F8FAF8',
                color: '#1D221B',
                border: '1px solid #D5E2D4',
                borderRadius: '999px',
                padding: '4px 10px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
              <span>{loading ? 'Syncing...' : 'Live Sync'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Google Weather Hero Card (White / Light Theme) */}
      <div style={{
        position: 'relative',
        background: heroBg,
        borderRadius: '20px',
        padding: '22px 24px 0',
        overflow: 'hidden',
        border: '1px solid #E2E8F0'
      }}>
        <WeatherAtmosphereEffect icon={heroIcon} windSpeed={normalized.windSpeed} />

        {/* Top Row: Now + Big Temp + Icon (Left) & Condition + Feels Like (Right) */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          position: 'relative',
          zIndex: 2
        }}>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#4E544E', marginBottom: '2px' }}>
              {isToday ? 'Now' : `${activeDay.day} • ${activeDay.date}`}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{
                fontSize: 'clamp(2.8rem, 5vw, 3.6rem)',
                fontWeight: 600,
                color: '#1D221B',
                lineHeight: 1.05,
                letterSpacing: '-0.03em'
              }}>
                {heroTemp}°
              </span>
              <GoogleWeatherGlyph icon={heroIcon} size={56} animate />
            </div>
          </div>

          <div style={{ textAlign: 'right', marginLeft: 'auto', paddingTop: '6px' }}>
            <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#1D221B', lineHeight: 1.3 }}>
              {heroCondition}
            </div>
            <div style={{ fontSize: '0.88rem', color: '#4E544E', marginTop: '4px', fontWeight: 500 }}>
              {heroSubRight}
            </div>
          </div>
        </div>

        {/* Middle Row: 7-Slot Hourly Strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.max(1, hourlyList.length)}, minmax(56px, 1fr))`,
          gap: '8px',
          marginTop: '24px',
          paddingBottom: '12px',
          overflowX: 'auto',
          position: 'relative',
          zIndex: 2
        }}>
          {hourlyList.map((slot, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 4px',
                textAlign: 'center'
              }}
            >
              <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1D221B' }}>
                {Math.round(Number(slot.temp ?? heroTemp))}°
              </span>
              <GoogleWeatherGlyph icon={slot.icon || heroIcon} size={32} />
              <span style={{ fontSize: '0.78rem', color: '#4E544E', fontWeight: 600, whiteSpace: 'nowrap' }}>
                {slot.time_label}
              </span>
            </div>
          ))}
        </div>

        {/* Clean bottom space where realistic canvas horizon & grass animations render */}
        <div style={{ height: '54px', pointerEvents: 'none' }} />
      </div>

      {/* Bottom 7-Day Selector Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))',
        gap: '10px',
        marginTop: '14px'
      }}>
        {normalized.days.map((d, idx) => {
          const isSelected = idx === safeIdx;
          const isRainy = d.icon === 'rain' || d.icon === 'storm' || d.rainChance >= 45 || d.rainMm >= 2;
          return (
            <button
              key={`${d.date}-${idx}`}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              style={{
                background: isSelected ? '#EAF6EC' : '#F8FAF8',
                border: isSelected ? '1.8px solid #3E7D4E' : '1px solid #E2E6DC',
                borderRadius: '16px',
                padding: '14px 8px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                color: '#1D221B',
                boxShadow: isSelected ? '0 4px 12px rgba(62, 125, 78, 0.12)' : 'none',
                transition: 'background-color 0.16s ease, border-color 0.16s ease, transform 0.15s ease'
              }}
            >
              <span style={{ fontSize: '0.86rem', fontWeight: isSelected ? 800 : 600, color: '#1D221B' }}>
                {d.day}
              </span>

              <GoogleWeatherGlyph icon={d.icon} size={34} />

              <div style={{ fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                <span style={{ color: '#1D221B' }}>{d.high}°</span>
                <span style={{ color: '#64748B', fontWeight: 500 }}>/{d.low}°</span>
              </div>

              {isRainy && (
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: '#0369A1',
                  background: '#E0F2FE',
                  border: '1px solid #BAE6FD',
                  padding: '1px 7px',
                  borderRadius: '999px'
                }}>
                  {d.rainChance > 0 ? `${d.rainChance}%` : `${d.rainMm} mm`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Expandable Google Weather Summary Rows (Precipitation, Wind, Humidity, Air Quality) */}
      {(() => {
        const activeRainChance = isToday
          ? Number(hourlyList[0]?.rain_chance ?? activeDay.rainChance ?? 0)
          : activeDay.rainChance;
        const activeRainMm = isToday
          ? Number(activeDay.rainMm ?? 0)
          : activeDay.rainMm;
        const dewPoint = Math.round(normalized.temperature - (100 - normalized.humidity) / 5);
        const aqiVal = normalized.aqi;
        const aqiDotColor = aqiVal <= 50
          ? '#22C55E'
          : aqiVal <= 100
            ? '#84CC16'
            : aqiVal <= 200
              ? '#EAB308'
              : aqiVal <= 300
                ? '#F97316'
                : '#EF4444';

        const summaryRows = [
          {
            id: 'precipitation',
            label: 'Precipitation',
            value: `${Math.round(activeRainChance)}%`,
            icon: <CloudRain size={19} color="#0284C7" />,
            detail:
              activeRainMm > 0
                ? `Expected volume: ${activeRainMm} mm on ${activeDay.day}. Pause foliar chemical spraying during wet hours and verify field drainage.`
                : `Dry conditions (${activeRainMm} mm expected on ${activeDay.day}). Ideal window for fertilizer top-dressing and harvest drying.`,
          },
          {
            id: 'wind',
            label: 'Wind',
            value: `${normalized.windSpeed} kph`,
            icon: <Wind size={19} color="#2563EB" />,
            detail:
              normalized.windSpeed <= 12
                ? `Calm breeze (${normalized.windSpeed} kph) — low droplet drift risk, safe for precision boom and foliar spraying.`
                : `Moderate-to-brisk wind (${normalized.windSpeed} kph) — use drift-reduction nozzles or schedule spraying for early morning.`,
          },
          {
            id: 'humidity',
            label: 'Humidity',
            value: `${normalized.humidity}%`,
            icon: <Droplets size={19} color="#0EA5E9" />,
            detail: `Relative humidity is ${normalized.humidity}% with an estimated dew point near ${dewPoint}°C. ${
              normalized.humidity >= 80
                ? 'Elevated overnight moisture — monitor leaves for early blight or fungal rust.'
                : 'Balanced canopy transpiration and low fungal spore pressure.'
            }`,
          },
          {
            id: 'aqi',
            label: 'Air quality',
            value: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    background: aqiDotColor,
                    display: 'inline-block',
                    boxShadow: `0 0 0 2px ${aqiDotColor}22`,
                  }}
                />
                <span>{aqiVal}</span>
                <span>•</span>
                <span>{normalized.aqiCategory}</span>
              </span>
            ),
            icon: <Waves size={19} color="#3B82F6" />,
            detail: `Particulate levels: PM2.5 ${normalized.pm25} µg/m³ • PM10 ${normalized.pm10} µg/m³ in ${locationName}. Safe for routine open-field operations.`,
          },
        ];

        return (
          <div style={{
            marginTop: '16px',
            borderTop: '1px solid #E2E6DC',
            paddingTop: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            {summaryRows.map((row) => {
              const isOpen = expandedRow === row.id;
              return (
                <div
                  key={row.id}
                  style={{
                    borderRadius: '12px',
                    background: isOpen ? '#F8FAF8' : 'transparent',
                    border: isOpen ? '1px solid #E2E6DC' : '1px solid transparent',
                    transition: 'background-color 0.16s ease, border-color 0.16s ease'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedRow(isOpen ? null : row.id)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      padding: '8px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: '#F4F7F3',
                        border: '1px solid #E2E6DC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {row.icon}
                      </div>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '6px',
                        fontSize: '0.92rem'
                      }}>
                        <span style={{ fontWeight: 700, color: '#1D221B' }}>{row.label}</span>
                        <span style={{ color: '#9CA3AF' }}>•</span>
                        <span style={{ fontWeight: 500, color: '#4E544E' }}>{row.value}</span>
                      </div>
                    </div>

                    <ChevronDown
                      size={18}
                      color="#4E544E"
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.18s ease'
                      }}
                    />
                  </button>

                  {isOpen && (
                    <div style={{
                      padding: '0 12px 12px 62px',
                      fontSize: '0.82rem',
                      color: '#4E544E',
                      lineHeight: 1.5
                    }}>
                      {row.detail}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })()}
    </div>
  );
}
