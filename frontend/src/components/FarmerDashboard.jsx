import React, { useState, useEffect } from 'react';
import { 
  Activity, CloudSun, TrendingUp, AlertTriangle, ShieldCheck, 
  MapPin, Leaf, DollarSign, Calendar, ArrowRight, Zap, RefreshCw, ChevronRight,
  CloudRain, Sparkles, Plus, Layers, ShoppingBag, Package, CheckCircle2,
  FileText, ExternalLink, Info, Check, ShieldAlert, Camera
} from 'lucide-react';
import { api } from '../api';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useLocation } from '../context/LocationContext';
import LocationModal from './LocationModal';
import WavyProgressLoader from './WavyProgressLoader';

export default function FarmerDashboard({ onNavigate }) {
  const { t, greeting } = useLanguage();
  const { showToast } = useToast();
  const { location, detectGPS, isDetectingGPS } = useLocation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, [location.city, location.latitude, location.longitude]);

  const loadDashboard = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.getDecisionSupport(
        location.latitude,
        location.longitude,
        location.city || location.district || 'Delhi'
      );
      setData(res);
      if (isManual) {
        showToast(t('dashboard.refreshed', 'Agronomic telemetry & live signal stream updated'), 'success');
      }
    } catch (err) {
      console.error(err);
      if (isManual) {
        showToast(t('dashboard.refreshError', 'Failed to update signals. Check network connection.'), 'error');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handlePrepareListing = (cropName = 'Wheat (Sharbati HD-3226)') => {
    const prefill = {
      product_name: cropName,
      category: cropName.toLowerCase().includes('tomato') ? 'Vegetables' : 'Cereals',
      available_quantity: 180,
      unit: 'quintal',
      harvest_date: '2026-12-08',
      location: location.city ? `${location.city}, ${location.state}` : 'Meerut, Uttar Pradesh',
      region: location.agroZone || 'Upper Gangetic Plain (Zone V)',
      description: `Advance pre-harvest listing for ${cropName}. Projected harvest date in ~12 days. Pre-book wholesale orders now!`
    };
    try {
      localStorage.setItem('agriwise_prefill_listing', JSON.stringify(prefill));
    } catch {
      // ignore
    }
    showToast(`Opening marketplace listing creator for ${cropName}`, 'info');
    onNavigate('create-product');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ maxWidth: '460px', width: '100%', textAlign: 'center', padding: '32px' }}>
          <WavyProgressLoader text={t('dashboard.loadingIntel', 'Synthesizing Bharat Agri-Stack & Field Intelligence...')} />
        </div>
      </div>
    );
  }

  const metrics = data?.summary_metrics || {};
  const signals = data?.signals || [];
  const currentCity = location.city || 'Delhi';
  const currentZone = location.agroZone || 'Upper Gangetic / NCR Hub';

  return (
    <div className="animate-fade-in" style={{ padding: '12px 0 60px' }}>
      
      {/* 1. TOP WELCOME & TELEMETRY HEADER BANNER */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E4DDD0',
        borderTop: '4px solid #6EC081',
        borderRadius: '12px',
        padding: '24px 28px',
        marginBottom: '18px',
        boxShadow: '0 1px 3px rgba(29, 34, 27, 0.05)',
        position: 'relative'
      }}>
        {/* Top Metadata Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span style={{
            background: '#E7F2E9',
            border: '1px solid #CCE2D0',
            color: '#4B915C',
            fontSize: '0.73rem',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            letterSpacing: '0.02em'
          }}>
            <ShieldCheck size={14} color="#4B915C" />
            <span>Agri-Stack ID: KID-2026-GJ-0002</span>
          </span>

          <span 
            onClick={() => setShowLocationModal(true)}
            style={{
              background: '#FBF0D6',
              border: '1px solid #EAD094',
              color: '#7C4A27',
              fontSize: '0.73rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '6px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <MapPin size={13} color="#C68314" />
            <span>{currentCity}, {location.state || 'Delhi'} ({currentZone})</span>
          </span>

          <span style={{
            background: '#F5EAE0',
            border: '1px solid #DFC8B4',
            color: '#7C4A27',
            fontSize: '0.73rem',
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#CBEAD1' }}></span>
            <span>Telemetry Synced</span>
          </span>
        </div>

        {/* Heading */}
        <h1 style={{
          fontSize: 'clamp(1.6rem, 2.6vw, 2.05rem)',
          fontWeight: 800,
          color: '#1D221B',
          letterSpacing: '-0.02em',
          marginBottom: '6px'
        }}>
          Welcome back, Ramesh Patel
        </h1>

        <p style={{
          fontSize: '0.90rem',
          color: '#4D5348',
          maxWidth: '780px',
          lineHeight: 1.55,
          marginBottom: '20px'
        }}>
          Field operations overview: standing crop health, weather advisories, and regional mandi demand.
        </p>

        {/* Action Buttons Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            type="button"
            onClick={detectGPS}
            disabled={isDetectingGPS}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: '#ffffff',
              border: '1px solid #D8CEBC',
              color: '#1D221B',
              cursor: 'pointer'
            }}
          >
            <MapPin size={15} color="#4B915C" />
            <span>{isDetectingGPS ? 'Detecting GPS...' : 'Sync GPS'}</span>
          </button>

          <button 
            type="button"
            onClick={() => onNavigate('create-product')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: 700,
              background: '#CBEAD1',
              border: '1px solid #8FD19E',
              color: '#1D2B20',
              cursor: 'pointer'
            }}
          >
            <Plus size={15} color="#1D2B20" strokeWidth={2.5} />
            <span>Add Produce Listing</span>
          </button>

          <button 
            type="button"
            onClick={() => onNavigate('crops-recommend')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: '#C68314',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer'
            }}
          >
            <Leaf size={15} color="#ffffff" />
            <span>Crop Advisory</span>
          </button>

          <button 
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: '#F5EAE0',
              border: '1px solid #DFC8B4',
              color: '#7C4A27',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={14} color="#7C4A27" className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? 'Updating...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* 2. EXECUTIVE FARM BRIEFING */}
      <div style={{
        background: '#EAF6EC',
        borderRadius: '12px',
        padding: '18px 22px',
        marginBottom: '20px',
        color: '#1D2B20',
        border: '1px solid #CBEAD1',
        borderLeft: '5px solid #C68314',
        boxShadow: '0 1px 3px rgba(29, 34, 27, 0.05)',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} color="#4B915C" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#2B5B37' }}>
              Field Operations Briefing
            </span>
          </div>

          <span style={{
            fontSize: '0.70rem',
            fontWeight: 700,
            background: '#FBF0D6',
            color: '#7C4A27',
            border: '1px solid #EAD094',
            padding: '2px 9px',
            borderRadius: '6px'
          }}>
            Updated Today
          </span>
        </div>

        <p style={{
          fontSize: '0.88rem',
          lineHeight: 1.6,
          color: '#253828',
          margin: 0
        }}>
          <strong>Active Farm Status:</strong> 2 monitored holdings (<strong>8.0 Acres Sharbati Wheat</strong> &amp; <strong>2.5 Acres Hybrid Tomato</strong>) in {currentCity}. Wheat harvest window opens in <strong>~12 days</strong> with mandi rates trending <strong>+8.4% above MSP</strong>. <strong>Weather Note:</strong> Rain predicted in 4 days (~19.4 mm) — defer irrigation and finish foliar sprays beforehand.
        </p>
      </div>

      {/* 3. FOUR CORE METRICS ROW (Distinct Agricultural Domain Accents) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '14px',
        marginBottom: '24px'
      }}>
        {/* Metric 1: Monitored Holdings (Crop Leaf Green) */}
        <div 
          onClick={() => onNavigate('farms')}
          style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '18px 20px',
            border: '1px solid #E4DDD0',
            borderTop: '3px solid #6EC081',
            boxShadow: '0 1px 2px rgba(29, 34, 27, 0.04)',
            cursor: 'pointer',
            transition: 'border-color 0.16s ease'
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = '#6EC081'; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = '#E4DDD0'; e.currentTarget.style.borderTopColor = '#6EC081'; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4B915C', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Monitored Holdings
            </span>
            <div style={{ width: '30px', height: '30px', borderRadius: '7px', background: '#E7F2E9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Leaf size={15} color="#4B915C" />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#1D221B' }}>
            10.5 <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#767A6E' }}>Acres</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#4D5348', marginTop: '6px' }}>
            2 Active Plots • Deep Alluvial Loam (pH 7.4)
          </p>
        </div>

        {/* Metric 2: Standing Crops (Harvest Wheat Gold) */}
        <div 
          onClick={() => onNavigate('farms')}
          style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '18px 20px',
            border: '1px solid #E4DDD0',
            borderTop: '3px solid #C68314',
            boxShadow: '0 1px 2px rgba(29, 34, 27, 0.04)',
            cursor: 'pointer',
            transition: 'border-color 0.16s ease'
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = '#C68314'; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = '#E4DDD0'; e.currentTarget.style.borderTopColor = '#C68314'; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9E650B', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Standing Crops
            </span>
            <div style={{ width: '30px', height: '30px', borderRadius: '7px', background: '#FBF0D6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={15} color="#C68314" />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#1D221B' }}>
            3 <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#767A6E' }}>Varieties</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#4D5348', marginTop: '6px' }}>
            Wheat, Tomato &amp; Cotton • 98% Normal Canopy
          </p>
        </div>

        {/* Metric 3: Weather Radar (Canal Sky Blue) */}
        <div 
          onClick={() => onNavigate('weather')}
          style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '18px 20px',
            border: '1px solid #E4DDD0',
            borderTop: '3px solid #1E6B99',
            boxShadow: '0 1px 2px rgba(29, 34, 27, 0.04)',
            cursor: 'pointer',
            transition: 'border-color 0.16s ease'
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = '#1E6B99'; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = '#E4DDD0'; e.currentTarget.style.borderTopColor = '#1E6B99'; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#1E6B99', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Weather Forecast (4-Day Rain)
            </span>
            <div style={{ width: '30px', height: '30px', borderRadius: '7px', background: '#E6F2F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CloudSun size={15} color="#1E6B99" />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#1D221B' }}>
            15.1°C <span style={{ fontSize: '0.88rem', color: '#C53030', fontWeight: 700 }}>Rain in 4 Days</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#4D5348', marginTop: '6px' }}>
            {currentCity}: 19.4 mm on Tuesday • Spray Window Safe Today
          </p>
        </div>

        {/* Metric 4: Live Mandi Corridor (Fertile Terracotta Soil) */}
        <div 
          onClick={() => onNavigate('market')}
          style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '18px 20px',
            border: '1px solid #E4DDD0',
            borderTop: '3px solid #7C4A27',
            boxShadow: '0 1px 2px rgba(29, 34, 27, 0.04)',
            cursor: 'pointer',
            transition: 'border-color 0.16s ease'
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = '#7C4A27'; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = '#E4DDD0'; e.currentTarget.style.borderTopColor = '#7C4A27'; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7C4A27', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Live Mandi Corridor
            </span>
            <div style={{ width: '30px', height: '30px', borderRadius: '7px', background: '#F5EAE0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={15} color="#7C4A27" />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#1D221B' }}>
            ₹2,425 <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#767A6E' }}>/ Qtl</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#4B915C', marginTop: '6px', fontWeight: 700 }}>
            Wheat Meerut: +₹150 (+6.6% over MSP)
          </p>
        </div>
      </div>

      {/* 4. PRE-LISTING OPPORTUNITY */}
      <div style={{
        background: '#FFFDF7',
        border: '1.5px solid #C68314',
        borderRadius: '10px',
        padding: '22px 26px',
        marginBottom: '28px',
        boxShadow: '0 2px 6px rgba(198, 131, 20, 0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span style={{
            background: '#FBF0D6',
            color: '#7C4A27',
            fontSize: '0.73rem',
            fontWeight: 800,
            padding: '3px 10px',
            borderRadius: '6px',
            border: '1px solid #EAD094',
            letterSpacing: '0.03em'
          }}>
            1.5 WEEKS TO HARVEST: PRE-LISTING OPPORTUNITY
          </span>
          <span style={{ fontSize: '0.80rem', color: '#6B7280', fontWeight: 600 }}>
            Plot: <strong>North Block Holding (8.0 Acres)</strong>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', flexWrap: 'wrap' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: '#FDF5DF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Calendar size={24} color="#D97706" />
          </div>

          <div style={{ flex: 1, minWidth: '280px' }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1D221B', margin: '0 0 6px' }}>
              Sharbati Wheat (HD-3226) Expected Harvest in ~12 Days
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#374151', margin: '0 0 16px', lineHeight: 1.5 }}>
              Pre-harvest window active: Your Sharbati Wheat is ~12 days from harvest. Pre-list your produce on the Mandi Marketplace today to lock in forward wholesale buyers before reaping!
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <button 
                type="button"
                onClick={() => handlePrepareListing('Sharbati Wheat (HD-3226)')}
                style={{
                  background: '#CBEAD1',
                  color: '#1D2B20',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 24px',
                  fontSize: '0.90rem',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(45, 106, 62, 0.20)'
                }}
              >
                <span>Prepare Advance Produce Listing Now</span>
                <ArrowRight size={16} />
              </button>

              <span style={{ fontSize: '0.76rem', color: '#6B7280' }}>
                Directly routes to dedicated Product Creator
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. MONITORED FARM PLOTS & STANDING CROP HEALTH */}
      <div style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1D221B' }}>
              Monitored Farm Plots &amp; Standing Crop Health
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#6B7280', marginTop: '2px' }}>
              Real-time physiological stage tracking, harvest timelines, and localized weather diagnostics:
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('farms')}
            style={{
              background: '#F6F8F1',
              border: '1.5px solid rgba(72, 142, 86, 0.3)',
              color: '#4B915C',
              borderRadius: '999px',
              padding: '6px 16px',
              fontSize: '0.80rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <span>Manage All Plots</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* 3 Crop Image Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {/* Crop 1: Sharbati Wheat */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid rgba(24, 27, 24, 0.10)',
            overflow: 'hidden',
            boxShadow: '0 6px 20px rgba(24, 27, 24, 0.04)'
          }}>
            <div style={{
              height: '160px',
              background: 'linear-gradient(135deg, #F2DC9B 0%, #D97706 100%)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <img 
                src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80" 
                alt="Wheat Crop"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                <span style={{ background: '#ffffff', color: '#4B915C', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  Cereals
                </span>
                <span style={{ background: '#CBEAD1', color: '#1D2B20', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  8.0 Acres
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '10px', right: '12px' }}>
                <span style={{ background: '#F6F8F1', color: '#4B915C', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', border: '1px solid #C7DFC2' }}>
                  ✓ 99% Optimal Growth
                </span>
              </div>
            </div>

            <div style={{ padding: '18px 20px' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1D221B', margin: '0 0 4px' }}>
                Sharbati Wheat (HD-3226)
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '0 0 14px' }}>
                North Block Holding • Sown Nov 15 • Harvest in ~12 Days
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#4B915C', marginBottom: '4px' }}>
                  <span>Ripening &amp; Grain Filling</span>
                  <span style={{ color: '#4B915C' }}>88% Complete</span>
                </div>
                <div style={{ height: '7px', background: '#F6F8F1', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '88%', height: '100%', background: 'linear-gradient(90deg, #CBEAD1 0%, #CBEAD1 100%)', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Crop 2: Hybrid Tomato */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid rgba(24, 27, 24, 0.10)',
            overflow: 'hidden',
            boxShadow: '0 6px 20px rgba(24, 27, 24, 0.04)'
          }}>
            <div style={{
              height: '160px',
              background: 'linear-gradient(135deg, #FCA5A5 0%, #DC2626 100%)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <img 
                src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80" 
                alt="Hybrid Tomato"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                <span style={{ background: '#ffffff', color: '#4B915C', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  Vegetables
                </span>
                <span style={{ background: '#CBEAD1', color: '#1D2B20', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  2.5 Acres
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '10px', right: '12px' }}>
                <span style={{ background: '#FDF5DF', color: '#B45309', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', border: '1px solid #F2DC9B' }}>
                  ⚠️ Blight Caution
                </span>
              </div>
            </div>

            <div style={{ padding: '18px 20px' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1D221B', margin: '0 0 4px' }}>
                Hybrid Tomato (Abhinav F1)
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '0 0 14px' }}>
                Plot C Horticulture • High Density Drip • Fruiting Stage
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#4B915C', marginBottom: '4px' }}>
                  <span>Fruiting &amp; Ripening</span>
                  <span style={{ color: '#0284c7' }}>75% Harvested</span>
                </div>
                <div style={{ height: '7px', background: '#E0F2FE', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '75%', height: '100%', background: 'linear-gradient(90deg, #0284c7 0%, #0369a1 100%)', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Crop 3: Bt Cotton */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid rgba(24, 27, 24, 0.10)',
            overflow: 'hidden',
            boxShadow: '0 6px 20px rgba(24, 27, 24, 0.04)'
          }}>
            <div style={{
              height: '160px',
              background: 'linear-gradient(135deg, #E0E7FF 0%, #4338CA 100%)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <img 
                src="https://images.unsplash.com/photo-1606041008023-472dfb5e530f?auto=format&fit=crop&w=600&q=80" 
                alt="Bt Cotton"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                <span style={{ background: '#ffffff', color: '#4B915C', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  Cash Crops
                </span>
                <span style={{ background: '#CBEAD1', color: '#1D2B20', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  5.0 Acres
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '10px', right: '12px' }}>
                <span style={{ background: '#FEE2E2', color: '#B91C1C', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', border: '1px solid #FCA5A5' }}>
                  🚨 Spray Hold Alert
                </span>
              </div>
            </div>

            <div style={{ padding: '18px 20px' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1D221B', margin: '0 0 4px' }}>
                Bt Cotton (Bollgard II)
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '0 0 14px' }}>
                South Block Holding • Flowering &amp; Boll Form • Rain Caution
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#4B915C', marginBottom: '4px' }}>
                  <span>Boll Maturation</span>
                  <span style={{ color: '#7E22CE' }}>60% Mature</span>
                </div>
                <div style={{ height: '7px', background: '#F3E8FF', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '60%', height: '100%', background: 'linear-gradient(90deg, #7E22CE 0%, #4338CA 100%)', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6. REGIONAL MANDI RATES VS GOVERNMENT MSP (2025-26) */}
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        border: '1.5px solid rgba(24, 27, 24, 0.10)',
        padding: '28px',
        marginBottom: '32px',
        boxShadow: '0 8px 24px rgba(24, 27, 24, 0.04)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, background: '#F6F8F1', color: '#4B915C', border: '1px solid #C7DFC2', padding: '2px 8px', borderRadius: '4px' }}>
                Agmarknet Verified
              </span>
              <span style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 600 }}>
                Live APMC Price Corridors
              </span>
            </div>
            <h3 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#1D221B', margin: 0 }}>
              Regional Mandi Rates vs Government MSP (2025–26)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('market')}
            style={{
              background: '#F6F8F1',
              border: '1.5px solid rgba(72, 142, 86, 0.3)',
              color: '#4B915C',
              borderRadius: '999px',
              padding: '7px 16px',
              fontSize: '0.82rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <span>Open Full Mandi Hub</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Responsive Mandi Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #E5E7EB', color: '#6B7280', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 14px' }}>CROP COMMODITY</th>
                <th style={{ padding: '12px 14px' }}>ACTIVE MANDI HUB</th>
                <th style={{ padding: '12px 14px' }}>CURRENT MODAL RATE</th>
                <th style={{ padding: '12px 14px' }}>GOVT MSP</th>
                <th style={{ padding: '12px 14px' }}>MSP DIFFERENCE</th>
                <th style={{ padding: '12px 14px' }}>WHOLESALE DEMAND</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>DIRECT ACTION</th>
              </tr>
            </thead>
            <tbody>
              {/* Row 1: Sharbati Wheat */}
              <tr style={{ borderBottom: '1px solid #F3F4F6' }}>
                <td style={{ padding: '14px', fontWeight: 700, color: '#4B915C' }}>
                  🌾 Sharbati Wheat (HD-3226)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Meerut Mandi (Sardhana)
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  ₹2,425 / Qtl
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  ₹2,275 / Qtl
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  +₹150 (+6.6%)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  📈 High Bullish Demand
                </td>
                <td style={{ padding: '14px', textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() => handlePrepareListing('Sharbati Wheat (HD-3226)')}
                    style={{
                      background: '#F6F8F1',
                      border: '1px solid #C7DFC2',
                      color: '#4B915C',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    Pre-List Batch
                  </button>
                </td>
              </tr>

              {/* Row 2: Hybrid Tomato */}
              <tr style={{ borderBottom: '1px solid #F3F4F6' }}>
                <td style={{ padding: '14px', fontWeight: 700, color: '#4B915C' }}>
                  🍅 Hybrid Tomato
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Meerut Mandi Samiti
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  ₹2,800 / Qtl (₹28/kg)
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  N/A (Perishable)
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  +12.4% this week
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  📈 Heavy Demand
                </td>
                <td style={{ padding: '14px', textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() => handlePrepareListing('Hybrid Tomato')}
                    style={{
                      background: '#F6F8F1',
                      border: '1px solid #C7DFC2',
                      color: '#4B915C',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    List Crates
                  </button>
                </td>
              </tr>

              {/* Row 3: Bt Cotton */}
              <tr style={{ borderBottom: '1px solid #F3F4F6' }}>
                <td style={{ padding: '14px', fontWeight: 700, color: '#4B915C' }}>
                  🌿 Long Staple Bt Cotton
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Bathinda / Sirsa Market
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  ₹7,150 / Qtl
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  ₹6,620 / Qtl
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  +₹530 (+8.0%)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  🟢 Steady APMC Flow
                </td>
                <td style={{ padding: '14px', textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate('market')}
                    style={{
                      background: '#F6F8F1',
                      border: '1px solid #C7DFC2',
                      color: '#4B915C',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    View Bids
                  </button>
                </td>
              </tr>

              {/* Row 4: Mustard */}
              <tr>
                <td style={{ padding: '14px', fontWeight: 700, color: '#4B915C' }}>
                  🌱 Mustard (Pusa Bold)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Bharatpur Oilseeds Yard
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#4B915C' }}>
                  ₹5,450 / Qtl
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  ₹5,650 / Qtl
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#EF4444' }}>
                  -₹200 (-3.5%)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  🟡 Moderate Inflow
                </td>
                <td style={{ padding: '14px', textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate('market')}
                    style={{
                      background: '#F9FAFB',
                      border: '1px solid #E5E7EB',
                      color: '#4B5563',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    Price Watch
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. 7-DAY FARM OPERATIONS & ACTION SCHEDULE */}
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        border: '1.5px solid rgba(24, 27, 24, 0.10)',
        padding: '28px',
        marginBottom: '24px',
        boxShadow: '0 8px 24px rgba(24, 27, 24, 0.04)'
      }}>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#1D221B', margin: '0 0 4px' }}>
            7-Day Farm Operations &amp; Action Schedule
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#6B7280', margin: 0 }}>
            Automated agronomic checklist synchronized with upcoming 4-day rainfall arrival:
          </p>
        </div>

        {/* 5-Day Action Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '14px'
        }}>
          {/* Day 1: Today */}
          <div style={{
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4B915C' }}>
                  Today (Saturday)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#F6F8F1', color: '#4B915C', border: '1px solid #C7DFC2', padding: '2px 6px', borderRadius: '4px' }}>
                  SAFE WINDOW
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                Morning bio-spray window is safe (calm wind 8.4 km/h). Inspect tomato vines.
              </p>
            </div>
          </div>

          {/* Day 2: Tomorrow */}
          <div style={{
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4B915C' }}>
                  Tomorrow (Sunday)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#FDF5DF', color: '#B45309', border: '1px solid #F2DC9B', padding: '2px 6px', borderRadius: '4px' }}>
                  HARVEST TODAY
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                Harvest mature breaker-stage tomatoes; clear furrow ends before downpour.
              </p>
            </div>
          </div>

          {/* Day 3: Monday */}
          <div style={{
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4B915C' }}>
                  Monday (Day 3)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#E0F2FE', color: '#0369A1', border: '1px solid #BAE6FD', padding: '2px 6px', borderRadius: '4px' }}>
                  PRE-RAIN UREA
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                Hold foliar spray; apply top-dressing Urea on wheat 24h before rainfall.
              </p>
            </div>
          </div>

          {/* Day 4: Tuesday */}
          <div style={{
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4B915C' }}>
                  Tuesday (Day 4)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#FEE2E2', color: '#B91C1C', border: '1px solid #FCA5A5', padding: '2px 6px', borderRadius: '4px' }}>
                  RAIN ARRIVAL
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                Rainfall expected (~19.4 mm). Postpone tube-well pumping to save diesel.
              </p>
            </div>
          </div>

          {/* Day 5: Thursday */}
          <div style={{
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4B915C' }}>
                  Thursday (Post-Rain)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#F3E8FF', color: '#7E22CE', border: '1px solid #E9D5FF', padding: '2px 6px', borderRadius: '4px' }}>
                  DIAGNOSTICS
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                Check cotton plots for boll rot spores; schedule Copper Oxychloride if required.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 8. STATUS LEGEND STRIP */}
      <div style={{
        background: '#ffffff',
        borderRadius: '14px',
        border: '1px solid rgba(24, 27, 24, 0.10)',
        padding: '12px 20px',
        marginBottom: '32px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
        fontSize: '0.78rem',
        color: '#4B5563'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: '#4B915C' }}>
          <Info size={15} color="#4B915C" />
          <span>Status Legend:</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#CBEAD1' }}></span>
          <span>Green: Healthy / Safe Operations</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#7E22CE' }}></span>
          <span>Purple: AI Advisory Signals</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
          <span>Blue: Meteorology &amp; Irrigation</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#C98A1A' }}></span>
          <span>Amber: Harvest &amp; Mandi Window</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444' }}></span>
          <span>Crimson: Critical Risk Alert</span>
        </div>
      </div>

      {/* 9. QUICK ACTIONPAD & FARM WORKSPACES (6 CARDS) */}
      <div style={{ marginBottom: '36px' }}>
        <h3 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#1D221B', marginBottom: '16px' }}>
          Quick Actionpad &amp; Farm Workspaces
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '16px'
        }}>
          {/* Action 1: Add a Product */}
          <div 
            onClick={() => onNavigate('create-product')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(24, 27, 24, 0.03)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#6EC081';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Plus size={20} color="#4B915C" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#4B915C' }}>Add a Product</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Publish harvest batch to buyers</div>
          </div>

          {/* Action 2: Crop Advisory */}
          <div 
            onClick={() => onNavigate('crops-recommend')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(24, 27, 24, 0.03)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#6EC081';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Zap size={20} color="#7E22CE" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#4B915C' }}>Crop Advisory</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Soil map &amp; climate recommendations</div>
          </div>

          {/* Action 3: Weather Center */}
          <div 
            onClick={() => onNavigate('weather')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(24, 27, 24, 0.03)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#0284c7';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <CloudSun size={20} color="#0284c7" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#4B915C' }}>Weather Center</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>7-day radar &amp; crop protection</div>
          </div>

          {/* Action 4: Live Mandi Bhav */}
          <div 
            onClick={() => onNavigate('market')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(24, 27, 24, 0.03)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#C98A1A';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#FDF5DF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <TrendingUp size={20} color="#D97706" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#4B915C' }}>Live Mandi Bhav &amp; Prices</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Live APMC market rates across India</div>
          </div>

          {/* Action 5: Orders Received */}
          <div 
            onClick={() => onNavigate('orders')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(24, 27, 24, 0.03)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#6EC081';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Package size={20} color="#4B915C" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#4B915C' }}>Orders Received</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Track buyer dispatch &amp; payouts</div>
          </div>

          {/* Action 6: Farms & Crops */}
          <div 
            onClick={() => onNavigate('farms')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(24, 27, 24, 0.10)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(24, 27, 24, 0.03)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#6EC081';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Layers size={20} color="#4B915C" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#4B915C' }}>Farms &amp; Crops</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Manage plots &amp; soil records</div>
          </div>
        </div>
      </div>

      {/* 10. PROACTIVE AGRICULTURAL ACTION SIGNALS & DATA PROVENANCE (AI INTELLIGENCE) */}
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        border: '1.5px solid rgba(24, 27, 24, 0.10)',
        padding: '28px',
        boxShadow: '0 8px 24px rgba(24, 27, 24, 0.04)'
      }}>
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '1.25rem', color: '#1D221B', fontWeight: 800, margin: '0 0 4px' }}>
            Proactive Agricultural Action Signals &amp; Provenance
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#6B7280', margin: 0 }}>
            Synthesized by AI combining multiple data streams with transparent data provenance:
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {signals.map((sig, idx) => {
            const isHigh = sig.priority === 'HIGH' || sig.priority === 'URGENT';
            const isOpp = sig.priority === 'OPPORTUNITY';
            
            const handleSignalClick = () => {
              if (sig.category.includes('IRRIGATION') || sig.category.includes('SPRAY')) onNavigate('weather');
              else if (sig.category.includes('PATHOGEN')) onNavigate('disease');
              else if (sig.category.includes('MARKET')) onNavigate('market');
              else onNavigate('farms');
            };

            return (
              <div 
                key={idx}
                onClick={handleSignalClick}
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  flexWrap: 'wrap',
                  background: '#F9FAFB',
                  borderRadius: '14px',
                  border: '1px solid #E5E7EB',
                  borderLeft: `5px solid ${isHigh ? '#EF4444' : isOpp ? '#C98A1A' : '#6EC081'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={e => e.currentTarget.style.background = '#F6F8F1'}
                onMouseOut={e => e.currentTarget.style.background = '#F9FAFB'}
              >
                <div style={{ flex: 1, minWidth: '260px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{
                      fontSize: '0.70rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: isHigh ? '#FEE2E2' : isOpp ? '#FDF5DF' : '#F6F8F1',
                      color: isHigh ? '#B91C1C' : isOpp ? '#B45309' : '#4B915C'
                    }}>
                      {sig.category}
                    </span>
                    <span style={{ fontSize: '0.70rem', color: '#6B7280', fontWeight: 600 }}>
                      SOURCE: {sig.data_source_label} • Conf: {sig.confidence}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.98rem', color: '#1D221B', fontWeight: 700, margin: '0 0 2px' }}>
                    {sig.headline}
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: '#4B5563', margin: 0 }}>
                    {sig.action}
                  </p>
                </div>

                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSignalClick();
                  }}
                  style={{
                    background: '#ffffff',
                    border: '1px solid rgba(24, 27, 24, 0.14)',
                    color: '#4B915C',
                    fontWeight: 700,
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>Action Plan</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Location Modal */}
      {showLocationModal && (
        <LocationModal isOpen={showLocationModal} onClose={() => setShowLocationModal(false)} />
      )}
    </div>
  );
}
