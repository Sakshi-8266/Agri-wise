import React, { useState, useMemo, useRef } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  INDIA_POLITICAL_STATES,
  MAP_DIMENSIONS,
  latLonToPoliticalMapCoords,
  politicalMapCoordsToLatLon,
} from '../data/indiaPoliticalMapData';

// Soft agricultural & political palette for 36 states/UTs
const POLITICAL_TINTS = [
  '#DCFCE7', '#FEF3C7', '#E0F2FE', '#FCE7F3', '#EDE9FE',
  '#FEF9C3', '#CCFBF1', '#FFEDD5', '#ECFCCB', '#F1F5F9',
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
  { name: 'Raipur', lat: 21.2514, lon: 81.6296, state: 'Chhattisgarh' },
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
  showControls = true,
}) {
  const [hoveredState, setHoveredState] = useState(null);
  const [mode, setMode] = useState(viewMode);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isDraggingPin, setIsDraggingPin] = useState(false);
  const [dragCoords, setDragCoords] = useState(null);
  const svgRef = useRef(null);
  const dragMovedRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Active pin coordinates (uses live drag preview while dragging)
  const committedPin = useMemo(() => {
    const lat = Number(currentCoords?.lat);
    const lon = Number(currentCoords?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return latLonToPoliticalMapCoords(28.9845, 77.7064);
    }
    return latLonToPoliticalMapCoords(lat, lon);
  }, [currentCoords?.lat, currentCoords?.lon]);

  const pinPoint = isDraggingPin && dragCoords ? dragCoords : committedPin;

  // Dynamic viewBox supporting smooth zoom centered on active pin
  const activeViewBox = useMemo(() => {
    if (zoom <= 1) {
      return { x: 0, y: 0, w: MAP_DIMENSIONS.width, h: MAP_DIMENSIONS.height };
    }
    const vw = MAP_DIMENSIONS.width / zoom;
    const vh = MAP_DIMENSIONS.height / zoom;
    const vx = Math.max(0, Math.min(MAP_DIMENSIONS.width - vw, committedPin.x - vw / 2));
    const vy = Math.max(0, Math.min(MAP_DIMENSIONS.height - vh, committedPin.y - vh / 2));
    return { x: vx, y: vy, w: vw, h: vh };
  }, [zoom, committedPin.x, committedPin.y]);

  // Exact pixel -> SVG viewBox coordinate transform using DOMMatrix (handles aspect ratio & zoom)
  const clientToSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 190.7, y: 190.6 };
    const ctm = svg.getScreenCTM && svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      return {
        x: Math.max(0, Math.min(MAP_DIMENSIONS.width, transformed.x)),
        y: Math.max(0, Math.min(MAP_DIMENSIONS.height, transformed.y)),
      };
    }
    const rect = svg.getBoundingClientRect();
    return {
      x: activeViewBox.x + ((clientX - rect.left) / rect.width) * activeViewBox.w,
      y: activeViewBox.y + ((clientY - rect.top) / rect.height) * activeViewBox.h,
    };
  };

  const resolveNearestStateName = (svgX, svgY) => {
    let nearest = null;
    let minD = Infinity;
    INDIA_POLITICAL_STATES.forEach((st) => {
      const d = Math.hypot(st.cx - svgX, st.cy - svgY);
      if (d < minD) {
        minD = d;
        nearest = st;
      }
    });
    return nearest?.name;
  };

  const commitPinAtSvgCoords = (svgX, svgY, explicitStateName = null) => {
    const geo = politicalMapCoordsToLatLon(svgX, svgY);
    const stateName = explicitStateName || hoveredState?.name || resolveNearestStateName(svgX, svgY);

    if (onMapClick) {
      onMapClick({ ...geo, nearestState: stateName });
    } else if (stateName && onSelectState) {
      onSelectState(stateName);
    }
  };

  const handleSvgPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    dragMovedRef.current = false;
    const svgPt = clientToSvgCoords(e.clientX, e.clientY);
    // Start dragging if user pressed on the pin or holds pointer down
    const distToPin = Math.hypot(svgPt.x - committedPin.x, svgPt.y - committedPin.y);
    if (distToPin <= 22) {
      setIsDraggingPin(true);
      setDragCoords(svgPt);
      if (e.currentTarget.setPointerCapture) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    }
  };

  const handleSvgPointerMove = (e) => {
    const containerRect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (containerRect) {
      setMousePos({ x: e.clientX - containerRect.left, y: e.clientY - containerRect.top });
    }
    if (isDraggingPin) {
      if (Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y) > 3) {
        dragMovedRef.current = true;
      }
      const svgPt = clientToSvgCoords(e.clientX, e.clientY);
      setDragCoords(svgPt);
    }
  };

  const handleSvgPointerUp = (e) => {
    if (isDraggingPin) {
      const svgPt = clientToSvgCoords(e.clientX, e.clientY);
      setIsDraggingPin(false);
      setDragCoords(null);
      commitPinAtSvgCoords(svgPt.x, svgPt.y, hoveredState?.name);
    }
  };

  const handleStateClick = (stateName, e) => {
    if (dragMovedRef.current) return;
    e.stopPropagation();
    const svgPt = clientToSvgCoords(e.clientX, e.clientY);
    commitPinAtSvgCoords(svgPt.x, svgPt.y, stateName);
  };

  const handleSvgClick = (e) => {
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    const svgPt = clientToSvgCoords(e.clientX, e.clientY);
    commitPinAtSvgCoords(svgPt.x, svgPt.y, hoveredState?.name);
  };

  const displayLat = isDraggingPin && dragCoords
    ? politicalMapCoordsToLatLon(dragCoords.x, dragCoords.y).lat
    : Number(currentCoords?.lat || 28.9845);
  const displayLon = isDraggingPin && dragCoords
    ? politicalMapCoordsToLatLon(dragCoords.x, dragCoords.y).lon
    : Number(currentCoords?.lon || 77.7064);

  return (
    <div style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      {/* Top Map Controls Bar */}
      {showControls && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '10px',
            flexWrap: 'wrap',
          }}
        >
          {/* Active Pin Pill */}
          <div
            style={{
              background: '#ffffff',
              border: '1.5px solid #96CFA3',
              borderRadius: '999px',
              padding: '4px 12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 8px rgba(24, 27, 24, 0.04)',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#EF4444',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#1D221B' }}>
              Active Pin: {currentCity}, {currentState}
              <span style={{ fontWeight: 600, color: '#4E544E', marginLeft: '6px' }}>
                ({displayLat.toFixed(2)}°N, {displayLon.toFixed(2)}°E)
              </span>
            </span>
          </div>

          {/* Mode Switcher */}
          <div
            style={{
              display: 'inline-flex',
              background: '#F3F4F6',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
              gap: '4px',
            }}
          >
            <button
              type="button"
              onClick={() => setMode('political')}
              style={{
                border: 'none',
                background: mode === 'political' ? '#CBEAD1' : 'transparent',
                color: mode === 'political' ? '#1D2B20' : '#4B5563',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.70rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease',
              }}
            >
              <span>🏛️ Political States</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('agro')}
              style={{
                border: 'none',
                background: mode === 'agro' ? '#CBEAD1' : 'transparent',
                color: mode === 'agro' ? '#1D2B20' : '#4B5563',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.70rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease',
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
          background: 'linear-gradient(180deg, #F4FAFC 0%, #EAF5F2 100%)',
          border: '1.5px solid #D5E2D4',
          borderRadius: '16px',
          padding: '12px',
          overflow: 'hidden',
          boxShadow: 'inset 0 2px 10px rgba(24, 27, 24, 0.03)',
        }}
      >
        {/* Top-Right Map Zoom & Pin Hint */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: 'rgba(255, 255, 255, 0.94)',
            border: '1px solid #D5E2D4',
            borderRadius: '10px',
            padding: '4px',
            boxShadow: '0 4px 12px rgba(24, 27, 24, 0.08)',
          }}
        >
          <button
            type="button"
            title="Zoom in around pin"
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))}
            style={{
              background: '#F8FAF8',
              border: '1px solid #E2E6DC',
              borderRadius: '6px',
              width: '26px',
              height: '26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#1D221B',
              cursor: 'pointer',
            }}
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            title="Zoom out"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))}
            style={{
              background: '#F8FAF8',
              border: '1px solid #E2E6DC',
              borderRadius: '6px',
              width: '26px',
              height: '26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#1D221B',
              cursor: 'pointer',
            }}
          >
            <ZoomOut size={14} />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              title="Reset zoom"
              onClick={() => setZoom(1)}
              style={{
                background: '#EAF6EC',
                border: '1px solid #96CFA3',
                borderRadius: '6px',
                height: '26px',
                padding: '0 7px',
                fontSize: '0.68rem',
                fontWeight: 700,
                color: '#1D2B20',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
              }}
            >
              <RotateCcw size={11} />
              <span>{zoom}x</span>
            </button>
          )}
        </div>

        <svg
          ref={svgRef}
          viewBox={`${activeViewBox.x} ${activeViewBox.y} ${activeViewBox.w} ${activeViewBox.h}`}
          style={{
            width: '100%',
            maxHeight,
            display: 'block',
            margin: '0 auto',
            cursor: isDraggingPin ? 'grabbing' : 'crosshair',
            touchAction: 'none',
            filter: 'drop-shadow(0 3px 10px rgba(24, 27, 24, 0.05))',
          }}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onClick={handleSvgClick}
        >
          <defs>
            <pattern id="indiaPoliticalGrid" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.7" fill="rgba(45, 106, 62, 0.06)" />
            </pattern>

            <filter id="activeStateGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="3" floodColor="#3E7D4E" floodOpacity="0.32" />
            </filter>

            <filter id="hoverStateGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="2.5" floodColor="#C98A1A" floodOpacity="0.4" />
            </filter>
          </defs>

          <rect x="0" y="0" width={MAP_DIMENSIONS.width} height={MAP_DIMENSIONS.height} fill="url(#indiaPoliticalGrid)" rx="12" />

          {/* Subtle Ocean Labels */}
          <text x="65" y="460" fontSize="10" fontWeight="700" fill="rgba(30, 107, 153, 0.28)" letterSpacing="2">
            ARABIAN SEA
          </text>
          <text x="350" y="440" fontSize="10" fontWeight="700" fill="rgba(30, 107, 153, 0.28)" letterSpacing="2">
            BAY OF BENGAL
          </text>
          <text x="195" y="580" fontSize="10" fontWeight="700" fill="rgba(30, 107, 153, 0.28)" letterSpacing="2">
            INDIAN OCEAN
          </text>

          {/* 36 Indian States & Union Territories */}
          <g id="indian-states-group">
            {INDIA_POLITICAL_STATES.map((state, idx) => {
              const isSelected = selectedState?.toLowerCase() === state.name.toLowerCase();
              const isHovered = hoveredState?.name === state.name;

              let fillColor = '#FFFFFF';
              if (mode === 'political') {
                fillColor = isSelected
                  ? '#9EDBB0'
                  : isHovered
                    ? '#FDE68A'
                    : POLITICAL_TINTS[idx % POLITICAL_TINTS.length];
              } else {
                fillColor = isSelected
                  ? '#9EDBB0'
                  : isHovered
                    ? '#FCD34D'
                    : state.color;
              }

              const strokeColor = isSelected
                ? '#254D31'
                : isHovered
                  ? '#B45309'
                  : '#64748B';

              const strokeWidth = isSelected ? 1.8 / Math.sqrt(zoom) : isHovered ? 1.4 / Math.sqrt(zoom) : 0.65 / Math.sqrt(zoom);
              const opacity = mode === 'agro'
                ? (isSelected ? 0.92 : isHovered ? 0.85 : 0.58)
                : (isSelected ? 0.95 : isHovered ? 0.9 : 0.84);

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
                  style={{
                    cursor: isDraggingPin ? 'grabbing' : 'crosshair',
                    transition: 'fill 0.14s ease, stroke 0.14s ease',
                  }}
                  onMouseEnter={() => setHoveredState(state)}
                  onMouseLeave={() => setHoveredState(null)}
                  onClick={(e) => handleStateClick(state.name, e)}
                />
              );
            })}
          </g>

          {/* Benchmark Agricultural Mandis & Cities */}
          <g id="benchmark-mandis">
            {DISPLAY_BENCHMARK_MANDIS.map((mandi) => {
              const pt = latLonToPoliticalMapCoords(mandi.lat, mandi.lon);
              const isSelectedCity = currentCity?.toLowerCase() === mandi.name.toLowerCase();
              const dotR = (isSelectedCity ? 5.2 : 3.2) / Math.sqrt(zoom);
              const fontSz = (isSelectedCity ? 8.2 : 6.8) / Math.sqrt(zoom);

              return (
                <g
                  key={mandi.name}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectCity) {
                      onSelectCity({
                        ...mandi,
                        city: mandi.name,
                        district: mandi.name,
                        latitude: mandi.lat,
                        longitude: mandi.lon,
                      });
                    } else {
                      commitPinAtSvgCoords(pt.x, pt.y, mandi.state);
                    }
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r={dotR}
                    fill={isSelectedCity ? '#254D31' : '#3E7D4E'}
                    stroke="#FFFFFF"
                    strokeWidth={1.2 / Math.sqrt(zoom)}
                  />
                  <text
                    x={5 / Math.sqrt(zoom)}
                    y={2.5 / Math.sqrt(zoom)}
                    fontSize={fontSz}
                    fontWeight={isSelectedCity ? '800' : '700'}
                    fill={isSelectedCity ? '#1D221B' : '#334155'}
                    stroke="#FFFFFF"
                    strokeWidth={2 / Math.sqrt(zoom)}
                    paintOrder="stroke"
                    style={{ pointerEvents: 'none' }}
                  >
                    {mandi.name}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Flexible Draggable Location Pin */}
          <g
            transform={`translate(${pinPoint.x}, ${pinPoint.y})`}
            style={{ cursor: isDraggingPin ? 'grabbing' : 'grab' }}
          >
            {/* Outer GPS Pulse */}
            <circle cx="0" cy="0" r={15 / Math.sqrt(zoom)} fill="#EF4444" fillOpacity="0.22" pointerEvents="none">
              <animate attributeName="r" from={6 / Math.sqrt(zoom)} to={21 / Math.sqrt(zoom)} dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.7" to="0" dur="1.8s" repeatCount="indefinite" />
            </circle>

            {/* Crosshair Target Ring */}
            <circle
              cx="0"
              cy="0"
              r={10 / Math.sqrt(zoom)}
              fill="rgba(239, 68, 68, 0.10)"
              stroke="#EF4444"
              strokeWidth={1.2 / Math.sqrt(zoom)}
              strokeDasharray={`${2.5 / Math.sqrt(zoom)} ${2 / Math.sqrt(zoom)}`}
              pointerEvents="none"
            />

            {/* Main Red Pin */}
            <circle
              cx="0"
              cy="0"
              r={5.8 / Math.sqrt(zoom)}
              fill="#EF4444"
              stroke="#FFFFFF"
              strokeWidth={2.2 / Math.sqrt(zoom)}
              filter="drop-shadow(0 2px 5px rgba(239, 68, 68, 0.45))"
            />

            {/* Live Pin Coordinates Tag */}
            <g transform={`translate(0, ${-14 / Math.sqrt(zoom)})`} pointerEvents="none">
              <rect
                x={-34 / Math.sqrt(zoom)}
                y={-12 / Math.sqrt(zoom)}
                width={68 / Math.sqrt(zoom)}
                height={14 / Math.sqrt(zoom)}
                rx={7 / Math.sqrt(zoom)}
                fill="#1D221B"
                fillOpacity="0.90"
              />
              <text
                x="0"
                y={-2.5 / Math.sqrt(zoom)}
                textAnchor="middle"
                fontSize={6.5 / Math.sqrt(zoom)}
                fontWeight="700"
                fill="#FFFFFF"
              >
                {displayLat.toFixed(2)}°N, {displayLon.toFixed(2)}°E
              </text>
            </g>
          </g>
        </svg>

        {/* Hover Tooltip Overlay */}
        {(hoveredState || isDraggingPin) && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(Math.max(mousePos.x + 12, 10), 280)}px`,
              top: `${Math.max(mousePos.y - 42, 10)}px`,
              background: '#1D221B',
              color: '#FFFFFF',
              borderRadius: '8px',
              padding: '5px 10px',
              fontSize: '0.72rem',
              fontWeight: 700,
              pointerEvents: 'none',
              boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
              zIndex: 30,
              whiteSpace: 'nowrap',
            }}
          >
            {isDraggingPin ? (
              <span>🎯 Moving Pin: {displayLat.toFixed(2)}°N, {displayLon.toFixed(2)}°E</span>
            ) : (
              <span>
                📍 {hoveredState.name}{' '}
                <span style={{ color: '#9EDBB0', fontWeight: 600 }}>(Click anywhere to pin)</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Bottom helper footnote */}
      <div
        style={{
          marginTop: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.70rem',
          color: '#4E544E',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span>
          <strong style={{ color: '#1D221B' }}>Flexible Pin:</strong> Click anywhere on India or drag the red pin to mark any village, farm, or mandi.
        </span>
        <span style={{ fontWeight: 600, color: '#254D31' }}>
          ● Pin: {displayLat.toFixed(2)}°N, {displayLon.toFixed(2)}°E • Zoom: {zoom}x
        </span>
      </div>
    </div>
  );
}
