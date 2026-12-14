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
    { value: '4.8L+', label: 'Acres Monitored', sub: 'Across 28 Indian States', icon: Leaf, color: '#4B915C', bg: '#F6F8F1' },
    { value: '₹18.4 Cr+', label: 'Mandi Trade Volume', sub: '0% Middleman Brokerage', icon: TrendingUp, color: '#C98A1A', bg: '#FDF5DF' },
    { value: '98.4%', label: 'Diagnostic Precision', sub: '14+ Leaf Pathology Models', icon: Microscope, color: '#4B915C', bg: '#F6F8F1' },
    { value: '12+', label: 'Regional Languages', sub: 'Native Voice & Script Support', icon: Globe, color: '#4B915C', bg: '#C7DFC2' }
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
            gap: '7px',
            background: '#FBF0D6',
            border: '1px solid #EAD094',
            borderRadius: '6px',
            padding: '5px 11px',
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: '#7C4A27',
            marginBottom: '18px'
          }}>
            <span>Field Intelligence &amp; Mandi Network</span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(2.25rem, 4vw, 3.4rem)',
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            fontWeight: 800,
            marginBottom: '18px',
            color: '#1D221B'
          }}>
            <span style={{ display: 'block' }}>{t('landing.heroTitle1', 'Practical farm management for')}</span>
            <span style={{ color: '#4B915C' }}>{t('landing.heroTitleAccent', 'Indian growers.')}</span>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem', color: '#4B915C', fontWeight: 600 }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={14} color="#4B915C" strokeWidth={3} />
              </div>
              <span>Keep farm and crop records unified with automated satellite weather</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem', color: '#4B915C', fontWeight: 600 }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={14} color="#4B915C" strokeWidth={3} />
              </div>
              <span>Instant AI disease scanner with organic biocontrol & chemical guides</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem', color: '#4B915C', fontWeight: 600 }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={14} color="#4B915C" strokeWidth={3} />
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
                background: '#CBEAD1',
                padding: '12px 24px',
                fontSize: '0.94rem',
                borderRadius: '8px',
                boxShadow: '0 2px 6px rgba(29, 34, 27, 0.14)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>{t('landing.ctaFarmer', 'Launch Farmer Dashboard')}</span>
              <ArrowRight size={17} />
            </button>

            <button 
              className="btn-outline"
              onClick={() => {
                const el = document.getElementById('interactive-engine');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                padding: '11px 20px',
                fontSize: '0.92rem',
                borderRadius: '8px',
                border: '1px solid #C68314',
                color: '#7C4A27',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#FBF0D6',
                cursor: 'pointer'
              }}
            >
              <span>Explore Platform</span>
            </button>

            <button
              onClick={() => onOpenLogin && onOpenLogin()}
              style={{
                background: 'none',
                border: 'none',
                color: '#4B915C',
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
            <ShieldCheck size={16} color="#4B915C" />
            <span>Role-isolated encryption • Zero commercial data sharing with third parties</span>
          </div>
        </div>

        {/* Right Hero Column: Field Image */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '520px',
            borderRadius: '14px',
            boxShadow: '0 8px 24px rgba(124, 74, 39, 0.12)',
            border: '2px solid #EAD094',
            background: '#FFFFFF',
            padding: '6px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: '100%',
              aspectRatio: '16 / 10',
              borderRadius: '10px',
              overflow: 'hidden',
              position: 'relative',
              background: '#CBEAD1'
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
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 10px 6px',
              marginTop: '4px',
              borderRadius: '8px',
              background: '#FAF7EE',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Leaf size={15} color="#4B915C" />
                <span style={{ fontSize: '0.80rem', fontWeight: 700, color: '#4B915C' }}>Crop &amp; Soil Records</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={15} color="#C68314" />
                <span style={{ fontSize: '0.80rem', fontWeight: 700, color: '#7C4A27' }}>Direct APMC Mandi Trade</span>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: '16px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: '#4E544E'
          }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#CBEAD1' }}></span>
            <span>Real-time Regional Telemetry</span>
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
          border: '1px solid rgba(24, 27, 24, 0.10)',
          boxShadow: '0 4px 18px rgba(24, 27, 24, 0.04)',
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
            borderRight: '1px solid rgba(24, 27, 24, 0.10)'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#CBEAD1', display: 'inline-block' }}></span>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4B915C', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Live Mandi APMC Telemetry
            </span>
          </div>

          {/* Ticker Items */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1, minWidth: 'max-content' }}>
            {mandiTicker.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
                <span style={{ fontWeight: 700, color: '#4B915C' }}>{item.crop}</span>
                <span style={{ fontSize: '0.72rem', color: '#6B7280' }}>({item.mandi})</span>
                <span style={{ fontWeight: 800, color: '#4B915C' }}>{item.price}/{item.unit}</span>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: item.up ? '#4B915C' : '#EF4444',
                  background: item.up ? '#F6F8F1' : '#FEE2E2',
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
                  border: '1px solid rgba(24, 27, 24, 0.09)',
                  boxShadow: '0 4px 16px rgba(24, 27, 24, 0.03)',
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
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#4B915C', lineHeight: 1.1 }}>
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
            color: '#4B915C',
            textTransform: 'uppercase',
            marginBottom: '8px'
          }}>
            Interactive Technology Preview
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: '#1D221B', fontWeight: 800, letterSpacing: '-0.02em' }}>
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
                  border: isSelected ? '1px solid #6EC081' : '1px solid rgba(24, 27, 24, 0.10)',
                  background: isSelected ? '#CBEAD1' : '#ffffff',
                  color: isSelected ? '#1D2B20' : '#2F6B3E',
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 4px 14px rgba(24, 27, 24, 0.08)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={16} color={isSelected ? '#1D2B20' : '#2F6B3E'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display Container */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          border: '1.5px solid rgba(24, 27, 24, 0.12)',
          boxShadow: '0 16px 40px rgba(24, 27, 24, 0.06)',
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
                  background: '#FDF5DF',
                  color: '#92400E',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '6px',
                  marginBottom: '12px'
                }}>
                  <Zap size={12} color="#C98A1A" />
                  <span>Computer Vision Diagnosis</span>
                </div>
                <h3 style={{ fontSize: '1.5rem', color: '#1D221B', fontWeight: 800, marginBottom: '10px' }}>
                  Wheat Yellow Rust (Puccinia striiformis)
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#4B5563', lineHeight: 1.6, marginBottom: '16px' }}>
                  Identified from leaf coloration and chlorotic pustules. Detected at early vegetative stage with 98.2% statistical confidence.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#4B915C' }}>
                    <CheckCircle2 size={16} color="#4B915C" />
                    <span><strong>Organic Remedy:</strong> Neem oil extract (5ml/L) + Trichoderma viride</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#4B915C' }}>
                    <CheckCircle2 size={16} color="#4B915C" />
                    <span><strong>Chemical Intervention:</strong> Propiconazole 25% EC @ 1ml/L</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#4B915C' }}>
                    <CheckCircle2 size={16} color="#4B915C" />
                    <span><strong>Pre-Harvest Interval (PHI):</strong> 14 days safety window</span>
                  </div>
                </div>

                <button 
                  className="btn-primary"
                  onClick={() => onOpenLogin ? onOpenLogin() : onRoleSwitch('Farmer')}
                  style={{ background: '#CBEAD1', borderRadius: '999px', padding: '10px 22px', fontSize: '0.88rem' }}
                >
                  <span>Test with your own crop photos</span>
                  <ArrowRight size={16} />
                </button>
              </div>

              {/* Graphic Card */}
              <div style={{
                background: '#F6F8F1',
                borderRadius: '18px',
                border: '1px solid rgba(72, 142, 86, 0.25)',
                padding: '24px',
                position: 'relative'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4B915C', textTransform: 'uppercase' }}>Sample Leaf Analysis</span>
                  <span style={{ fontSize: '0.72rem', background: '#CBEAD1', color: '#1D2B20', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>
                    98.2% Confidence
                  </span>
                </div>
                <div style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '12px',
                  border: '1px solid rgba(24, 27, 24, 0.09)'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Crop Family</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#4B915C' }}>Wheat (Triticum aestivum)</div>
                  <div style={{ fontSize: '0.72rem', color: '#4B915C', marginTop: '2px' }}>Agro-Zone V: Upper Gangetic Plains</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid rgba(24, 27, 24, 0.09)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#6B7280' }}>Severity Level</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#C98A1A' }}>Stage 2 (Mild)</div>
                  </div>
                  <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid rgba(24, 27, 24, 0.09)' }}>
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
                  <h3 style={{ fontSize: '1.35rem', color: '#1D221B', fontWeight: 800 }}>
                    Real-Time Mandi Arbitrage Matrix
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: '#4B5563' }}>
                    Compare modal prices across nearby APMC mandis to maximize net realization.
                  </p>
                </div>
                <span style={{ fontSize: '0.75rem', background: '#F6F8F1', color: '#4B915C', fontWeight: 700, padding: '4px 10px', borderRadius: '999px', border: '1px solid rgba(72, 142, 86, 0.2)' }}>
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
                      background: mandi.highlight ? '#F6F8F1' : '#F9FAFB',
                      border: mandi.highlight ? '1.5px solid #6EC081' : '1px solid #E5E7EB',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#4B915C', fontSize: '0.94rem' }}>{mandi.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Distance: {mandi.distance}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: mandi.highlight ? '#4B915C' : '#1F2937' }}>
                        {mandi.price}
                      </div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: mandi.highlight ? '#4B915C' : '#6B7280' }}>
                        {mandi.trend}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                background: '#FDF5DF',
                border: '1px solid #F2DC9B',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '0.82rem',
                color: '#92400E',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Zap size={16} color="#C98A1A" />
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
                <h3 style={{ fontSize: '1.35rem', color: '#1D221B', fontWeight: 800 }}>
                  Soil Nutrient &amp; Fertility Profile
                </h3>
                <p style={{ fontSize: '0.84rem', color: '#4B5563' }}>
                  Calibrated to Indian Soil Health Card (SHC) standards.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                <div style={{ background: '#F6F8F1', border: '1px solid rgba(72, 142, 86, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#4B915C', fontWeight: 700 }}>Nitrogen (N)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4B915C', marginTop: '4px' }}>182 kg/ha</div>
                  <div style={{ fontSize: '0.72rem', color: '#C98A1A', fontWeight: 700, marginTop: '2px' }}>Low (Needs Urea/FYM)</div>
                </div>

                <div style={{ background: '#F6F8F1', border: '1px solid rgba(72, 142, 86, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#4B915C', fontWeight: 700 }}>Phosphorus (P)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4B915C', marginTop: '4px' }}>54 kg/ha</div>
                  <div style={{ fontSize: '0.72rem', color: '#4B915C', fontWeight: 700, marginTop: '2px' }}>Optimal Range</div>
                </div>

                <div style={{ background: '#F6F8F1', border: '1px solid rgba(72, 142, 86, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#4B915C', fontWeight: 700 }}>Potassium (K)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4B915C', marginTop: '4px' }}>218 kg/ha</div>
                  <div style={{ fontSize: '0.72rem', color: '#4B915C', fontWeight: 700, marginTop: '2px' }}>High Fertility</div>
                </div>

                <div style={{ background: '#F6F8F1', border: '1px solid rgba(72, 142, 86, 0.2)', padding: '16px', borderRadius: '14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#4B915C', fontWeight: 700 }}>Soil pH Scale</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4B915C', marginTop: '4px' }}>6.8 pH</div>
                  <div style={{ fontSize: '0.72rem', color: '#4B915C', fontWeight: 700, marginTop: '2px' }}>Neutral &amp; Healthy</div>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid rgba(24, 27, 24, 0.10)', borderRadius: '12px', padding: '16px' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B915C', marginBottom: '4px' }}>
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
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#CBEAD1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={22} color="#4B915C" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#1D221B', fontWeight: 800 }}>Rakshak AI Companion</h3>
                  <p style={{ fontSize: '0.78rem', color: '#6B7280' }}>Trained on verified ICAR Package of Practices • Speaks 12 Indian Languages</p>
                </div>
              </div>

              {/* Chat Simulation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                {/* Farmer Message */}
                <div style={{ alignSelf: 'flex-end', background: '#CBEAD1', color: '#1D2B20', padding: '12px 18px', borderRadius: '16px 16px 2px 16px', maxWidth: '80%', fontSize: '0.86rem' }}>
                  मेरी गेहूं की फसल 35 दिन की हो गई है। पहली सिंचाई के बाद कौन सा खाद देना सबसे सही रहेगा?
                </div>

                {/* Rakshak Response */}
                <div style={{ alignSelf: 'flex-start', background: '#F6F8F1', border: '1px solid rgba(72, 142, 86, 0.25)', color: '#4B915C', padding: '14px 18px', borderRadius: '16px 16px 16px 2px', maxWidth: '85%', fontSize: '0.86rem', lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} color="#4B915C" />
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
                  style={{ background: '#CBEAD1', borderRadius: '999px', padding: '10px 22px', fontSize: '0.88rem' }}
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
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.14em', color: '#4B915C', textTransform: 'uppercase', marginBottom: '8px' }}>
            Workflow for Producers &amp; Buyers
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: '#1D221B', fontWeight: 800, letterSpacing: '-0.02em' }}>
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
                  border: '1px solid rgba(24, 27, 24, 0.10)',
                  boxShadow: '0 8px 24px rgba(24, 27, 24, 0.03)',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: '#F6F8F1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={22} color="#4B915C" />
                  </div>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'rgba(24, 27, 24, 0.12)', letterSpacing: '-0.04em' }}>
                    {step.num}
                  </span>
                </div>

                <div style={{
                  display: 'inline-block',
                  background: '#FDF5DF',
                  color: '#92400E',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  marginBottom: '10px'
                }}>
                  {step.highlight}
                </div>

                <h3 style={{ fontSize: '1.2rem', color: '#1D221B', fontWeight: 800, marginBottom: '8px' }}>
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
        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(24, 27, 24, 0.09)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <Leaf size={20} color="#4B915C" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#1D221B', fontWeight: 700, marginBottom: '8px' }}>AI Crop Recommender</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Trained Random Forest classifier matching 22 agricultural crops to soil Nitrogen, Phosphorus, Potassium, pH, and precipitation profiles.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(24, 27, 24, 0.09)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <ShieldCheck size={20} color="#EF4444" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#1D221B', fontWeight: 700, marginBottom: '8px' }}>Vision Disease Scanner</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Rapid leaf pathology identification with organic biocontrol remedies and chemical intervention schedules.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(24, 27, 24, 0.09)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#FDF5DF', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <CloudSun size={20} color="#C98A1A" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#1D221B', fontWeight: 700, marginBottom: '8px' }}>Weather &amp; Rakshak AI</h3>
          <p style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.5 }}>
            Micro-climate agricultural advisories plus Rakshak, our intelligent AI assistant citing verified agronomy manuals.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px', background: '#ffffff', border: '1px solid rgba(24, 27, 24, 0.09)' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: '#F6F8F1', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <ShoppingBag size={20} color="#4B915C" />
          </div>
          <h3 style={{ fontSize: '1.18rem', color: '#1D221B', fontWeight: 700, marginBottom: '8px' }}>Direct Mandi Marketplace</h3>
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
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.14em', color: '#4B915C', textTransform: 'uppercase', marginBottom: '8px' }}>
            Ground Realities &amp; Impact
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: '#1D221B', fontWeight: 800, letterSpacing: '-0.02em' }}>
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
                border: '1px solid rgba(24, 27, 24, 0.10)',
                boxShadow: '0 8px 24px rgba(24, 27, 24, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                {/* 5 Amber Stars */}
                <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
                  {[...Array(item.stars)].map((_, i) => (
                    <Star key={i} size={16} fill="#C98A1A" color="#C98A1A" />
                  ))}
                </div>

                <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.6, fontStyle: 'italic', marginBottom: '18px' }}>
                  "{item.quote}"
                </p>
              </div>

              <div>
                <div style={{
                  display: 'inline-block',
                  background: '#F6F8F1',
                  color: '#4B915C',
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
                    background: '#CBEAD1',
                    color: '#1D2B20',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.9rem'
                  }}>
                    {item.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#4B915C' }}>{item.name}</div>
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
          border: '1px solid rgba(24, 27, 24, 0.10)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldCheck size={24} color="#4B915C" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B915C' }}>ICAR &amp; IMD Aligned</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>Verified agronomy datasets</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Lock size={22} color="#4B915C" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B915C' }}>Bank-Grade Security</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>256-bit encrypted records</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Users size={22} color="#4B915C" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B915C' }}>APMC Verified Traders</div>
              <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>KYC certified institutional buyers</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Globe size={22} color="#4B915C" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B915C' }}>Rural Offline PWA</div>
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
          background: '#EAF6EC',
          border: '1px solid #B5DFBE',
          borderRadius: '16px',
          padding: '48px 32px',
          textAlign: 'center',
          color: '#1D2B20',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(29, 43, 32, 0.06)'
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#FBF0D6',
            border: '1px solid #EAD094',
            borderRadius: '8px',
            padding: '5px 12px',
            fontSize: '0.76rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            color: '#7C4A27',
            textTransform: 'uppercase',
            marginBottom: '18px'
          }}>
            <Sprout size={14} color="#4B915C" />
            <span>Join India's Modern Agricultural Network</span>
          </div>

          <h2 style={{ fontSize: 'clamp(1.8rem, 3.4vw, 2.6rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '14px', color: '#1D221B' }}>
            Empower Your Farm with Actionable Intelligence
          </h2>

          <p style={{ fontSize: '1.0rem', color: '#3E5242', maxWidth: '600px', margin: '0 auto 28px', lineHeight: 1.6 }}>
            Access computer vision disease diagnosis, real-time APMC price forecasts, and direct buyer fulfillment — built for Indian farmers.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button 
              className="btn-primary"
              onClick={() => onOpenLogin ? onOpenLogin() : onRoleSwitch('Farmer')}
              style={{
                background: '#CBEAD1',
                border: '1px solid #8FD19E',
                color: '#1D2B20',
                fontWeight: 800,
                padding: '13px 28px',
                fontSize: '0.96rem',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>{t('landing.ctaFarmer', 'Launch Farmer Dashboard')}</span>
              <ArrowRight size={18} color="#1D2B20" />
            </button>

            <button 
              onClick={() => onOpenLogin && onOpenLogin()}
              style={{
                background: '#FFFFFF',
                border: '1px solid #C68314',
                color: '#7C4A27',
                fontWeight: 700,
                padding: '12px 26px',
                fontSize: '0.94rem',
                borderRadius: '8px',
                cursor: 'pointer'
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
