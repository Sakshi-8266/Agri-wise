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
        border: '1.5px solid rgba(36, 107, 67, 0.12)',
        borderRadius: '24px',
        padding: '28px 32px',
        marginBottom: '20px',
        boxShadow: '0 8px 24px rgba(36, 107, 67, 0.05)',
        position: 'relative'
      }}>
        {/* Top Badges Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <span style={{
            background: '#246B43',
            color: '#ffffff',
            fontSize: '0.74rem',
            fontWeight: 800,
            padding: '4px 12px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            letterSpacing: '0.04em'
          }}>
            <ShieldCheck size={14} color="#38A169" />
            <span>BHARAT AGRI-STACK ID: KID-2026-GJ-0002</span>
          </span>

          <span 
            onClick={() => setShowLocationModal(true)}
            style={{
              background: '#F2FAF4',
              border: '1px solid rgba(56, 161, 105, 0.25)',
              color: '#246B43',
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <MapPin size={13} color="#EF4444" />
            <span>{currentCity}, {location.state || 'Delhi'} ({currentZone})</span>
          </span>

          <span style={{
            background: '#F2FAF4',
            border: '1px solid #B7E4C7',
            color: '#246B43',
            fontSize: '0.74rem',
            fontWeight: 700,
            padding: '4px 12px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#38A169', boxShadow: '0 0 6px #38A169' }}></span>
            <span>Live Network Synced</span>
          </span>
        </div>

        {/* Heading */}
        <h1 style={{
          fontSize: 'clamp(1.8rem, 3vw, 2.3rem)',
          fontWeight: 900,
          color: '#246B43',
          letterSpacing: '-0.02em',
          marginBottom: '8px'
        }}>
          Welcome Farmer Friend, Ramesh Patel
        </h1>

        <p style={{
          fontSize: '0.92rem',
          color: '#374151',
          maxWidth: '820px',
          lineHeight: 1.5,
          marginBottom: '22px'
        }}>
          Your centralized agricultural intelligence console: standing crop health, upcoming weather early warnings, and APMC market demand.
        </p>

        {/* Action Buttons Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            type="button"
            onClick={detectGPS}
            disabled={isDetectingGPS}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              fontSize: '0.86rem',
              fontWeight: 700,
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.18)',
              color: '#246B43',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(36, 107, 67, 0.04)'
            }}
          >
            <MapPin size={16} color="#38A169" />
            <span>{isDetectingGPS ? 'Detecting GPS...' : 'Sync Live GPS'}</span>
          </button>

          <button 
            type="button"
            onClick={() => onNavigate('create-product')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              borderRadius: '12px',
              fontSize: '0.86rem',
              fontWeight: 800,
              background: '#246B43',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.20)'
            }}
          >
            <Plus size={16} color="#ffffff" strokeWidth={3} />
            <span>Add a Product</span>
          </button>

          <button 
            type="button"
            onClick={() => onNavigate('crops-recommend')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              fontSize: '0.86rem',
              fontWeight: 700,
              background: '#F2FAF4',
              border: '1.5px solid rgba(56, 161, 105, 0.25)',
              color: '#246B43',
              cursor: 'pointer'
            }}
          >
            <Zap size={16} color="#38A169" />
            <span>Crop Advisory</span>
          </button>

          <button 
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              fontSize: '0.86rem',
              fontWeight: 700,
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.18)',
              color: '#246B43',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={15} color="#246B43" className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? 'Updating Radar...' : 'Sync Radar'}</span>
          </button>
        </div>
      </div>

      {/* 2. RAKSHAK AI • EXECUTIVE FARM BRIEFING (Dark Forest Bar) */}
      <div style={{
        background: '#246B43',
        borderRadius: '20px',
        padding: '20px 26px',
        marginBottom: '24px',
        color: '#ffffff',
        boxShadow: '0 10px 28px rgba(36, 107, 67, 0.18)',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} color="#38A169" />
            <span style={{ fontSize: '0.80rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              RAKSHAK AI • EXECUTIVE FARM BRIEFING
            </span>
          </div>

          <span style={{
            fontSize: '0.70rem',
            fontWeight: 800,
            background: '#38A169',
            color: '#246B43',
            padding: '3px 10px',
            borderRadius: '999px',
            letterSpacing: '0.06em'
          }}>
            LIVE SATELLITE SYNC
          </span>
        </div>

        <p style={{
          fontSize: '0.90rem',
          lineHeight: 1.6,
          color: '#F2FAF4',
          margin: 0
        }}>
          <strong>🌾 Active Farm Status:</strong> You have 2 monitored holdings (<strong>8.0 Acres Sharbati Wheat</strong> &amp; <strong>2.5 Acres Hybrid Tomato</strong>) in {currentCity}. 1 proactive harvest window is active for Wheat in <strong>~12 days</strong> (advance listing recommended to lock in forward APMC contracts). Mandi rates for Wheat are trending <strong>+8.4% above government MSP</strong>. <strong>🌧️ Upcoming Weather:</strong> Rain is predicted in 4 days (~19.4 mm) — postpone scheduled irrigation and complete foliar sprays before Sunday.
        </p>
      </div>

      {/* 3. FOUR CORE METRICS ROW */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '16px',
        marginBottom: '26px'
      }}>
        {/* Metric 1: Monitored Holdings */}
        <div 
          onClick={() => onNavigate('farms')}
          style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '22px 24px',
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            boxShadow: '0 4px 16px rgba(36, 107, 67, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = '#38A169';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B5563', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              MONITORED HOLDINGS
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Leaf size={16} color="#38A169" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#246B43' }}>
            10.5 <span style={{ fontSize: '1rem', fontWeight: 600, color: '#6B7280' }}>Acres</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#374151', marginTop: '6px' }}>
            2 Active Plots • Deep Alluvial Loam (pH 7.4)
          </p>
        </div>

        {/* Metric 2: Standing Crops */}
        <div 
          onClick={() => onNavigate('farms')}
          style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '22px 24px',
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            boxShadow: '0 4px 16px rgba(36, 107, 67, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = '#38A169';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B5563', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              STANDING CROPS
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={16} color="#38A169" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#246B43' }}>
            3 <span style={{ fontSize: '1rem', fontWeight: 600, color: '#6B7280' }}>Varieties</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#374151', marginTop: '6px' }}>
            Wheat, Tomato &amp; Cotton • 98% Normal Canopy
          </p>
        </div>

        {/* Metric 3: Weather Radar */}
        <div 
          onClick={() => onNavigate('weather')}
          style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '22px 24px',
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            boxShadow: '0 4px 16px rgba(36, 107, 67, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = '#0284c7';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#0284c7', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              WEATHER RADAR (4-DAY RAIN ALERT)
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CloudSun size={16} color="#0284c7" />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#246B43' }}>
            15.1°C <span style={{ fontSize: '0.90rem', color: '#EF4444', fontWeight: 800 }}>🌧️ Rain in 4 Days</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#374151', marginTop: '6px' }}>
            {currentCity}: 19.4 mm on Tuesday • Spray Window Safe Today
          </p>
        </div>

        {/* Metric 4: Live Mandi Corridor */}
        <div 
          onClick={() => onNavigate('market')}
          style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '22px 24px',
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            boxShadow: '0 4px 16px rgba(36, 107, 67, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = '#F59E0B';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4B5563', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              LIVE MANDI CORRIDOR
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={16} color="#F59E0B" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#246B43' }}>
            ₹2,425 <span style={{ fontSize: '1rem', fontWeight: 600, color: '#6B7280' }}>/ Qtl</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#38A169', marginTop: '6px', fontWeight: 700 }}>
            Wheat Meerut: +₹150 (+6.6% over MSP)
          </p>
        </div>
      </div>

      {/* 4. PRE-LISTING OPPORTUNITY (AMBER ALERT BOX) */}
      <div style={{
        background: '#FFFDF7',
        border: '2px solid #F59E0B',
        borderRadius: '20px',
        padding: '26px 30px',
        marginBottom: '32px',
        boxShadow: '0 8px 24px rgba(245, 158, 11, 0.10)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <span style={{
            background: '#FEF3C7',
            color: '#92400E',
            fontSize: '0.74rem',
            fontWeight: 800,
            padding: '3px 10px',
            borderRadius: '999px',
            border: '1px solid #FDE68A',
            letterSpacing: '0.04em'
          }}>
            🌾 1.5 WEEKS TO HARVEST: PRE-LISTING OPPORTUNITY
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
            background: '#FEF3C7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Calendar size={24} color="#D97706" />
          </div>

          <div style={{ flex: 1, minWidth: '280px' }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#246B43', margin: '0 0 6px' }}>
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
                  background: '#246B43',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 24px',
                  fontSize: '0.90rem',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(36, 107, 67, 0.20)'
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
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#246B43' }}>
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
              background: '#F2FAF4',
              border: '1.5px solid rgba(56, 161, 105, 0.3)',
              color: '#246B43',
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
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            overflow: 'hidden',
            boxShadow: '0 6px 20px rgba(36, 107, 67, 0.05)'
          }}>
            <div style={{
              height: '160px',
              background: 'linear-gradient(135deg, #FDE68A 0%, #D97706 100%)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <img 
                src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80" 
                alt="Wheat Crop"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                <span style={{ background: '#ffffff', color: '#246B43', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  Cereals
                </span>
                <span style={{ background: '#246B43', color: '#ffffff', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  8.0 Acres
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '10px', right: '12px' }}>
                <span style={{ background: '#F2FAF4', color: '#246B43', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', border: '1px solid #B7E4C7' }}>
                  ✓ 99% Optimal Growth
                </span>
              </div>
            </div>

            <div style={{ padding: '18px 20px' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#246B43', margin: '0 0 4px' }}>
                Sharbati Wheat (HD-3226)
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '0 0 14px' }}>
                North Block Holding • Sown Nov 15 • Harvest in ~12 Days
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#246B43', marginBottom: '4px' }}>
                  <span>Ripening &amp; Grain Filling</span>
                  <span style={{ color: '#38A169' }}>88% Complete</span>
                </div>
                <div style={{ height: '7px', background: '#F2FAF4', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '88%', height: '100%', background: 'linear-gradient(90deg, #38A169 0%, #246B43 100%)', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Crop 2: Hybrid Tomato */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            overflow: 'hidden',
            boxShadow: '0 6px 20px rgba(36, 107, 67, 0.05)'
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
                <span style={{ background: '#ffffff', color: '#246B43', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  Vegetables
                </span>
                <span style={{ background: '#246B43', color: '#ffffff', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  2.5 Acres
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '10px', right: '12px' }}>
                <span style={{ background: '#FEF3C7', color: '#B45309', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', border: '1px solid #FDE68A' }}>
                  ⚠️ Blight Caution
                </span>
              </div>
            </div>

            <div style={{ padding: '18px 20px' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#246B43', margin: '0 0 4px' }}>
                Hybrid Tomato (Abhinav F1)
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '0 0 14px' }}>
                Plot C Horticulture • High Density Drip • Fruiting Stage
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#246B43', marginBottom: '4px' }}>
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
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            overflow: 'hidden',
            boxShadow: '0 6px 20px rgba(36, 107, 67, 0.05)'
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
                <span style={{ background: '#ffffff', color: '#246B43', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  Cash Crops
                </span>
                <span style={{ background: '#246B43', color: '#ffffff', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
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
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#246B43', margin: '0 0 4px' }}>
                Bt Cotton (Bollgard II)
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '0 0 14px' }}>
                South Block Holding • Flowering &amp; Boll Form • Rain Caution
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#246B43', marginBottom: '4px' }}>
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
        border: '1.5px solid rgba(36, 107, 67, 0.12)',
        padding: '28px',
        marginBottom: '32px',
        boxShadow: '0 8px 24px rgba(36, 107, 67, 0.05)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, background: '#F2FAF4', color: '#246B43', border: '1px solid #B7E4C7', padding: '2px 8px', borderRadius: '4px' }}>
                Agmarknet Verified
              </span>
              <span style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 600 }}>
                Live APMC Price Corridors
              </span>
            </div>
            <h3 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#246B43', margin: 0 }}>
              Regional Mandi Rates vs Government MSP (2025–26)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('market')}
            style={{
              background: '#F2FAF4',
              border: '1.5px solid rgba(56, 161, 105, 0.3)',
              color: '#246B43',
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
                <td style={{ padding: '14px', fontWeight: 700, color: '#246B43' }}>
                  🌾 Sharbati Wheat (HD-3226)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Meerut Mandi (Sardhana)
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#246B43' }}>
                  ₹2,425 / Qtl
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  ₹2,275 / Qtl
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#38A169' }}>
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
                      background: '#F2FAF4',
                      border: '1px solid #B7E4C7',
                      color: '#246B43',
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
                <td style={{ padding: '14px', fontWeight: 700, color: '#246B43' }}>
                  🍅 Hybrid Tomato
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Meerut Mandi Samiti
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#246B43' }}>
                  ₹2,800 / Qtl (₹28/kg)
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  N/A (Perishable)
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#38A169' }}>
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
                      background: '#F2FAF4',
                      border: '1px solid #B7E4C7',
                      color: '#246B43',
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
                <td style={{ padding: '14px', fontWeight: 700, color: '#246B43' }}>
                  🌿 Long Staple Bt Cotton
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Bathinda / Sirsa Market
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#246B43' }}>
                  ₹7,150 / Qtl
                </td>
                <td style={{ padding: '14px', color: '#6B7280' }}>
                  ₹6,620 / Qtl
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#38A169' }}>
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
                      background: '#F2FAF4',
                      border: '1px solid #B7E4C7',
                      color: '#246B43',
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
                <td style={{ padding: '14px', fontWeight: 700, color: '#246B43' }}>
                  🌱 Mustard (Pusa Bold)
                </td>
                <td style={{ padding: '14px', color: '#4B5563' }}>
                  Bharatpur Oilseeds Yard
                </td>
                <td style={{ padding: '14px', fontWeight: 800, color: '#246B43' }}>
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
        border: '1.5px solid rgba(36, 107, 67, 0.12)',
        padding: '28px',
        marginBottom: '24px',
        boxShadow: '0 8px 24px rgba(36, 107, 67, 0.05)'
      }}>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#246B43', margin: '0 0 4px' }}>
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
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#246B43' }}>
                  Today (Saturday)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#F2FAF4', color: '#246B43', border: '1px solid #B7E4C7', padding: '2px 6px', borderRadius: '4px' }}>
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
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#246B43' }}>
                  Tomorrow (Sunday)
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', padding: '2px 6px', borderRadius: '4px' }}>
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
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#246B43' }}>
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
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#246B43' }}>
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
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#246B43' }}>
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
        border: '1px solid rgba(36, 107, 67, 0.12)',
        padding: '12px 20px',
        marginBottom: '32px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
        fontSize: '0.78rem',
        color: '#4B5563'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: '#246B43' }}>
          <Info size={15} color="#38A169" />
          <span>Status Legend:</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38A169' }}></span>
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
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F59E0B' }}></span>
          <span>Amber: Harvest &amp; Mandi Window</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444' }}></span>
          <span>Crimson: Critical Risk Alert</span>
        </div>
      </div>

      {/* 9. QUICK ACTIONPAD & FARM WORKSPACES (6 CARDS) */}
      <div style={{ marginBottom: '36px' }}>
        <h3 style={{ fontSize: '1.30rem', fontWeight: 800, color: '#246B43', marginBottom: '16px' }}>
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
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#38A169';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Plus size={20} color="#38A169" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#246B43' }}>Add a Product</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Publish harvest batch to buyers</div>
          </div>

          {/* Action 2: Crop Advisory */}
          <div 
            onClick={() => onNavigate('crops-recommend')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#38A169';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Zap size={20} color="#7E22CE" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#246B43' }}>Crop Advisory</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Soil map &amp; climate recommendations</div>
          </div>

          {/* Action 3: Weather Center */}
          <div 
            onClick={() => onNavigate('weather')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#0284c7';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <CloudSun size={20} color="#0284c7" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#246B43' }}>Weather Center</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>7-day radar &amp; crop protection</div>
          </div>

          {/* Action 4: Live Mandi Bhav */}
          <div 
            onClick={() => onNavigate('market')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#F59E0B';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <TrendingUp size={20} color="#D97706" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#246B43' }}>Live Mandi Bhav &amp; Prices</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Live APMC market rates across India</div>
          </div>

          {/* Action 5: Orders Received */}
          <div 
            onClick={() => onNavigate('orders')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#38A169';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Package size={20} color="#38A169" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#246B43' }}>Orders Received</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Track buyer dispatch &amp; payouts</div>
          </div>

          {/* Action 6: Farms & Crops */}
          <div 
            onClick={() => onNavigate('farms')}
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              borderRadius: '18px',
              padding: '22px 18px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = '#38A169';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Layers size={20} color="#246B43" />
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#246B43' }}>Farms &amp; Crops</div>
            <div style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px' }}>Manage plots &amp; soil records</div>
          </div>
        </div>
      </div>

      {/* 10. PROACTIVE AGRICULTURAL ACTION SIGNALS & DATA PROVENANCE (AI INTELLIGENCE) */}
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        border: '1.5px solid rgba(36, 107, 67, 0.12)',
        padding: '28px',
        boxShadow: '0 8px 24px rgba(36, 107, 67, 0.05)'
      }}>
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '1.25rem', color: '#246B43', fontWeight: 800, margin: '0 0 4px' }}>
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
                  borderLeft: `5px solid ${isHigh ? '#EF4444' : isOpp ? '#F59E0B' : '#38A169'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={e => e.currentTarget.style.background = '#F2FAF4'}
                onMouseOut={e => e.currentTarget.style.background = '#F9FAFB'}
              >
                <div style={{ flex: 1, minWidth: '260px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{
                      fontSize: '0.70rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: isHigh ? '#FEE2E2' : isOpp ? '#FEF3C7' : '#F2FAF4',
                      color: isHigh ? '#B91C1C' : isOpp ? '#B45309' : '#246B43'
                    }}>
                      {sig.category}
                    </span>
                    <span style={{ fontSize: '0.70rem', color: '#6B7280', fontWeight: 600 }}>
                      SOURCE: {sig.data_source_label} • Conf: {sig.confidence}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.98rem', color: '#246B43', fontWeight: 700, margin: '0 0 2px' }}>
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
                    border: '1px solid rgba(36, 107, 67, 0.18)',
                    color: '#246B43',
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
