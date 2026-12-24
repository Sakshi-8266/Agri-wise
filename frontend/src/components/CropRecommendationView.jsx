import React, { useState, useEffect, useMemo } from 'react';
import { 
  CheckCircle2, AlertCircle, Info, Compass,
  HelpCircle, ChevronRight, BarChart2, ShieldAlert, ShieldCheck,
  MapPin, Sliders, RefreshCw, Leaf, Droplets, Sun, Calendar, Plus,
  Search, Check, Zap, DollarSign, ArrowRight, ExternalLink
} from 'lucide-react';
import { api } from '../api';
import { useLocation, INDIAN_CITIES_DATABASE } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { AGRO_CLIMATIC_ZONES, DISPLAY_CITIES_ON_MAP } from './IndiaAgriHeatMap';
import IndiaPoliticalMap from './IndiaPoliticalMap';
import WavyProgressLoader from './WavyProgressLoader';
import { getCropAdvisoryForLocation, STATE_AGRI_PROFILES } from '../data/stateCropsDatabase';

export default function CropRecommendationView() {
  const { 
    location, 
    detecting, 
    detectLocation, 
    setManualRegion,
    setCustomMapPin,
    statesList,
    selectedState,
    citiesInSelectedState,
    handleStateChange,
    handleCityChange,
    searchIndianLocations,
    latLonToMapCoords
  } = useLocation();

  const { showToast } = useToast();

  const [activeMode, setActiveMode] = useState('pinpoint'); // 'pinpoint' | 'belts'
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showAdvancedOverride, setShowAdvancedOverride] = useState(false);
  const [customParams, setCustomParams] = useState({
    nitrogen: 80,
    phosphorus: 45,
    potassium: 42,
    ph: 7.0,
  });

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || !searchIndianLocations) return [];
    return searchIndianLocations(searchQuery).slice(0, 6);
  }, [searchQuery, searchIndianLocations]);

  const currentCity = location.city || 'Meerut';
  const currentState = location.state || selectedState || 'Uttar Pradesh';
  const currentMandi = location.mandiHub || `${currentCity} Terminal APMC Mandi`;

  // Dynamically resolve authentic ICAR agronomic advisory for the selected Indian state & city
  const activeAdvisory = useMemo(() => {
    return getCropAdvisoryForLocation(currentState, currentCity);
  }, [currentState, currentCity]);

  // Authentic ICAR Top 5 crops for the specific region
  const cropsList = useMemo(() => {
    return activeAdvisory.topCrops || [];
  }, [activeAdvisory]);

  const handleCityPick = (cityObj) => {
    setManualRegion(cityObj);
    setSearchQuery('');
    setShowSearchDropdown(false);
    showToast(`Updated location to ${cityObj.city || cityObj.name}, ${cityObj.state}`, 'info');
  };

  const onStateSelect = (st) => {
    handleStateChange(st);
    const firstCity = INDIAN_CITIES_DATABASE.find(c => c.state?.toLowerCase() === st?.toLowerCase());
    if (firstCity) {
      setManualRegion(firstCity);
      showToast(`Selected ${st} • Recommendations updated for ${firstCity.city}`, 'info');
    } else {
      setManualRegion({
        state: st,
        city: `${st} Hub`,
        district: st,
        mandiHub: `${st} Central APMC Yard`,
        latitude: 22.0,
        longitude: 78.0
      });
      showToast(`Selected ${st} • Regional agronomic advisory active`, 'info');
    }
  };

  const onCitySelect = (ct) => {
    handleCityChange(ct);
    const found = citiesInSelectedState.find(c => c.city === ct);
    if (found) {
      setManualRegion(found);
      showToast(`Updated to ${found.city}, ${found.state}`, 'info');
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '12px 0 60px' }}>
      
      {/* 1. TOP HEADER BANNER (From Video) */}
      <div style={{
        background: '#ffffff',
        border: '1.5px solid rgba(24, 27, 24, 0.10)',
        borderRadius: '24px',
        padding: '28px 32px',
        marginBottom: '24px',
        boxShadow: '0 8px 24px rgba(24, 27, 24, 0.04)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <span style={{
              background: '#CBEAD1',
              color: '#1D2B20',
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '3px 10px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              letterSpacing: '0.04em'
            }}>
              <ShieldCheck size={14} color="#4B915C" />
              <span>ZERO MANUAL SLIDERS • AUTOMATED AGRONOMY</span>
            </span>

            <span style={{
              background: '#FDF5DF',
              color: '#92400E',
              border: '1px solid #F2DC9B',
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '999px'
            }}>
              🌾 Active Season: Rabi (रबी) (October - April (Cool Winter Sowing))
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(1.8rem, 3vw, 2.4rem)',
            fontWeight: 900,
            color: '#1D221B',
            letterSpacing: '-0.02em',
            margin: '0 0 6px'
          }}>
            Crop Recommendation
          </h1>

          <p style={{ fontSize: '0.90rem', color: '#4B5563', margin: 0 }}>
            Recommended crops tailored to your soil terrain and live weather telemetry.
          </p>
        </div>

        {/* Sync GPS button on right */}
        <button
          type="button"
          onClick={detectLocation}
          disabled={detecting}
          style={{
            background: '#CBEAD1',
            color: '#1D2B20',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 22px',
            fontSize: '0.88rem',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(45, 106, 62, 0.20)'
          }}
        >
          <Compass size={16} color="#4B915C" className={detecting ? 'animate-spin' : ''} />
          <span>{detecting ? 'Syncing...' : `Sync GPS (${currentCity})`}</span>
        </button>
      </div>

      {/* 2. TWO-COLUMN SPLIT (MATCHING VIDEO EXACTLY) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(340px, 420px) minmax(480px, 1fr)',
        gap: '28px',
        alignItems: 'start'
      }}>
        
        {/* LEFT COLUMN: INTERACTIVE LOCATION & SOIL ATLAS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1.5px solid rgba(24, 27, 24, 0.10)',
            padding: '24px',
            boxShadow: '0 8px 24px rgba(24, 27, 24, 0.04)'
          }}>
            {/* Header */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B915C', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '4px' }}>
                INTERACTIVE LOCATION &amp; SOIL ATLAS
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1D221B', margin: 0 }}>
                Pan-India Map &amp; Pinpoint Selector
              </h3>
            </div>

            {/* Mode Pills: Rapido Pinpoint vs Soil Belts */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => setActiveMode('pinpoint')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: activeMode === 'pinpoint' ? '1.5px solid #6EC081' : '1px solid #E5E7EB',
                  background: activeMode === 'pinpoint' ? '#CBEAD1' : '#ffffff',
                  color: activeMode === 'pinpoint' ? '#1D2B20' : '#4B5563'
                }}
              >
                <span>📍 Rapido Pinpoint</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMode('belts')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: activeMode === 'belts' ? '1.5px solid #6EC081' : '1px solid #E5E7EB',
                  background: activeMode === 'belts' ? '#CBEAD1' : '#ffffff',
                  color: activeMode === 'belts' ? '#1D2B20' : '#4B5563'
                }}
              >
                <span>🌾 Soil Belts</span>
              </button>
            </div>

            {/* Live Search Bar */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                background: '#ffffff',
                border: '1.5px solid rgba(24, 27, 24, 0.14)',
                borderRadius: '12px',
                padding: '10px 14px',
                gap: '10px'
              }}>
                <Search size={16} color="#6B7280" />
                <input
                  type="text"
                  placeholder="Search any Indian village, city..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchDropdown(true);
                  }}
                  onFocus={() => setShowSearchDropdown(true)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    fontSize: '0.84rem',
                    width: '100%',
                    background: 'transparent',
                    color: '#4B915C'
                  }}
                />
                <span style={{ fontSize: '0.70rem', color: '#6B7280', whiteSpace: 'nowrap' }}>
                  🌐 Pan-India Search
                </span>
              </div>

              {/* Autocomplete Popup */}
              {showSearchDropdown && searchResults.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: '4px',
                  background: '#ffffff',
                  border: '1px solid rgba(24, 27, 24, 0.12)',
                  borderRadius: '10px',
                  boxShadow: '0 10px 28px rgba(0,0,0,0.14)',
                  zIndex: 100,
                  maxHeight: '220px',
                  overflowY: 'auto'
                }}>
                  {searchResults.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleCityPick(item)}
                      style={{
                        padding: '10px 14px',
                        borderBottom: '1px solid #F3F4F6',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '0.82rem'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#F6F8F1'}
                      onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
                    >
                      <div>
                        <strong style={{ color: '#4B915C' }}>{item.city}</strong>
                        <span style={{ color: '#6B7280', marginLeft: '6px' }}>({item.state})</span>
                        <div style={{ fontSize: '0.72rem', color: '#4B915C' }}>{item.mandiHub}</div>
                      </div>
                      <MapPin size={14} color="#4B915C" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cascading 3 Selectors Box */}
            <div style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '14px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginBottom: '18px'
            }}>
              {/* 1. State Selector */}
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B915C', display: 'block', marginBottom: '4px' }}>
                  🌱 1. SELECT STATE (31 STATES / UTS)
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => onStateSelect(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(24, 27, 24, 0.14)',
                    background: '#ffffff',
                    fontSize: '0.82rem',
                    color: '#4B915C',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {statesList.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              {/* 2. City Selector */}
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B915C', display: 'block', marginBottom: '4px' }}>
                  📍 2. SELECT CITY / DISTRICT / MANDI
                </label>
                <select
                  value={location.city || ''}
                  onChange={(e) => onCitySelect(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(24, 27, 24, 0.14)',
                    background: '#ffffff',
                    fontSize: '0.82rem',
                    color: '#4B915C',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {citiesInSelectedState.map(c => (
                    <option key={c.city} value={c.city}>
                      {c.city} {c.city === 'Meerut' ? '⭐ (Default)' : ''}
                    </option>
                  ))}
                  {location.city && !citiesInSelectedState.some(c => c.city === location.city) && (
                    <option value={location.city}>
                      📍 {location.city} ({Number(location.latitude || 0).toFixed(2)}°N, {Number(location.longitude || 0).toFixed(2)}°E)
                    </option>
                  )}
                </select>
              </div>

              {/* 3. Locate Me GPS Button */}
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B915C', display: 'block', marginBottom: '4px' }}>
                  🧭 3. PINPOINT LIVE GPS
                </label>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={detecting}
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#CBEAD1',
                    color: '#1D2B20',
                    fontSize: '0.84rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 2px 8px rgba(45, 106, 62, 0.2)'
                  }}
                >
                  <Compass size={16} color="#4B915C" className={detecting ? 'animate-spin' : ''} />
                  <span>{detecting ? 'Locking GPS Coordinates...' : 'Locate Me (GPS)'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Pan-India Political & Agricultural Map */}
            <div style={{ marginBottom: '18px' }}>
              <IndiaPoliticalMap
                selectedState={selectedState}
                currentCity={currentCity}
                currentState={currentState}
                currentCoords={{ lat: location.latitude, lon: location.longitude }}
                onSelectState={(stateName) => {
                  onStateSelect(stateName);
                }}
                onSelectCity={(cityObj) => {
                  handleCityPick(cityObj);
                }}
                onMapClick={(geo) => {
                  setCustomMapPin({
                    lat: geo.lat,
                    lon: geo.lon,
                    stateName: geo.nearestState,
                  });
                  showToast(
                    `Pinned ${geo.lat.toFixed(2)}°N, ${geo.lon.toFixed(2)}°E (${geo.nearestState || currentState})`,
                    'info'
                  );
                }}
                viewMode={activeMode === 'belts' ? 'agro' : 'political'}
                maxHeight="340px"
              />
            </div>

            {/* Live GPS Lock Card */}
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '16px'
            }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: '#CBEAD1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <MapPin size={20} color="#C98A1A" />
              </div>

              <div>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#4B915C', letterSpacing: '0.04em' }}>
                  • LIVE GPS LOCK {location.latitude?.toFixed(4) || '28.6519'}° N, {location.longitude?.toFixed(4) || '77.2315'}° E
                </span>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#4B915C', marginTop: '2px' }}>
                  {currentCity}, {currentState}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#6B7280', marginTop: '2px' }}>
                  Mandi Hub: <strong>{currentMandi}</strong> • Soil: <strong>{activeAdvisory.soilType}</strong></div><div style={{ fontSize: '0.72rem', color: '#4B915C', fontWeight: 700, marginTop: '2px' }}>🌾 Agro Belt: {activeAdvisory.zoneName}
                </div>
              </div>
            </div>

            {/* Auto-Inferred Regional Soil Profile Box */}
            <div style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '16px',
              padding: '16px'
            }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4B915C', marginBottom: '12px' }}>
                Auto-Inferred Regional Soil Profile:
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    SOIL TYPE
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#4B915C', marginTop: '2px' }}>
                    {activeAdvisory.soilType}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    NATURAL pH RANGE
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#4B915C', marginTop: '2px' }}>
                    pH {activeAdvisory.phRange}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    FERTILITY INDEX
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#4B915C', marginTop: '2px' }}>
                    {activeAdvisory.fertilityRating}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    LIVE TEMPERATURE
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#4B915C', marginTop: '2px' }}>
                    {activeAdvisory.temperature}
                  </div>
                </div>
              </div>

              {/* Optional Soil Health Card override trigger */}
              <button
                type="button"
                onClick={() => setShowAdvancedOverride(!showAdvancedOverride)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#4B915C',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: 0
                }}
              >
                <span>⚙️ 🧪 Have a Soil Health Card? Enter exact values (Optional)</span>
                <ChevronRight size={13} style={{ transform: showAdvancedOverride ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              {/* Collapsible Lab Override */}
              {showAdvancedOverride && (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #E5E7EB' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '0.70rem', color: '#6B7280', fontWeight: 700 }}>Nitrogen (N)</label>
                      <input 
                        type="number" 
                        value={customParams.nitrogen} 
                        onChange={e => setCustomParams({...customParams, nitrogen: Number(e.target.value)})}
                        style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '0.78rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.70rem', color: '#6B7280', fontWeight: 700 }}>Phosphorus (P)</label>
                      <input 
                        type="number" 
                        value={customParams.phosphorus} 
                        onChange={e => setCustomParams({...customParams, phosphorus: Number(e.target.value)})}
                        style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '0.78rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.70rem', color: '#6B7280', fontWeight: 700 }}>Potassium (K)</label>
                      <input 
                        type="number" 
                        value={customParams.potassium} 
                        onChange={e => setCustomParams({...customParams, potassium: Number(e.target.value)})}
                        style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '0.78rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.70rem', color: '#6B7280', fontWeight: 700 }}>Soil pH</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={customParams.ph} 
                        onChange={e => setCustomParams({...customParams, ph: Number(e.target.value)})}
                        style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '0.78rem' }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI RECOMMENDATIONS (TOP 5 SUITABLE CROPS) */}
        <div>
          {/* Top Forest Green Banner */}
          <div style={{
            background: '#EAF6EC',
            border: '1px solid #B5DFBE',
            borderRadius: '14px',
            padding: '18px 24px',
            color: '#1D2B20',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            boxShadow: '0 1px 3px rgba(24, 27, 24, 0.05)',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4B915C', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                AI RECOMMENDATIONS GENERATED FOR:
              </div>
              <h2 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#1D2B20', margin: '4px 0 0' }}>
                {currentCity}, {currentState} ({activeAdvisory.zoneName})
              </h2>
            </div>

            <span style={{
              fontSize: '0.74rem',
              fontWeight: 800,
              background: '#CBEAD1',
              border: '1px solid #8FD19E',
              color: '#1D2B20',
              padding: '6px 14px',
              borderRadius: '8px',
              letterSpacing: '0.03em'
            }}>
              Top 5 Suitable Crops
            </span>
          </div>

          {/* 5 Recommendation Cards Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {cropsList.map((crop, idx) => (
              <div 
                key={idx}
                style={{
                  background: '#ffffff',
                  borderRadius: '20px',
                  border: '1.5px solid rgba(24, 27, 24, 0.10)',
                  padding: '24px 28px',
                  boxShadow: '0 6px 20px rgba(24, 27, 24, 0.03)',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = '#6EC081';
                  e.currentTarget.style.boxShadow = '0 10px 28px rgba(24, 27, 24, 0.06)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(24, 27, 24, 0.03)';
                }}
              >
                {/* Header Row: Rank + Crop Name + Tag vs Price + Yield */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    {/* Rank Badge */}
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: '#CBEAD1',
                      color: '#1D2B20',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '1rem'
                    }}>
                      {crop.rank}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1D221B', margin: 0 }}>
                          {crop.name}
                        </h3>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: crop.tagBg,
                          color: crop.tagColor,
                          padding: '3px 10px',
                          borderRadius: '6px',
                          border: '1px solid rgba(72, 142, 86, 0.25)'
                        }}>
                          {crop.tag}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#6B7280', marginTop: '2px' }}>
                        {crop.season}
                      </div>
                    </div>
                  </div>

                  {/* Price & Estimated Yield (Right Aligned) */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#4B915C' }}>
                      {crop.price}
                    </div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#4B5563', marginTop: '2px' }}>
                      {crop.yieldEst}
                    </div>
                  </div>
                </div>

                {/* Agronomy Advisory Box */}
                <div style={{
                  background: '#F9FAFB',
                  border: '1px solid rgba(24, 27, 24, 0.06)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  marginBottom: '14px'
                }}>
                  <Leaf size={16} color="#4B915C" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <p style={{ fontSize: '0.82rem', color: '#374151', lineHeight: 1.5, margin: 0 }}>
                    {crop.advisory}
                  </p>
                </div>

                {/* Specs / Requirements Row */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  flexWrap: 'wrap',
                  fontSize: '0.76rem',
                  color: '#4B5563',
                  fontWeight: 600
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>💧</span>
                    <span>{crop.water}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>🌱</span>
                    <span>{crop.soil}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>🧪</span>
                    <span>{crop.ph}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
