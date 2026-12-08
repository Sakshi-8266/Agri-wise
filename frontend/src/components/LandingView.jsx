import React, { useState } from 'react';
import { 
  Sprout, ShieldCheck, Zap, Activity, CloudSun, Leaf, 
  ShoppingBag, ArrowRight, Check, Lock, Mail, User, Phone,
  TrendingUp, TrendingDown, Award, Layers, Sparkles, Star,
  BarChart3, Microscope, CheckCircle2, Bot, Globe, ChevronRight,
  MessageSquare, Users
} from 'lucide-react';
import farmerHeroImg from '../assets/farmer-hero.jpg';
import { api } from '../api';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSelector from './LanguageSelector';

export default function LandingView({ onRoleSwitch, onLoginSuccess, onOpenLogin }) {
  const { t, currentLanguageObj } = useLanguage();
  const [activeTab, setActiveTab] = useState('doctor'); // 'doctor' | 'mandi' | 'soil' | 'rakshak'

  // Live Mandi Ticker Sample Data
  const mandiTicker = [
    { crop: 'Wheat (Kanak)', mandi: 'Meerut, UP', price: '₹2,275', unit: 'qtl', change: '+2.4%', up: true },
    { crop: 'Basmati Paddy', mandi: 'Karnal, HR', price: '₹3,850', unit: 'qtl', change: '+4.1%', up: true },
    { crop: 'Mustard (Sarson)', mandi: 'Jaipur, RJ', price: '₹5,420', unit: 'qtl', change: '+1.8%', up: true },
    { crop: 'Soybean', mandi: 'Indore, MP', price: '₹4,680', unit: 'qtl', change: '-0.8%', up: false },
    { crop: 'Cotton (Kapas)', mandi: 'Rajkot, GJ', price: '₹7,150', unit: 'qtl', change: '+3.2%', up: true },
    { crop: 'Red Onion', mandi: 'Nashik, MH', price: '₹1,850', unit: 'qtl', change: '+5.6%', up: true },
  ];

  // Impact metrics
  const impactStats = [
    { value: '4.8L+', label: 'Acres Monitored', sub: 'Across 28 Indian States', icon: Leaf, color: '#38A169', bg: '#F2FAF4' },
    { value: '₹18.4 Cr+', label: 'Mandi Trade Volume', sub: '0% Middleman Brokerage', icon: TrendingUp, color: '#F59E0B', bg: '#FEF3C7' },
    { value: '98.4%', label: 'Diagnostic Precision', sub: '14+ Leaf Pathology Models', icon: Microscope, color: '#38A169', bg: '#F2FAF4' },
    { value: '12+', label: 'Regional Languages', sub: 'Native Voice & Script Support', icon: Globe, color: '#246B43', bg: '#B7E4C7' }
  ];

  // 3-Step Farmer Journey
  const farmerSteps = [
    {
      num: '01',
      title: 'Geotag & Soil Profiling',
      desc: 'Map your field boundary, input NPK values or auto-sync regional soil health grid data for targeted agronomy.',
      icon: Layers,
      highlight: 'Soil-to-Crop Match'
    },
    {
      num: '02',
      title: 'Real-Time AI Agronomy',
      desc: 'Instant leaf disease scanning with computer vision, micro-climate weather advisories, and certified spray schedules.',
      icon: Sparkles,
      highlight: 'ICAR-Grounded'
    },
    {
      num: '03',
      title: 'Direct Mandi Monetization',
      desc: 'Bypass exploitative intermediaries. Access live APMC price forecasts, lock in buyer contracts, and track dispatch.',
      icon: ShoppingBag,
      highlight: 'Transparent Escrow'
    }
  ];

  // Testimonials
  const testimonials = [
    {
      name: 'Ramesh Patel',
      role: 'Wheat & Mustard Grower',
      location: 'Meerut, Uttar Pradesh',
      quote: 'Rakshak AI detected Yellow Rust 5 days before it became visible across the field. Saved over ₹18,000 on unnecessary fungicides.',
      stat: 'Saved ₹18,000 in sprays',
      stars: 5
    },
    {
      name: 'Gurpreet Singh',
      role: 'Basmati Rice Cultivator',
      location: 'Ludhiana, Punjab',
      quote: 'Direct mandi price intelligence gave me the leverage to sell 140 quintals at ₹3,850/qtl without paying a single rupee to commission agents.',
      stat: '+14% price realization',
      stars: 5
    },
    {
      name: 'Sunita Deshmukh',
      role: 'FPO Director (45 Farmers)',
      location: 'Nashik, Maharashtra',
      quote: 'Aggregated onion harvests and negotiated direct purchase orders with institutional grocery processors through transparent batch listings.',
      stat: '45 Farmers connected',
      stars: 5
    }
  ];

  return (
    <div className="animate-fade-in" style={{ padding: '16px 0 80px' }}>
      
      {/* 1. Hero Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '48px',
        alignItems: 'center',
        maxWidth: '1240px',
        margin: '0 auto 40px',
        padding: '24px 16px'
      }}>
        {/* Left Hero Column */}
        <div>
          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#F2FAF4',
            border: '1px solid rgba(56, 161, 105, 0.3)',
            borderRadius: '999px',
            padding: '6px 14px',
            fontSize: '0.78rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: '#246B43',
            textTransform: 'uppercase',
            marginBottom: '20px'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38A169', display: 'inline-block', boxShadow: '0 0 8px #38A169' }}></span>
            <span>Bharat Agri-Stack & Field Intelligence Network</span>
          </div>

          {/* Headline with split colors */}
          <h1 style={{
            fontSize: 'clamp(2.4rem, 4.2vw, 3.8rem)',
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            fontWeight: 800,
            marginBottom: '20px'
          }}>
            <span style={{ color: '#246B43', display: 'block' }}>{t('landing.heroTitle1', 'Smarter farming for')}</span>
            <span style={{ color: '#38A169' }}>{t('landing.heroTitleAccent', 'every Indian farmer.')}</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '1.06rem',
            color: '#374151',
            lineHeight: 1.65,
            maxWidth: '520px',
            marginBottom: '28px'
          }}>
            {t('landing.heroDesc', 'Multi-lingual agronomy AI, disease diagnosis with computer vision, real-time APMC mandi forecasts, soil health analytics, and direct farm-to-buyer commerce tailored to all Indian states.')}
          </p>

          {/* Value Checklist */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem', color: '#246B43', fontWeight: 600 }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={14} color="#38A169" strokeWidth={3} />
              </div>
              <span>Keep farm and crop records unified with automated satellite weather</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem', color: '#246B43', fontWeight: 600 }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={14} color="#38A169" strokeWidth={3} />
              </div>
              <span>Instant AI disease scanner with organic biocontrol & chemical guides</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem', color: '#246B43', fontWeight: 600 }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={14} color="#38A169" strokeWidth={3} />
              </div>
              <span>Direct APMC mandi price telemetry & zero-brokerage produce trade</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button 
              className="btn-primary"
              onClick={() => onOpenLogin ? onOpenLogin() : onRoleSwitch('Farmer')}
              style={{
                background: '#246B43',
                padding: '14px 28px',
                fontSize: '0.96rem',
                borderRadius: '999px',
                boxShadow: '0 8px 24px rgba(36, 107, 67, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>{t('landing.ctaFarmer', 'Launch Farmer Dashboard')}</span>
              <ArrowRight size={18} />
            </button>

            <button 
              className="btn-outline"
              onClick={() => {
                const el = document.getElementById('interactive-engine');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                padding: '13px 22px',
                fontSize: '0.94rem',
                borderRadius: '999px',
                border: '1.5px solid rgba(36, 107, 67, 0.22)',
                color: '#246B43',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ffffff',
                cursor: 'pointer'
              }}
            >
              <Sparkles size={16} color="#38A169" />
              <span>Explore AI Engines</span>
            </button>

            <button
              onClick={() => onOpenLogin && onOpenLogin()}
              style={{
                background: 'none',
                border: 'none',
                color: '#246B43',
                fontSize: '0.88rem',
                fontWeight: 600,
                textDecoration: 'underline',
                cursor: 'pointer',
                padding: '8px 12px'
              }}
            >
              Custom Sign-in
            </button>
          </div>

          {/* Trust Footnote */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.78rem',
            color: '#6B7280',
            marginTop: '22px'
          }}>
            <ShieldCheck size={16} color="#38A169" />
            <span>Role-isolated encryption • Zero commercial data sharing with third parties</span>
          </div>
        </div>

        {/* Right Hero Column: Farmer Artwork & Floating Badges */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '520px',
            borderRadius: '24px',
            boxShadow: '0 24px 60px rgba(36, 107, 67, 0.18)',
            border: '2px solid rgba(56, 161, 105, 0.22)',
            background: '#246B43',
            overflow: 'visible'
          }}>
            {/* Image container */}
            <div style={{
              width: '100%',
              aspectRatio: '16 / 10',
              borderRadius: '22px',
              overflow: 'hidden',
              position: 'relative',
              background: '#042f24'
            }}>
              <img 
                src={farmerHeroImg} 
                alt="Indian Farmer cultivating field with data intelligence" 
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(36, 107, 67, 0.04) 0%, rgba(36, 107, 67, 0.20) 100%)',
                pointerEvents: 'none'
              }} />
            </div>

            {/* Floating Card 1: Top Left - Farm Intelligence */}
            <div style={{
              position: 'absolute',
              top: '-16px',
              left: '-24px',
              background: '#ffffff',
              borderRadius: '16px',
              padding: '12px 18px',
              boxShadow: '0 10px 30px rgba(36, 107, 67, 0.14)',
              border: '1px solid rgba(36, 107, 67, 0.10)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              zIndex: 10
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#F2FAF4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Leaf size={18} color="#38A169" />
              </div>
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43', lineHeight: 1.2 }}>Farm intelligence</div>
                <div style={{ fontSize: '0.7rem', color: '#374151', marginTop: '2px' }}>Grounded in your records</div>
              </div>
            </div>

            {/* Floating Card 2: Bottom Right - Market Access */}
            <div style={{
              position: 'absolute',
              bottom: '-16px',
              right: '-24px',
              background: '#ffffff',
              borderRadius: '16px',
              padding: '12px 18px',
              boxShadow: '0 10px 30px rgba(36, 107, 67, 0.14)',
              border: '1px solid rgba(36, 107, 67, 0.10)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              zIndex: 10
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#FEF3C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <TrendingUp size={18} color="#F59E0B" />
              </div>
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43', lineHeight: 1.2 }}>Market access</div>
                <div style={{ fontSize: '0.7rem', color: '#374151', marginTop: '2px' }}>From offering to delivery</div>
              </div>
            </div>
          </div>

          {/* Under-hero pill */}
          <div style={{
            marginTop: '28px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ffffff',
            border: '1px solid rgba(36, 107, 67, 0.12)',
            borderRadius: '999px',
            padding: '6px 16px',
            boxShadow: '0 4px 14px rgba(36, 107, 67, 0.06)'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38A169' }}></span>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', color: '#246B43', textTransform: 'uppercase' }}>
              GROW WITH HARVEST CLARITY &amp; INTELLIGENCE
            </span>
          </div>
        </div>
      </div>

      {/* 2. Live APMC Mandi Ticker Bar */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto 48px',
        padding: '0 16px'
      }}>
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid rgba(36, 107, 67, 0.12)',
          boxShadow: '0 4px 18px rgba(36, 107, 67, 0.05)',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          overflowX: 'auto',
          scrollbarWidth: 'none'
        }}>
          {/* Ticker Title */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            whiteSpace: 'nowrap',
            paddingRight: '16px',
            borderRight: '1px solid rgba(36, 107, 67, 0.12)'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38A169', display: 'inline-block' }}></span>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#246B43', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Live Mandi APMC Telemetry
            </span>
          </div>

          {/* Ticker Items */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1, minWidth: 'max-content' }}>
            {mandiTicker.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
                <span style={{ fontWeight: 700, color: '#246B43' }}>{item.crop}</span>
                <span style={{ fontSize: '0.72rem', color: '#6B7280' }}>({item.mandi})</span>
                <span style={{ fontWeight: 800, color: '#246B43' }}>{item.price}/{item.unit}</span>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: item.up ? '#38A169' : '#EF4444',
                  background: item.up ? '#F2FAF4' : '#FEE2E2',
                  padding: '2px 6px',
                  borderRadius: '6px'
                }}>
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Multi-Lingual Regional Language Banner for Indian Farmers */}
      <div style={{ maxWidth: '1040px', margin: '0 auto 48px', padding: '0 16px' }}>
        <LanguageSelector variant="landing-banner" />
      </div>

      {/* 4. National Impact & Scale Metrics Strip */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto 64px',
        padding: '0 16px'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '18px'
        }}>
          {impactStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                style={{
                  background: '#ffffff',
                  borderRadius: '18px',
                  padding: '24px',
                  border: '1px solid rgba(36, 107, 67, 0.10)',
                  boxShadow: '0 4px 16px rgba(36, 107, 67, 0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}
              >
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: stat.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Icon size={24} color={stat.color} />
                </div>
                <div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#246B43', lineHeight: 1.1 }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1F2937', marginTop: '2px' }}>
                    {stat.label}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#6B7280', marginTop: '2px' }}>
                    {stat.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Interactive Platform Showcase (Live AI & Market Demonstration) */}
      <div id="interactive-engine" style={{
        maxWidth: '1240px',
        margin: '0 auto 72px',
        padding: '0 16px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            fontSize: '0.78rem',
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: '#38A169',
            textTransform: 'uppercase',
            marginBottom: '8px'
          }}>
            Interactive Technology Preview
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: '#246B43', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Experience the Core Agronomy Engines
          </h2>
          <p style={{ fontSize: '0.96rem', color: '#4B5563', maxWidth: '620px', margin: '8px auto 0' }}>
            Tested on real agricultural plots, APMC mandis, and certified regional soil profiles across India.
          </p>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '28px'
        }}>
          {[
            { id: 'doctor', label: 'AI Crop Doctor (Vision)', icon: Microscope },
            { id: 'mandi', label: 'APMC Mandi Arbitrage', icon: TrendingUp },
            { id: 'soil', label: 'Soil Health & NPK Map', icon: Leaf },
            { id: 'rakshak', label: 'Rakshak AI Companion', icon: Bot },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  borderRadius: '999px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  border: isSelected ? '1px solid #246B43' : '1px solid rgba(36, 107, 67, 0.12)',
                  background: isSelected ? '#246B43' : '#ffffff',
                  color: isSelected ? '#ffffff' : '#246B43',
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 4px 14px rgba(36, 107, 67, 0.18)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={16} color={isSelected ? '#38A169' : '#246B43'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display Container */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          border: '1.5px solid rgba(36, 107, 67, 0.14)',
          boxShadow: '0 16px 40px rgba(36, 107, 67, 0.08)',
          padding: '36px',
          maxWidth: '960px',
          margin: '0 auto'
        }}>
          {/* TAB 1: AI Vision Crop Doctor */}
          {activeTab === 'doctor' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', alignItems: 'center' }}>
              <div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#FEF3C7',
                  color: '#92400E',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '6px',
                  marginBottom: '12px'
                }}>
                  <Zap size={12} color="#F59E0B" />
                  <span>Computer Vision Diagnosis</span>
                </div>
                <h3 style={{ fontSize: '1.5rem', color: '#246B43', fontWeight: 800, marginBottom: '10px' }}>
                  Wheat Yellow Rust (Puccinia striiformis)
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#4B5563', lineHeight: 1.6, marginBottom: '16px' }}>
                  Identified from leaf coloration and chlorotic pustules. Detected at early vegetative stage with 98.2% statistical confidence.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#246B43' }}>
                    <CheckCircle2 size={16} color="#38A169" />
                    <span><strong>Organic Remedy:</strong> Neem oil extract (5ml/L) + Trichoderma viride</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#246B43' }}>
                    <CheckCircle2 size={16} color="#38A169" />
                    <span><strong>Chemical Intervention:</strong> Propiconazole 25% EC @ 1ml/L</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#246B43' }}>
                    <CheckCircle2 size={16} color="#38A169" />
                    <span><strong>Pre-Harvest Interval (PHI):</strong> 14 days safety window</span>
                  </div>
                </div>

                <button 
                  className="btn-primary"
                  onClick={() => onOpenLogin ? onOpenLogin() : onRoleSwitch('Farmer')}
                  style={{ background: '#246B43', borderRadius: '999px', padding: '10px 22px', fontSize: '0.88rem' }}
                >
                  <span>Test with your own crop photos</span>
                  <ArrowRight size={16} />
                </button>
              </div>

              {/* Graphic Card */}
              <div style={{
                background: '#F2FAF4',
                borderRadius: '18px',
                border: '1px solid rgba(56, 161, 105, 0.25)',
                padding: '24px',
                position: 'relative'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#246B43', textTransform: 'uppercase' }}>Sample Leaf Analysis</span>
                  <span style={{ fontSize: '0.72rem', background: '#38A169', color: '#ffffff', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>
                    98.2% Confidence
                  </span>
                </div>
                <div style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '12px',
                  border: '1px solid rgba(36, 107, 67, 0.10)'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Crop Family</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#246B43' }}>Wheat (Triticum aestivum)</div>
                  <div style={{ fontSize: '0.72rem', color: '#38A169', marginTop: '2px' }}>Agro-Zone V: Upper Gangetic Plains</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid rgba(36, 107, 67, 0.10)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#6B7280' }}>Severity Level</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#F59E0B' }}>Stage 2 (Mild)</div>
                  </div>
                  <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid rgba(36, 107, 67, 0.10)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#6B7280' }}>Spread Risk</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#EF4444' }}>High (Humid)</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: APMC Mandi Price Arbitrage */}
          {activeTab === 'mandi' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '1.35rem', color: '#246B43', fontWeight: 800 }}>
                    Real-Time Mandi Arbitrage Matrix
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: '#4B5563' }}>
                    Compare modal prices across nearby APMC mandis to maximize net realization.
                  </p>
                </div>
                <span style={{ fontSize: '0.75rem', background: '#F2FAF4', color: '#246B43', fontWeight: 700, padding: '4px 10px', borderRadius: '999px', border: '1px solid rgba(56, 161, 105, 0.2)' }}>
                  Crop: Sharbati Wheat
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {[
                  { name: 'Meerut Mandi (Sardhana Rd)', distance: '8 km', price: '₹2,275/qtl', trend: '+₹45 today', highlight: false },
                  { name: 'Hapur Mandi (G.T. Road)', distance: '34 km', price: '₹2,340/qtl', trend: '+₹110 premium', highlight: true, note: 'Recommended: Best Net Realization' },
                  { name: 'Modinagar Sub-Yard', distance: '19 km', price: '₹2,210/qtl', trend: '-₹20 discount', highlight: false },
                ].map((mandi, idx) => (
                  <div 
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      background: mandi.highlight ? '#F2FAF4' : '#F9FAFB',
                      border: mandi.highlight ? '1.5px solid #38A169' : '1px solid #E5E7EB',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#246B43', fontSize: '0.94rem' }}>{mandi.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Distance: {mandi.distance}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: mandi.highlight ? '#246B43' : '#1F2937' }}>
                        {mandi.price}
                      </div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: mandi.highlight ? '#38A169' : '#6B7280' }}>
                        {mandi.trend}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                background: '#FEF3C7',
                border: '1px solid #FDE68A',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '0.82rem',
                color: '#92400E',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Zap size={16} color="#F59E0B" />
                <span>
                  <strong>AI Arbitrage Insight:</strong> Transporting 100 quintals to Hapur Mandi offsets diesel expenses and nets an estimated <strong>+₹4,800 higher profit</strong> this Thursday.
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: Soil Health & NPK Map */}
          {activeTab === 'soil' && (
            <div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.35rem', color: '#246B43', fontWeight: 800 }}>
                  Soil Nutrient &amp; Fertility Profile
                </h3>
                <p style={{ fontSize: '0.84rem', color: '#4B5563' }}>
                  Calibrated to Indian Soil Health Card (SHC) standards.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                <div style={{ background: '#F2FAF4', border: '1px solid rgba(56, 161, 105, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#246B43', fontWeight: 700 }}>Nitrogen (N)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#246B43', marginTop: '4px' }}>182 kg/ha</div>
                  <div style={{ fontSize: '0.72rem', color: '#F59E0B', fontWeight: 700, marginTop: '2px' }}>Low (Needs Urea/FYM)</div>
                </div>

                <div style={{ background: '#F2FAF4', border: '1px solid rgba(56, 161, 105, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#246B43', fontWeight: 700 }}>Phosphorus (P)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#246B43', marginTop: '4px' }}>54 kg/ha</div>
                  <div style={{ fontSize: '0.72rem', color: '#38A169', fontWeight: 700, marginTop: '2px' }}>Optimal Range</div>
                </div>

                <div style={{ background: '#F2FAF4', border: '1px solid rgba(56, 161, 105, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#246B43', fontWeight: 700 }}>Potassium (K)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#246B43', marginTop: '4px' }}>218 kg/ha</div>
                  <div style={{ fontSize: '0.72rem', color: '#38A169', fontWeight: 700, marginTop: '2px' }}>High Fertility</div>
                </div>

                <div style={{ background: '#F2FAF4', border: '1px solid rgba(56, 161, 105, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#246B43', fontWeight: 700 }}>Soil pH Scale</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#246B43', marginTop: '4px' }}>6.8 pH</div>
                  <div style={{ fontSize: '0.72rem', color: '#38A169', fontWeight: 700, marginTop: '2px' }}>Neutral &amp; Healthy</div>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid rgba(36, 107, 67, 0.12)', borderRadius: '12px', padding: '16px' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43', marginBottom: '4px' }}>
                  Recommended Fertilizer Application Plan:
                </div>
                <div style={{ fontSize: '0.8rem', color: '#4B5563', lineHeight: 1.5 }}>
                  Apply 45 kg Urea in split dose at 21 days after sowing (DAS), combine with 4 tonnes of Farm Yard Manure (FYM) to elevate organic carbon.
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Rakshak Multi-Lingual Agronomist */}
          {activeTab === 'rakshak' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#246B43', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={22} color="#38A169" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#246B43', fontWeight: 800 }}>Rakshak AI Companion</h3>
                  <p style={{ fontSize: '0.78rem', color: '#6B7280' }}>Trained on verified ICAR Package of Practices • Speaks 12 Indian Languages</p>
                </div>
              </div>

              {/* Chat Simulation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                {/* Farmer Message */}
                <div style={{ alignSelf: 'flex-end', background: '#246B43', color: '#ffffff', padding: '12px 18px', borderRadius: '16px 16px 2px 16px', maxWidth: '80%', fontSize: '0.86rem' }}>
                  मेरी गेहूं की फसल 35 दिन की हो गई है। पहली सिंचाई के बाद कौन सा खाद देना सबसे सही रहेगा?
                </div>

                {/* Rakshak Response */}
                <div style={{ alignSelf: 'flex-start', background: '#F2FAF4', border: '1px solid rgba(56, 161, 105, 0.25)', color: '#246B43', padding: '14px 18px', borderRadius: '16px 16px 16px 2px', maxWidth: '85%', fontSize: '0.86rem', lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} color="#38A169" />
                    <span>Rakshak Krishi Paramarsh</span>
                  </div>
                  गेहूं में पहली सिंचाई (CRI स्टेज - 21-25 दिन) के बाद कल्ले फूटने (Tillering) का समय होता है। 
                  प्रति एकड़ <strong>45 किग्रा यूरिया</strong> के साथ <strong>5 किग्रा जिंक सल्फेट (33%)</strong> का छिड़काव करें। इससे कल्लों की संख्या बढ़ेगी और पत्तियां हरी-भरी रहेंगी।
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <button
                  className="btn-primary"
                  onClick={() => onOpenLogin ? onOpenLogin() : onRoleSwitch('Farmer')}
                  style={{ background: '#246B43', borderRadius: '999px', padding: '10px 22px', fontSize: '0.88rem' }}
                >
                  <MessageSquare size={16} />
                  <span>Start a free consultation with Rakshak AI</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 6. 3-Step Harvest Success Workflow */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto 72px',
        padding: '0 16px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.14em', color: '#38A169', textTransform: 'uppercase', marginBottom: '8px' }}>
            Workflow for Producers &amp; Buyers
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: '#246B43', fontWeight: 800, letterSpacing: '-0.02em' }}>
            How Agri-Wise Powers Every Harvest
          </h2>
          <p style={{ fontSize: '0.96rem', color: '#4B5563', maxWidth: '580px', margin: '8px auto 0' }}>
            From pre-sowing soil diagnostics to guaranteed doorstep mandi settlement.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {farmerSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div 
                key={idx}
                style={{
                  background: '#ffffff',
                  borderRadius: '20px',
                  padding: '32px 24px',
                  border: '1px solid rgba(36, 107, 67, 0.12)',
                  boxShadow: '0 8px 24px rgba(36, 107, 67, 0.04)',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: '#F2FAF4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={22} color="#38A169" />
                  </div>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'rgba(36, 107, 67, 0.15)', letterSpacing: '-0.04em' }}>
                    {step.num}
                  </span>
                </div>

                <div style={{
                  display: 'inline-block',
                  background: '#FEF3C7',
                  color: '#92400E',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  marginBottom: '10px'
                }}>
                  {step.highlight}
                </div>

                <h3 style={{ fontSize: '1.2rem', color: '#246B43', fontWeight: 800, marginBottom: '8px' }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#4B5563', lineHeight: 1.6 }}>
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7. Four Feature Pillars Grid in warm clean cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '24px',
        maxWidth: '1240px',
        margin: '0 auto 72px',
        padding: '0 16px'
      }}>
        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(36, 107, 67, 0.10)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <Leaf size={20} color="#38A169" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#246B43', fontWeight: 700, marginBottom: '8px' }}>AI Crop Recommender</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Trained Random Forest classifier matching 22 agricultural crops to soil Nitrogen, Phosphorus, Potassium, pH, and precipitation profiles.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(36, 107, 67, 0.10)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <ShieldCheck size={20} color="#EF4444" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#246B43', fontWeight: 700, marginBottom: '8px' }}>Vision Disease Scanner</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Rapid leaf pathology identification with organic biocontrol remedies and chemical intervention schedules.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(36, 107, 67, 0.10)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <CloudSun size={20} color="#F59E0B" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#246B43', fontWeight: 700, marginBottom: '8px' }}>Weather &amp; Rakshak AI</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Micro-climate agricultural advisories plus Rakshak, our intelligent AI assistant citing verified agronomy manuals.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(36, 107, 67, 0.10)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <ShoppingBag size={20} color="#38A169" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#246B43', fontWeight: 700, marginBottom: '8px' }}>Direct Mandi Marketplace</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Disintermediate produce sales, track 90-day demand corridors, and fulfill purchase orders directly with institutional buyers.
          </p>
        </div>
      </div>

      {/* 8. Verified Farmer & Stakeholder Testimonials */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto 72px',
        padding: '0 16px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.14em', color: '#38A169', textTransform: 'uppercase', marginBottom: '8px' }}>
            Ground Realities &amp; Impact
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: '#246B43', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Trusted by Growers &amp; FPOs Across India
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {testimonials.map((item, idx) => (
            <div 
              key={idx}
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '28px',
                border: '1px solid rgba(36, 107, 67, 0.12)',
                boxShadow: '0 8px 24px rgba(36, 107, 67, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                {/* 5 Amber Stars */}
                <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
                  {[...Array(item.stars)].map((_, i) => (
                    <Star key={i} size={16} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>

                <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.6, fontStyle: 'italic', marginBottom: '18px' }}>
                  "{item.quote}"
                </p>
              </div>

              <div>
                <div style={{
                  display: 'inline-block',
                  background: '#F2FAF4',
                  color: '#246B43',
                  fontWeight: 700,
                  fontSize: '0.74rem',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  marginBottom: '12px'
                }}>
                  {item.stat}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#246B43',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.9rem'
                  }}>
                    {item.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#246B43' }}>{item.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#6B7280' }}>{item.role} • {item.location}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 9. Institutional Security & Compliance Bar */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto 72px',
        padding: '0 16px'
      }}>
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '24px 32px',
          border: '1px solid rgba(36, 107, 67, 0.12)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldCheck size={24} color="#38A169" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43' }}>ICAR &amp; IMD Aligned</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>Verified agronomy datasets</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Lock size={22} color="#38A169" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43' }}>Bank-Grade Security</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>256-bit encrypted records</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Users size={22} color="#38A169" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43' }}>APMC Verified Traders</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>KYC certified institutional buyers</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Globe size={22} color="#38A169" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#246B43' }}>Rural Offline PWA</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>Reliable in 2G/3G conditions</div>
            </div>
          </div>
        </div>
      </div>

      {/* 10. High-Impact Closing Call to Action */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '0 16px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #246B43 0%, #1E5C3A 50%, #17492D 100%)',
          borderRadius: '28px',
          padding: '60px 32px',
          textAlign: 'center',
          color: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(36, 107, 67, 0.25)'
        }}>
          {/* Subtle glow background */}
          <div style={{
            position: 'absolute',
            top: '-50%',
            right: '-10%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'rgba(56, 161, 105, 0.15)',
            filter: 'blur(80px)',
            pointerEvents: 'none'
          }} />

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(56, 161, 105, 0.20)',
            border: '1px solid rgba(56, 161, 105, 0.40)',
            borderRadius: '999px',
            padding: '6px 14px',
            fontSize: '0.78rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: '#B7E4C7',
            textTransform: 'uppercase',
            marginBottom: '20px'
          }}>
            <Sprout size={14} color="#38A169" />
            <span>Join India's Modern Agricultural Revolution</span>
          </div>

          <h2 style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '16px' }}>
            Empower Your Farm with Actionable Intelligence
          </h2>

          <p style={{ fontSize: '1.05rem', color: '#B7E4C7', maxWidth: '600px', margin: '0 auto 32px', lineHeight: 1.6 }}>
            Access computer vision disease diagnosis, real-time APMC price forecasts, and direct buyer fulfillment — free for all Indian farmers.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <button 
              className="btn-primary"
              onClick={() => onOpenLogin ? onOpenLogin() : onRoleSwitch('Farmer')}
              style={{
                background: '#38A169',
                color: '#246B43',
                fontWeight: 800,
                padding: '16px 36px',
                fontSize: '1rem',
                borderRadius: '999px',
                boxShadow: '0 8px 24px rgba(56, 161, 105, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>{t('landing.ctaFarmer', 'Launch Farmer Dashboard')}</span>
              <ArrowRight size={18} color="#246B43" />
            </button>

            <button 
              onClick={() => onOpenLogin && onOpenLogin()}
              style={{
                background: 'rgba(255, 255, 255, 0.10)',
                border: '1.5px solid rgba(255, 255, 255, 0.25)',
                color: '#ffffff',
                fontWeight: 700,
                padding: '15px 30px',
                fontSize: '0.96rem',
                borderRadius: '999px',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)'
              }}
            >
              Custom Sign-in / Register
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
