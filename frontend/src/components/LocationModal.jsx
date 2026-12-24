import React, { useState } from 'react';
import { 
  X, MapPin, Navigation, Check, Search, Compass, 
  ChevronDown, CloudRain, CheckCircle2, Sparkles, Building2
} from 'lucide-react';
import { useLocation, latLonToMapCoords, INDIAN_CITIES_DATABASE } from '../context/LocationContext';
import IndiaPoliticalMap from './IndiaPoliticalMap';

export default function LocationModal() {
  const { 
    location, 
    detecting, 
    errorMsg, 
    detectLocation, 
    setManualRegion, 
    setCustomMapPin,
    showLocationModal, 
    setShowLocationModal,
    statesList,
    selectedState,
    citiesInSelectedState,
    handleStateChange,
    handleCityChange,
    searchIndianLocations
  } = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  if (!showLocationModal) return null;

  const searchResults = searchQuery.trim() ? searchIndianLocations(searchQuery) : [];

  // Key Indian benchmark cities to display clearly on the interactive pinpoint map
  const DISPLAY_CITIES_ON_MAP = [
    { name: 'Meerut', lat: 28.9845, lon: 77.7064, state: 'UP', isSpecial: true },
    { name: 'Delhi', lat: 28.6139, lon: 77.2090, state: 'NCR' },
    { name: 'Ludhiana', lat: 30.9010, lon: 75.8573, state: 'PB' },
    { name: 'Anand', lat: 22.5645, lon: 72.9289, state: 'GJ' },
    { name: 'Surat', lat: 21.1702, lon: 72.8311, state: 'GJ' },
    { name: 'Jaipur', lat: 26.9124, lon: 75.7873, state: 'RJ' },
    { name: 'Indore', lat: 22.7196, lon: 75.8577, state: 'MP' },
    { name: 'Pune', lat: 18.5204, lon: 73.8567, state: 'MH' },
    { name: 'Nagpur', lat: 21.1458, lon: 79.0882, state: 'MH' },
    { name: 'Varanasi', lat: 25.3176, lon: 82.9739, state: 'UP' },
    { name: 'Patna', lat: 25.5941, lon: 85.1376, state: 'BR' },
    { name: 'Hyderabad', lat: 17.3850, lon: 78.4867, state: 'TS' },
    { name: 'Bengaluru', lat: 12.9716, lon: 77.5946, state: 'KA' },
    { name: 'Coimbatore', lat: 11.0168, lon: 76.9558, state: 'TN' },
    { name: 'Kolkata', lat: 22.5726, lon: 88.3639, state: 'WB' },
    { name: 'Guwahati', lat: 26.1445, lon: 91.7362, state: 'AS' },
    { name: 'Bhubaneswar', lat: 20.2961, lon: 85.8245, state: 'OD' }
  ];

  // Active pinpoint SVG coordinate
  const currentPin = latLonToMapCoords(location.latitude, location.longitude);

  const handleCityPick = (cityObj) => {
    setManualRegion(cityObj);
    setSearchQuery('');
    setIsSearching(false);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(45, 106, 62, 0.65)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2200,
      padding: '16px',
      animation: 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
    }}>
      <div 
        className="glass-card" 
        style={{
          maxWidth: '820px',
          width: '100%',
          background: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(45, 106, 62, 0.35)',
          border: '1px solid rgba(24, 27, 24, 0.10)',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'scaleIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          background: '#EAF6EC',
          borderBottom: '1px solid #C6E3CB',
          color: '#1D2B20',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: '#FDF3D7',
              border: '1px solid #E9C46A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <MapPin size={22} color="#B45309" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: 0, color: '#1D221B' }}>
                Indian Pinpoint Location & Telemetry Hub
              </h3>
              <p style={{ fontSize: '0.74rem', color: '#9A6309', margin: '3px 0 0', fontWeight: 600 }}>
                Rapido-style search, State & City dropdowns, or live GPS pinpointing across India
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowLocationModal(false)}
            style={{
              background: '#FFFFFF',
              border: '1px solid #C6E3CB',
              color: '#1D221B',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          {/* 1. Fast Rapido-Style Search Bar with Auto-Complete */}
          <div style={{ position: 'relative' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#F6F8F1',
              border: '1.5px solid rgba(24, 27, 24, 0.14)',
              borderRadius: '14px',
              padding: '10px 16px',
              boxShadow: '0 2px 8px rgba(24, 27, 24, 0.03)'
            }}>
              <Search size={18} color="#4B915C" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearching(true);
                }}
                onFocus={() => setIsSearching(true)}
                placeholder="Search Indian city, district or mandi (e.g., Meerut, Anand, Ludhiana, Pune, Varanasi)..."
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  width: '100%',
                  color: '#4B915C'
                }}
              />
              {searchQuery && (
                <X 
                  size={16} 
                  color="#374151" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => { setSearchQuery(''); setIsSearching(false); }} 
                />
              )}
            </div>

            {/* Live Autocomplete Dropdown */}
            {isSearching && searchQuery.trim() && (
              <div style={{
                position: 'absolute',
                top: '52px',
                left: 0,
                right: 0,
                background: '#ffffff',
                border: '1px solid rgba(24, 27, 24, 0.12)',
                borderRadius: '14px',
                boxShadow: '0 16px 40px rgba(45, 106, 62, 0.16)',
                maxHeight: '260px',
                overflowY: 'auto',
                zIndex: 100,
                padding: '6px'
              }}>
                {searchResults.length === 0 ? (
                  <div style={{ padding: '14px', textAlign: 'center', fontSize: '0.82rem', color: '#374151' }}>
                    No matching Indian agricultural cities found for "{searchQuery}". Try selecting from dropdowns below.
                  </div>
                ) : (
                  searchResults.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleCityPick(item)}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(72, 142, 86, 0.08)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <MapPin size={16} color="#4B915C" />
                        <div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#4B915C' }}>
                            {item.city}, {item.state}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#374151' }}>
                            {item.mandiHub} • {item.agroZone}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.7rem', color: '#4B915C', fontWeight: 700 }}>
                        Select & Pin 📍
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* 2. State & City Synchronized Dropdowns + Auto-Detect GPS Button */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '12px',
            alignItems: 'center'
          }}>
            {/* State Dropdown */}
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4B915C', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '6px' }}>
                1. Select Indian State
              </label>
              <select
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid rgba(24, 27, 24, 0.14)',
                  background: '#ffffff',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: '#4B915C',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {statesList.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* City Dropdown */}
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4B915C', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '6px' }}>
                2. Select City / District
              </label>
              <select
                value={location.city || location.district}
                onChange={(e) => handleCityChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid rgba(24, 27, 24, 0.14)',
                  background: '#ffffff',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: '#4B915C',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {citiesInSelectedState.map(c => (
                  <option key={c.city} value={c.city}>
                    {c.city} ({c.district !== c.city ? `${c.district} Dist.` : 'District'})
                  </option>
                ))}
                {(location.city || location.district) &&
                  !citiesInSelectedState.some(c => c.city === (location.city || location.district)) && (
                  <option value={location.city || location.district}>
                    📍 {location.city || location.district} ({Number(location.latitude || 0).toFixed(2)}°N, {Number(location.longitude || 0).toFixed(2)}°E)
                  </option>
                )}
              </select>
            </div>

            {/* Auto-Detect Live GPS Button */}
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4B915C', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '6px' }}>
                3. Live GPS Auto-Fix
              </label>
              <button
                type="button"
                onClick={detectLocation}
                disabled={detecting}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#CBEAD1',
                  color: '#1D2B20',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: detecting ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 8px rgba(30, 27, 24, 0.2)'
                }}
              >
                <Navigation size={14} className={detecting ? 'animate-spin' : ''} />
                <span>{detecting ? 'Fixing GPS...' : 'Auto-Detect via GPS'}</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              fontSize: '0.76rem'
            }}>
              {errorMsg}
            </div>
          )}

          {/* 3. Interactive Map of India with Clear City Labels & Glowing Pinpoint */}
          <div style={{
            background: 'linear-gradient(180deg, #F6F8F1 0%, #E6EFE2 100%)',
            border: '1px solid rgba(24, 27, 24, 0.09)',
            borderRadius: '16px',
            padding: '16px',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Compass size={16} color="#4B915C" />
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4B915C' }}>
                  Interactive India City Pinpoint Map
                </span>
                <span style={{ fontSize: '0.72rem', color: '#374151' }}>
                  (Tap any city to pin)
                </span>
              </div>
              <div style={{
                background: '#ffffff',
                border: '1px solid rgba(24, 27, 24, 0.10)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#4B915C'
              }}>
                📍 Pinned: {location.city || location.district}, {location.state}
              </div>
            </div>

            <div style={{ width: '100%', padding: '4px' }}>
              <IndiaPoliticalMap
                selectedState={selectedState}
                currentCity={location.city}
                currentState={location.state}
                currentCoords={{ lat: location.latitude, lon: location.longitude }}
                onSelectState={(st) => handleStateChange(st)}
                onSelectCity={(c) => handleCityPick(c)}
                onMapClick={(geo) => {
                  setCustomMapPin({
                    lat: geo.lat,
                    lon: geo.lon,
                    stateName: geo.nearestState,
                  });
                }}
                viewMode="political"
                maxHeight="280px"
                showControls={false}
              />
            </div>
          </div>

          {/* 4. Connected Farmer Location & Proactive Weather Preview Card */}
          <div style={{
            background: '#ffffff',
            border: '1.5px solid #6EC081',
            borderRadius: '16px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  background: 'rgba(72, 142, 86, 0.12)',
                  color: '#EF4444',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontSize: '0.68rem',
                  fontWeight: 800
                }}>
                  {location.isGps ? '● GPS PINNED' : '● ACTIVE TELEMETRY REGION'}
                </span>
                <span style={{ fontSize: '0.76rem', color: '#374151' }}>
                  {location.latitude.toFixed(4)}° N, {location.longitude.toFixed(4)}° E
                </span>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#4B915C', marginTop: '4px' }}>
                {location.city || location.district}, {location.state}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#374151', marginTop: '2px' }}>
                Agro Zone: <strong>{location.agroZone}</strong> • Mandi: <strong>{location.mandiHub || 'APMC Yard'}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowLocationModal(false)}
              style={{
                background: '#CBEAD1',
                color: '#1D2B20',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '12px',
                fontWeight: 800,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(45, 106, 62, 0.25)'
              }}
            >
              <CheckCircle2 size={16} color="#C98A1A" />
              Confirm & Set Location
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
