import React, { useState } from 'react';
import { 
  CloudRain, Sun, CloudSun, Wind, Droplets, Clock, AlertTriangle, 
  CheckCircle2, CheckSquare, Square, Plus, X, RefreshCw, Compass, 
  ShieldCheck, Sprout, Calendar, DollarSign, AlertCircle, Radio
} from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';

export default function WeatherCenterView() {
  const { location, detectLocation, detecting } = useLocation();
  const { showToast } = useToast();

  const [refreshing, setRefreshing] = useState(false);
  const [showAddCropModal, setShowAddCropModal] = useState(false);
  const [newCropName, setNewCropName] = useState('');
  const [newCropAcreage, setNewCropAcreage] = useState('');

  // Active monitored plots list
  const [monitoredPlots, setMonitoredPlots] = useState([
    { id: '1', name: 'Wheat (Sharbati Gold)', plot: 'Main Plot (8 Acres)' },
    { id: '2', name: 'Hybrid Organic Tomato', plot: 'Main Plot (3.5 Acres)' }
  ]);

  // Interactive Checklist completed state (track by string key)
  const [completedActions, setCompletedActions] = useState({
    'cotton-1': false,
    'cotton-2': false,
    'cotton-3': false,
    'wheat-1': false,
    'wheat-2': false,
    'wheat-3': false,
    'tomato-1': false,
    'tomato-2': false,
    'tomato-3': false,
  });

  const toggleAction = (key) => {
    setCompletedActions(prev => {
      const nextState = !prev[key];
      if (nextState) {
        showToast('Action marked as completed!', 'success');
      }
      return { ...prev, [key]: nextState };
    });
  };

  const handleRefreshSatellite = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('Satellite agromet telemetry updated to latest IMD & radar scan.', 'info');
    }, 900);
  };

  const handleAddPlot = (e) => {
    e.preventDefault();
    if (!newCropName.trim()) return;
    const newPlot = {
      id: Date.now().toString(),
      name: newCropName.trim(),
      plot: newCropAcreage ? `Field Plot (${newCropAcreage} Acres)` : 'Active Field Plot'
    };
    setMonitoredPlots(prev => [...prev, newPlot]);
    setNewCropName('');
    setNewCropAcreage('');
    setShowAddCropModal(false);
    showToast(`Added ${newPlot.name} to active monitored plots`, 'success');
  };

  const removePlot = (id) => {
    setMonitoredPlots(prev => prev.filter(p => p.id !== id));
    showToast('Plot removed from active telemetry monitoring', 'info');
  };

  // Connected station info
  const stationCity = location?.city || 'Rudrapur';
  const stationState = location?.state || 'Uttarakhand';
  const stationBelt = location?.agroZone || 'Tarai Fertile Belt';

  // 7-day meteorological forecast data
  const forecastDays = [
    { day: 'Fri', date: '2026-11-27', icon: 'sun', high: '23.1°', low: '12°', rain: '0 mm (0%)', isRainDay: false },
    { day: 'Sat', date: '2026-11-28', icon: 'cloud-sun', high: '23.6°', low: '12.9°', rain: '0 mm (0%)', isRainDay: false },
    { day: 'Sun', date: '2026-11-29', icon: 'sun', high: '23.6°', low: '14.6°', rain: '0 mm (0%)', isRainDay: false },
    { day: 'Mon', date: '2026-11-30', icon: 'rain', high: '23.3°', low: '14.1°', rain: '19.4 mm (85%)', isRainDay: true },
    { day: 'Tue', date: '2026-12-01', icon: 'sun', high: '22.6°', low: '13.3°', rain: '0 mm (0%)', isRainDay: false },
    { day: 'Wed', date: '2026-12-02', icon: 'cloud-sun', high: '21.6°', low: '12.2°', rain: '0 mm (0%)', isRainDay: false },
    { day: 'Thu', date: '2026-12-03', icon: 'sun', high: '21°', low: '12°', rain: '0 mm (0%)', isRainDay: false },
  ];

  return (
    <div className="animate-fade-in" style={{ padding: '16px 0 60px' }}>
      
      {/* 1. TOP HEADER BANNER (From Video) */}
      <div style={{
        background: '#ffffff',
        border: '1.5px solid rgba(36, 107, 67, 0.12)',
        borderRadius: '24px',
        padding: '24px 32px',
        marginBottom: '20px',
        boxShadow: '0 8px 24px rgba(36, 107, 67, 0.05)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          {/* Top telemetry pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{
              background: '#0284C7',
              color: '#ffffff',
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '3px 10px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              letterSpacing: '0.04em'
            }}>
              <Radio size={13} className="animate-pulse" />
              <span>LIVE AGROMET TELEMETRY</span>
            </span>

            <span style={{
              background: '#F0FDF4',
              color: '#246B43',
              border: '1px solid #BBF7D0',
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>📍 Connected Station: {stationCity}, {stationState} ({stationBelt})</span>
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(1.7rem, 2.8vw, 2.2rem)',
            fontWeight: 900,
            color: '#246B43',
            letterSpacing: '-0.02em',
            margin: '0 0 4px'
          }}>
            Weather Center &amp; Smart Recommendations
          </h1>

          <p style={{ fontSize: '0.88rem', color: '#4B5563', margin: 0 }}>
            Actionable meteorological early warnings synchronized with your registered plots and standing crops.
          </p>
        </div>

        {/* Action Buttons on right */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleRefreshSatellite}
            disabled={refreshing}
            style={{
              background: '#F3F4F6',
              color: '#1F2937',
              border: '1px solid #D1D5DB',
              borderRadius: '12px',
              padding: '10px 18px',
              fontSize: '0.84rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'background 0.15s ease'
            }}
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? 'Updating...' : 'Refresh Satellite'}</span>
          </button>

          <button
            type="button"
            onClick={detectLocation}
            disabled={detecting}
            style={{
              background: '#246B43',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 20px',
              fontSize: '0.84rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.20)'
            }}
          >
            <Compass size={15} color="#38A169" className={detecting ? 'animate-spin' : ''} />
            <span>{detecting ? 'Detecting...' : 'Sync GPS Location'}</span>
          </button>
        </div>
      </div>

      {/* 2. HIGH PRIORITY 4-DAY EARLY WARNING BANNER (Red Container) */}
      <div style={{
        background: '#FEF2F2',
        border: '1.5px solid #FCA5A5',
        borderRadius: '20px',
        padding: '22px 28px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        boxShadow: '0 4px 18px rgba(239, 68, 68, 0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flex: '1 1 500px' }}>
          {/* Cloud icon in rounded red square */}
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: '#EF4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.35)'
          }}>
            <CloudRain size={24} color="#ffffff" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
              <span style={{
                background: '#DC2626',
                color: '#ffffff',
                fontSize: '0.70rem',
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                letterSpacing: '0.04em'
              }}>
                <Clock size={12} />
                <span>4-DAY EARLY WARNING</span>
              </span>

              <span style={{ fontSize: '0.74rem', color: '#991B1B', fontWeight: 700 }}>
                High Reliability Radar Prediction (85% Confidence)
              </span>
            </div>

            <h2 style={{
              fontSize: 'clamp(1.2rem, 2vw, 1.45rem)',
              fontWeight: 900,
              color: '#991B1B',
              margin: '0 0 4px'
            }}>
              Rain predicted in 4 days (~19.4 mm) in {stationCity}
            </h2>

            <p style={{ fontSize: '0.84rem', color: '#7F1D1D', margin: 0 }}>
              Rainfall of <strong>~19.4 mm</strong> is arriving on <strong>Mon</strong>. Actionable protection protocols are pre-calculated for your <strong>{monitoredPlots.length} standing crops</strong> below.
            </p>
          </div>
        </div>

        {/* Action Window Card on Right */}
        <div style={{
          background: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #FCA5A5',
          padding: '14px 22px',
          textAlign: 'center',
          boxShadow: '0 2px 10px rgba(239, 68, 68, 0.08)',
          minWidth: '200px'
        }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#DC2626', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            ACTION WINDOW
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#111827', margin: '2px 0' }}>
            48 Hours Left
          </div>
          <div style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 600 }}>
            Complete foliar sprays before Sunday
          </div>
        </div>
      </div>

      {/* 3. ACTIVE MONITORED PLOTS STRIP */}
      <div style={{
        background: '#ffffff',
        border: '1.5px solid rgba(36, 107, 67, 0.10)',
        borderRadius: '16px',
        padding: '14px 24px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.80rem', fontWeight: 800, color: '#246B43' }}>
            <Sprout size={16} color="#38A169" />
            <span>ACTIVE MONITORED PLOTS ({monitoredPlots.length}):</span>
          </div>

          {monitoredPlots.map(plot => (
            <div
              key={plot.id}
              style={{
                background: '#F9FAFB',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                padding: '5px 12px',
                fontSize: '0.78rem',
                color: '#1F2937',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span><strong>{plot.name}</strong> <span style={{ color: '#6B7280' }}>({plot.plot})</span></span>
              <button
                type="button"
                onClick={() => removePlot(plot.id)}
                title="Remove plot"
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#9CA3AF',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        {/* Add Standing Crop Button */}
        <button
          type="button"
          onClick={() => setShowAddCropModal(true)}
          style={{
            background: '#F0FDF4',
            color: '#246B43',
            border: '1px solid #BBF7D0',
            borderRadius: '10px',
            padding: '7px 14px',
            fontSize: '0.78rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Plus size={14} color="#246B43" />
          <span>Add Standing Crop</span>
        </button>
      </div>

      {/* 4. THREE CRITICAL ACTION WINDOW CARDS (Matching Clip) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        
        {/* Card 1: Chemical Spray Window */}
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #38A169',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(56, 161, 105, 0.08)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4B5563', letterSpacing: '0.06em' }}>
              CHEMICAL SPRAY WINDOW
            </span>
            <span style={{
              background: '#F2FAF4',
              color: '#237448',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              border: '1px solid #B7E4C7'
            }}>
              SAFE TODAY
            </span>
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111827', margin: '0 0 8px' }}>
            Safe for Insecticide &amp; Bio-Spray
          </h3>

          <p style={{ fontSize: '0.82rem', color: '#4B5563', margin: 0, lineHeight: 1.55 }}>
            Wind is calm (0.9 km/h) with 0% spray drift hazard today in {stationCity}. Complete all scheduled insecticide/bio-sprays before Sunday to allow full absorption before rain arrives in 4 days.
          </p>
        </div>

        {/* Card 2: Irrigation Schedule */}
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #0284C7',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(2, 132, 199, 0.08)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0369A1', letterSpacing: '0.06em' }}>
              IRRIGATION SCHEDULE
            </span>
            <span style={{
              background: '#E0F2FE',
              color: '#0369A1',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              border: '1px solid #BAE6FD'
            }}>
              POSTPONE
            </span>
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111827', margin: '0 0 8px' }}>
            Delay Tube-Well Pumping
          </h3>

          <p style={{ fontSize: '0.82rem', color: '#4B5563', margin: 0, lineHeight: 1.55 }}>
            Upcoming natural precipitation (~19.4 mm) in 4 days will sufficiently saturate soil profiles. Delaying tube-well pumping saves electricity and ~₹1,400 per acre in diesel/power expenditure.
          </p>
        </div>

        {/* Card 3: Crop Drying & Harvest */}
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #F59E0B',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(245, 158, 11, 0.08)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#B45309', letterSpacing: '0.06em' }}>
              CROP DRYING &amp; HARVEST
            </span>
            <span style={{
              background: '#FEF3C7',
              color: '#92400E',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              border: '1px solid #FDE68A'
            }}>
              ACTIVE WINDOW
            </span>
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111827', margin: '0 0 8px' }}>
            Dry Harvested Grain Today
          </h3>

          <p style={{ fontSize: '0.82rem', color: '#4B5563', margin: 0, lineHeight: 1.55 }}>
            Solar insolation is strong today with 6.5+ hours of clear sunshine. Expedite drying harvested grain/oilseeds to the safe 12% moisture threshold before rains arrive.
          </p>
        </div>
      </div>

      {/* 5. LIVE WEATHER CONNECTIONS TO YOUR STANDING CROPS */}
      <div style={{ marginBottom: '32px' }}>
        
        {/* Section Title Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px'
        }}>
          <div>
            <h2 style={{
              fontSize: '1.4rem',
              fontWeight: 900,
              color: '#111827',
              letterSpacing: '-0.01em',
              margin: '0 0 4px'
            }}>
              Live Weather Connections to Your Standing Crops
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#4B5563', margin: 0 }}>
              Automated actionable preventive recommendations based on upcoming weather changes:
            </p>
          </div>

          <span style={{
            background: '#F2FAF4',
            color: '#246B43',
            border: '1px solid #B7E4C7',
            borderRadius: '999px',
            padding: '4px 12px',
            fontSize: '0.72rem',
            fontWeight: 800
          }}>
            ICAR &amp; CIBRC Agronomic Protocols
          </span>
        </div>

        {/* Container for the 3 Standing Crop Action Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Card 1: Cotton (Bt) */}
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1.5px solid #FCA5A5',
            padding: '24px 28px',
            boxShadow: '0 4px 18px rgba(0,0,0,0.03)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#FEE2E2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Sprout size={18} color="#DC2626" />
                </div>
                <strong style={{ fontSize: '0.98rem', color: '#DC2626' }}>
                  Cotton (Bt) • Flowering / Boll Formation
                </strong>
                <span style={{
                  background: '#FEE2E2',
                  color: '#991B1B',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}>
                  CRITICAL ACTION REQUIRED
                </span>
                <span style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 600 }}>
                  ⏰ Lead Time: 4 Days
                </span>
              </div>

              <div style={{
                background: '#F2FAF4',
                color: '#237448',
                border: '1px solid #B7E4C7',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '0.72rem',
                fontWeight: 700
              }}>
                💰 Prevents 20-30% boll loss and avoids ~₹1,800/acre in wasted pesticide spend.
              </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#111827', margin: '0 0 6px' }}>
              Rain in 4 Days (19.4 mm): Cotton at Risk of Boll Rot &amp; Chemical Wash-off
            </h3>

            <p style={{ fontSize: '0.84rem', color: '#4B5563', margin: '0 0 16px', lineHeight: 1.55 }}>
              Meteorological models forecast ~19.4 mm rainfall in {stationCity} in 4 days. Cotton in flowering and boll formation stage is highly vulnerable to pollen wash-off, boll shedding, and fungal boll rot (Fusarium/Aspergillus).
            </p>

            {/* Checklist Box */}
            <div style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '14px',
              padding: '16px 20px'
            }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#111827', marginBottom: '10px' }}>
                Recommended Farmer Action Checklist (Tick when completed):
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'cotton-1', text: 'Postpone scheduled foliar pesticide/fungicide sprays immediately to prevent 100% chemical runoff.' },
                  { id: 'cotton-2', text: 'Open and deepen field drainage furrows today to prevent water stagnation around cotton root zones.' },
                  { id: 'cotton-3', text: 'Keep Copper Oxychloride (2.5 g/L) or Trichoderma ready for protective application 24h after rain.' }
                ].map(item => (
                  <label
                    key={item.id}
                    onClick={() => toggleAction(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      fontSize: '0.82rem',
                      color: completedActions[item.id] ? '#237448' : '#374151',
                      cursor: 'pointer',
                      textDecoration: completedActions[item.id] ? 'line-through' : 'none'
                    }}
                  >
                    {completedActions[item.id] ? (
                      <CheckSquare size={17} color="#38A169" style={{ flexShrink: 0, marginTop: '2px' }} />
                    ) : (
                      <Square size={17} color="#9CA3AF" style={{ flexShrink: 0, marginTop: '2px' }} />
                    )}
                    <span>{item.text}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Wheat (Sharbati HD-3226) */}
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1.5px solid #7DD3FC',
            padding: '24px 28px',
            boxShadow: '0 4px 18px rgba(0,0,0,0.03)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#E0F2FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Sprout size={18} color="#0284C7" />
                </div>
                <strong style={{ fontSize: '0.98rem', color: '#0369A1' }}>
                  Wheat (Sharbati HD-3226) • Tillering Stage
                </strong>
                <span style={{
                  background: '#E0F2FE',
                  color: '#0369A1',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}>
                  SAVINGS OPPORTUNITY
                </span>
                <span style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 600 }}>
                  ⏰ Lead Time: 4 Days
                </span>
              </div>

              <div style={{
                background: '#F2FAF4',
                color: '#237448',
                border: '1px solid #B7E4C7',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '0.72rem',
                fontWeight: 700
              }}>
                💰 Saves ₹1,200 - ₹1,600 per acre in tube-well pumping &amp; electricity costs.
              </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#111827', margin: '0 0 6px' }}>
              Postpone Scheduled Irrigation: Natural Rainfall Arriving in 4 Days
            </h3>

            <p style={{ fontSize: '0.84rem', color: '#4B5563', margin: '0 0 16px', lineHeight: 1.55 }}>
              Upcoming natural rainfall (~19.4 mm) in 4 days will sufficiently saturate root zones for vegetative wheat in {stationCity} without artificial pumping.
            </p>

            {/* Checklist Box */}
            <div style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '14px',
              padding: '16px 20px'
            }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#111827', marginBottom: '10px' }}>
                Recommended Farmer Action Checklist (Tick when completed):
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'wheat-1', text: 'Save tube-well electricity and diesel pumping expenses by postponing scheduled 2nd irrigation by 5-6 days.' },
                  { id: 'wheat-2', text: 'Apply top-dressing Urea (45 kg/acre) 24 hours prior to rain so moisture dissolves nutrients directly into root zones.' },
                  { id: 'wheat-3', text: 'Ensure field drainage outlets are unobstructed to prevent standing water in heavy clay patches.' }
                ].map(item => (
                  <label
                    key={item.id}
                    onClick={() => toggleAction(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      fontSize: '0.82rem',
                      color: completedActions[item.id] ? '#237448' : '#374151',
                      cursor: 'pointer',
                      textDecoration: completedActions[item.id] ? 'line-through' : 'none'
                    }}
                  >
                    {completedActions[item.id] ? (
                      <CheckSquare size={17} color="#38A169" style={{ flexShrink: 0, marginTop: '2px' }} />
                    ) : (
                      <Square size={17} color="#9CA3AF" style={{ flexShrink: 0, marginTop: '2px' }} />
                    )}
                    <span>{item.text}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Hybrid Tomato */}
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1.5px solid #FCD34D',
            padding: '24px 28px',
            boxShadow: '0 4px 18px rgba(0,0,0,0.03)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Sprout size={18} color="#D97706" />
                </div>
                <strong style={{ fontSize: '0.98rem', color: '#B45309' }}>
                  Hybrid Tomato • Fruiting &amp; Ripening
                </strong>
                <span style={{
                  background: '#FEF3C7',
                  color: '#92400E',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}>
                  MONITORING &amp; ACTION
                </span>
                <span style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 600 }}>
                  ⏰ Lead Time: 4 Days
                </span>
              </div>

              <div style={{
                background: '#F2FAF4',
                color: '#237448',
                border: '1px solid #B7E4C7',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '0.72rem',
                fontWeight: 700
              }}>
                💰 Prevents up to 35% crop downgrade from skin rupture and fruit rot.
              </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#111827', margin: '0 0 6px' }}>
              High Canopy Humidity &amp; Rain in 4 Days: Early Blight &amp; Fruit Rot Alert
            </h3>

            <p style={{ fontSize: '0.84rem', color: '#4B5563', margin: '0 0 16px', lineHeight: 1.55 }}>
              High canopy moisture with moderate temperatures (14.5°C) creates ideal conditions for Alternaria early blight lesions and fruit cracking on ripening tomatoes in {stationCity}.
            </p>

            {/* Checklist Box */}
            <div style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '14px',
              padding: '16px 20px'
            }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#111827', marginBottom: '10px' }}>
                Recommended Farmer Action Checklist (Tick when completed):
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'tomato-1', text: 'Stake and tie heavy tomato vines to ensure fruit bunches do not touch moist soil beds.' },
                  { id: 'tomato-2', text: 'Harvest all mature and breaker-stage tomatoes today before the downpour to prevent fruit cracking.' },
                  { id: 'tomato-3', text: 'Apply preventive bio-fungicide (Trichoderma viride or Mancozeb) within 48 hours before downpour.' }
                ].map(item => (
                  <label
                    key={item.id}
                    onClick={() => toggleAction(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      fontSize: '0.82rem',
                      color: completedActions[item.id] ? '#237448' : '#374151',
                      cursor: 'pointer',
                      textDecoration: completedActions[item.id] ? 'line-through' : 'none'
                    }}
                  >
                    {completedActions[item.id] ? (
                      <CheckSquare size={17} color="#38A169" style={{ flexShrink: 0, marginTop: '2px' }} />
                    ) : (
                      <Square size={17} color="#9CA3AF" style={{ flexShrink: 0, marginTop: '2px' }} />
                    )}
                    <span>{item.text}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6. 7-DAY METEOROLOGICAL TIMELINE (From Clip) */}
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        border: '1.5px solid rgba(36, 107, 67, 0.12)',
        padding: '24px 28px',
        boxShadow: '0 4px 18px rgba(0,0,0,0.03)'
      }}>
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111827', margin: '0 0 4px' }}>
            7-Day Meteorological Timeline for {stationCity}
          </h3>
          <p style={{ fontSize: '0.80rem', color: '#6B7280', margin: 0 }}>
            Notice the precipitation arrival on Day 4 (Mon):
          </p>
        </div>

        {/* 7 Day Cards Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '12px'
        }}>
          {forecastDays.map((f, idx) => (
            <div
              key={idx}
              style={{
                position: 'relative',
                background: f.isRainDay ? '#FEF2F2' : '#F9FAFB',
                border: f.isRainDay ? '1.8px solid #DC2626' : '1px solid #E5E7EB',
                borderRadius: '16px',
                padding: '18px 12px 14px',
                textAlign: 'center',
                boxShadow: f.isRainDay ? '0 4px 14px rgba(220, 38, 38, 0.15)' : 'none',
                transition: 'transform 0.15s ease'
              }}
            >
              {/* Rain Day Tag Pinned to Card Top */}
              {f.isRainDay && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: '#DC2626',
                  color: '#ffffff',
                  fontSize: '0.62rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px'
                }}>
                  <span>🚨 RAIN DAY</span>
                </div>
              )}

              <div style={{
                fontSize: '0.90rem',
                fontWeight: 900,
                color: f.isRainDay ? '#991B1B' : '#111827',
                marginBottom: '2px'
              }}>
                {f.day}
              </div>

              <div style={{ fontSize: '0.66rem', color: '#6B7280', marginBottom: '10px' }}>
                {f.date}
              </div>

              {/* Weather Icon */}
              <div style={{
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '10px'
              }}>
                {f.icon === 'rain' && <CloudRain size={28} color="#0284C7" className="animate-bounce" />}
                {f.icon === 'sun' && <Sun size={28} color="#F59E0B" />}
                {f.icon === 'cloud-sun' && <CloudSun size={28} color="#D97706" />}
              </div>

              {/* Temperatures */}
              <div style={{
                fontSize: '0.92rem',
                fontWeight: 900,
                color: f.isRainDay ? '#991B1B' : '#111827',
                marginBottom: '4px'
              }}>
                {f.high} / {f.low}
              </div>

              {/* Rainfall volume & probability */}
              <div style={{
                fontSize: '0.74rem',
                fontWeight: f.isRainDay ? 900 : 600,
                color: f.isRainDay ? '#DC2626' : '#6B7280'
              }}>
                {f.rain}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QUICK ADD STANDING CROP MODAL */}
      {showAddCropModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid rgba(36, 107, 67, 0.15)',
            padding: '24px 28px',
            width: '100%',
            maxWidth: '420px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#246B43', margin: 0 }}>
                🌱 Add Standing Crop Plot
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCropModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1.1rem', color: '#6B7280' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPlot}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: '4px' }}>
                  Crop Variety Name:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mustard (Pusa Bold) or Cotton (Bt)"
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    fontSize: '0.84rem',
                    outline: 'none',
                    color: '#246B43',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: '4px' }}>
                  Plot Size (Acres):
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 5"
                  value={newCropAcreage}
                  onChange={(e) => setNewCropAcreage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    fontSize: '0.84rem',
                    outline: 'none',
                    color: '#246B43',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowAddCropModal(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    background: '#F3F4F6',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#246B43',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  Save &amp; Monitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
