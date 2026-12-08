import React, { useState, useMemo } from 'react';
import { MapPin, Compass, Layers, Check, Info } from 'lucide-react';
import { 
  INDIA_POLITICAL_STATES, 
  MAP_DIMENSIONS, 
  latLonToPoliticalMapCoords,
  politicalMapCoordsToLatLon 
} from '../data/indiaPoliticalMapData';

// Regional agronomic palette for 36 states in political mode (distinct, harmonious tints)
const POLITICAL_TINTS = [
  '#DCFCE7', '#FEF3C7', '#E0F2FE', '#FCE7F3', '#F3E8FF',
  '#FEF9C3', '#CCFBF1', '#FFEDD5', '#ECFCCB', '#F1F5F9'
];

export const DISPLAY_BENCHMARK_MANDIS = [
  { name: 'Meerut', lat: 28.9845, lon: 77.7064, state: 'Uttar Pradesh', isPrimary: true },
  { name: 'Delhi', lat: 28.6139, lon: 77.2090, state: 'Delhi' },
  { name: 'Ludhiana', lat: 30.9010, lon: 75.8573, state: 'Punjab' },
  { name: 'Jaipur', lat: 26.9124, lon: 75.7873, state: 'Rajasthan' },
  { name: 'Anand', lat: 22.5645, lon: 72.9289, state: 'Gujarat' },
  { name: 'Surat', lat: 21.1702, lon: 72.8311, state: 'Gujarat' },
  { name: 'Indore', lat: 22.7196, lon: 75.8577, state: 'Madhya Pradesh' },
  { name: 'Nagpur', lat: 21.1458, lon: 79.0882, state: 'Maharashtra' },
  { name: 'Pune', lat: 18.5204, lon: 73.8567, state: 'Maharashtra' },
  { name: 'Hyderabad', lat: 17.3850, lon: 78.4867, state: 'Telangana' },
  { name: 'Bengaluru', lat: 12.9716, lon: 77.5946, state: 'Karnataka' },
  { name: 'Coimbatore', lat: 11.0168, lon: 76.9558, state: 'Tamil Nadu' },
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639, state: 'West Bengal' },
  { name: 'Patna', lat: 25.5941, lon: 85.1376, state: 'Bihar' },
  { name: 'Varanasi', lat: 25.3176, lon: 82.9739, state: 'Uttar Pradesh' },
  { name: 'Guwahati', lat: 26.1445, lon: 91.7362, state: 'Assam' },
  { name: 'Srinagar', lat: 34.0837, lon: 74.7973, state: 'Jammu & Kashmir' },
  { name: 'Bhubaneswar', lat: 20.2961, lon: 85.8245, state: 'Odisha' },
  { name: 'Raipur', lat: 21.2514, lon: 81.6296, state: 'Chhattisgarh' }
];

export default function IndiaPoliticalMap({
  selectedState = 'Uttar Pradesh',
  currentCity = 'Meerut',
  currentState = 'Uttar Pradesh',
  currentCoords = { lat: 28.9845, lon: 77.7064 },
  onSelectState,
  onSelectCity,
  onMapClick,
  viewMode = 'political', // 'political' | 'agro'
  maxHeight = '360px',
  showControls = true
}) {
  const [hoveredState, setHoveredState] = useState(null);
  const [mode, setMode] = useState(viewMode);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Compute active pin coordinate
  const pinPoint = useMemo(() => {
    return latLonToPoliticalMapCoords(currentCoords?.lat, currentCoords?.lon);
  }, [currentCoords?.lat, currentCoords?.lon]);

  const handleStateClick = (stateName, e) => {
    e.stopPropagation();
    if (onSelectState) {
      onSelectState(stateName);
    }
  };

  const handleSvgClick = (e) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * MAP_DIMENSIONS.width;
    const clickY = ((e.clientY - rect.top) / rect.height) * MAP_DIMENSIONS.height;

    // Convert to lat/lon
    const geo = politicalMapCoordsToLatLon(clickX, clickY);

    // Find nearest state by centroid
    let nearest = null;
    let minD = Infinity;
    INDIA_POLITICAL_STATES.forEach(st => {
      const d = Math.hypot(st.cx - clickX, st.cy - clickY);
      if (d < minD) {
        minD = d;
        nearest = st;
      }
    });

    if (onMapClick) {
      onMapClick({ ...geo, nearestState: nearest?.name });
    } else if (nearest && onSelectState) {
      onSelectState(nearest.name);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      
      {/* Top Map Controls Bar */}
      {showControls && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '10px',
          flexWrap: 'wrap'
        }}>
          {/* Active Pin Pill */}
          <div style={{
            background: '#ffffff',
            border: '1.5px solid rgba(56, 161, 105, 0.35)',
            borderRadius: '999px',
            padding: '4px 12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 8px rgba(36, 107, 67, 0.06)'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#EF4444',
              display: 'inline-block'
            }} />
            <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#246B43' }}>
              Active Pin: {currentCity}, {currentState}
            </span>
          </div>

          {/* Mode Switcher */}
          <div style={{
            display: 'inline-flex',
            background: '#F3F4F6',
            padding: '3px',
            borderRadius: '8px',
            border: '1px solid #E5E7EB',
            gap: '4px'
          }}>
            <button
              type="button"
              onClick={() => setMode('political')}
              style={{
                border: 'none',
                background: mode === 'political' ? '#246B43' : 'transparent',
                color: mode === 'political' ? '#ffffff' : '#4B5563',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.70rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <span>🏛️ Political States</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('agro')}
              style={{
                border: 'none',
                background: mode === 'agro' ? '#246B43' : 'transparent',
                color: mode === 'agro' ? '#ffffff' : '#4B5563',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.70rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <span>🌾 Soil Belts</span>
            </button>
          </div>
        </div>
      )}

      {/* Map Graphic Canvas */}
      <div 
        style={{
          position: 'relative',
          background: 'radial-gradient(ellipse at 50% 50%, #F0FDF4 0%, #E6F4EA 60%, #D1EBE1 100%)',
          border: '1.5px solid rgba(36, 107, 67, 0.15)',
          borderRadius: '16px',
          padding: '12px',
          overflow: 'hidden',
          boxShadow: 'inset 0 2px 10px rgba(36, 107, 67, 0.04)'
        }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        }}
      >
        <svg
          viewBox={`0 0 ${MAP_DIMENSIONS.width} ${MAP_DIMENSIONS.height}`}
          style={{
            width: '100%',
            maxHeight,
            display: 'block',
            margin: '0 auto',
            filter: 'drop-shadow(0 4px 12px rgba(36, 107, 67, 0.08))'
          }}
          onClick={handleSvgClick}
        >
          <defs>
            {/* Fine geographic grid */}
            <pattern id="indiaPoliticalGrid" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.8" fill="rgba(36, 107, 67, 0.07)" />
            </pattern>

            {/* Selected State Glow Filter */}
            <filter id="activeStateGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#246B43" floodOpacity="0.4" />
            </filter>

            {/* Hover State Glow */}
            <filter id="hoverStateGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="3" floodColor="#F59E0B" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Background Ambient Grid */}
          <rect width="100%" height="100%" fill="url(#indiaPoliticalGrid)" rx="12" />

          {/* Ambient Bay of Bengal / Arabian Sea Watermark */}
          <text x="75" y="460" fontSize="11" fontWeight="700" fill="rgba(36, 107, 67, 0.20)" letterSpacing="2">
            ARABIAN SEA
          </text>
          <text x="350" y="440" fontSize="11" fontWeight="700" fill="rgba(36, 107, 67, 0.20)" letterSpacing="2">
            BAY OF BENGAL
          </text>
          <text x="200" y="585" fontSize="11" fontWeight="700" fill="rgba(36, 107, 67, 0.20)" letterSpacing="2">
            INDIAN OCEAN
          </text>

          {/* 36 Indian States & Union Territories (Vector Political Polygons) */}
          <g id="indian-states-group">
            {INDIA_POLITICAL_STATES.map((state, idx) => {
              const isSelected = selectedState?.toLowerCase() === state.name.toLowerCase();
              const isHovered = hoveredState?.name === state.name;

              // Color determination
              let fillColor = '#FFFFFF';
              if (mode === 'political') {
                fillColor = isSelected 
                  ? '#38A169' 
                  : isHovered 
                    ? '#FDE68A' 
                    : POLITICAL_TINTS[idx % POLITICAL_TINTS.length];
              } else {
                // Agro mode
                fillColor = isSelected 
                  ? '#246B43' 
                  : isHovered 
                    ? '#F59E0B' 
                    : state.color;
              }

              const strokeColor = isSelected 
                ? '#246B43' 
                : isHovered 
                  ? '#B45309' 
                  : '#4B5563';

              const strokeWidth = isSelected ? 2.2 : isHovered ? 1.8 : 0.75;
              const opacity = mode === 'agro' 
                ? (isSelected ? 0.95 : isHovered ? 0.85 : 0.65) 
                : (isSelected ? 0.95 : isHovered ? 0.90 : 0.82);

              return (
                <path
                  key={state.name}
                  id={`state-${state.name.replace(/\s+/g, '-').toLowerCase()}`}
                  d={state.path}
                  fill={fillColor}
                  fillOpacity={opacity}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  filter={isSelected ? 'url(#activeStateGlow)' : isHovered ? 'url(#hoverStateGlow)' : 'none'}
                  cursor="pointer"
                  style={{
                    transition: 'fill 0.15s ease, stroke 0.15s ease, stroke-width 0.15s ease'
                  }}
                  onMouseEnter={() => setHoveredState(state)}
                  onMouseLeave={() => setHoveredState(null)}
                  onClick={(e) => handleStateClick(state.name, e)}
                />
              );
            })}
          </g>

          {/* Selected State Prominent Pinpoint Ring */}
          {INDIA_POLITICAL_STATES.filter(s => s.name.toLowerCase() === selectedState?.toLowerCase()).map(s => (
            <g key={`highlight-${s.name}`} pointerEvents="none">
              <circle
                cx={s.cx}
                cy={s.cy}
                r="14"
                fill="none"
                stroke="#246B43"
                strokeWidth="2"
                strokeDasharray="3 3"
                opacity="0.6"
              />
            </g>
          ))}

          {/* Benchmark Agricultural Mandis & Cities */}
          <g id="benchmark-mandis">
            {DISPLAY_BENCHMARK_MANDIS.map((mandi) => {
              const pt = latLonToPoliticalMapCoords(mandi.lat, mandi.lon);
              const isSelectedCity = currentCity?.toLowerCase() === mandi.name.toLowerCase();

              return (
                <g
                  key={mandi.name}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  cursor="pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectCity) onSelectCity(mandi);
                    if (onSelectState) onSelectState(mandi.state);
                  }}
                >
                  {/* Halo */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isSelectedCity ? 7 : 3.5}
                    fill={isSelectedCity ? '#EF4444' : '#246B43'}
                    stroke="#FFFFFF"
                    strokeWidth={isSelectedCity ? 2 : 1.2}
                    filter="drop-shadow(0 1px 3px rgba(0,0,0,0.3))"
                  />

                  {/* City Label */}
                  <text
                    x="5"
                    y="3"
                    fontSize={isSelectedCity ? "8.5" : "7"}
                    fontWeight={isSelectedCity ? "900" : "700"}
                    fill={isSelectedCity ? "#991B1B" : "#246B43"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    paintOrder="stroke"
                    style={{ pointerEvents: 'none' }}
                  >
                    {mandi.name}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Dynamic User Location Pin (Pulsing GPS Beacon) */}
          <g 
            transform={`translate(${pinPoint.x}, ${pinPoint.y})`}
            pointerEvents="none"
          >
            {/* Ping Wave Animation */}
            <circle cx="0" cy="0" r="14" fill="#EF4444" fillOpacity="0.25">
              <animate attributeName="r" from="6" to="20" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.7" to="0" dur="1.8s" repeatCount="indefinite" />
            </circle>

            {/* Main Red Pin Center */}
            <circle
              cx="0"
              cy="0"
              r="5.5"
              fill="#EF4444"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              filter="drop-shadow(0 2px 5px rgba(239, 68, 68, 0.5))"
            />
          </g>
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredState && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(Math.max(mousePos.x + 12, 10), 320)}px`,
              top: `${Math.max(mousePos.y - 45, 10)}px`,
              background: 'rgba(36, 107, 67, 0.95)',
              backdropFilter: 'blur(8px)',
              color: '#FFFFFF',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '0.74rem',
              fontWeight: 700,
              pointerEvents: 'none',
              boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
              zIndex: 30,
              whiteSpace: 'nowrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span>📍 {hoveredState.name}</span>
              <span style={{ fontSize: '0.62rem', color: '#B7E4C7', fontWeight: 600 }}>
                (Tap to Select)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom helper footnote */}
      <div style={{
        marginTop: '8px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.70rem',
        color: '#6B7280'
      }}>
        <span>💡 Click any state or mandi hub to shift agronomic advisory</span>
        <span style={{ fontWeight: 700, color: '#246B43' }}>36 States &amp; UTs</span>
      </div>
    </div>
  );
}
