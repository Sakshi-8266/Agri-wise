import React, { useState, useEffect } from 'react';
import { 
  X, User, Lock, Mail, Phone, ShieldCheck, 
  ArrowRight, ArrowLeft, CheckCircle2, AlertTriangle, Users, 
  ShoppingBag, Sparkles, KeyRound, Send, RefreshCw, Eye, EyeOff,
  Briefcase, Truck, Sprout, ShieldAlert, Check, HelpCircle
} from 'lucide-react';
import { api, DEMO_ACCOUNTS } from '../api';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSelector from './LanguageSelector';
import CustomAgriLogo from './CustomAgriLogo';

// Rotating ICAR Agronomy tips for the mascot card
const AGRONOMY_TIPS = [
  {
    category: 'ICAR Agronomy',
    title: 'Soil Nutrient Optimization',
    quote: '"Soil testing before sowing saves up to 25% on chemical N-P-K fertilizer and preserves soil microbes."',
    color: '#38A169'
  },
  {
    category: 'Crop Protection',
    title: 'Biocontrol Inoculation',
    quote: '"Apply Trichoderma viride or Pseudomonas in evening hours to prevent sunlight degradation of beneficial spores."',
    color: '#246B43'
  },
  {
    category: 'Mandi Intelligence',
    title: 'Holding & Modal Realization',
    quote: '"Mandi modal prices typically peak on Wednesdays and Thursdays when inter-state processors consolidate orders."',
    color: '#F59E0B'
  },
  {
    category: 'Water Conservation',
    title: 'Micro-Irrigation Dosage',
    quote: '"Solar drip fertigation cuts water loss by 40% and delivers water-soluble nutrients directly to the root zone."',
    color: '#0284C7'
  }
];

export default function AuthModal({ isOpen, onClose, onLoginSuccess, onRoleSwitch }) {
  const { t, currentLang } = useLanguage();
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'register'
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' | 'otp'
  const [showPassword, setShowPassword] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Email OTP state
  const [otpEmail, setOtpEmail] = useState('farmer@agriwise.com');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDeliveryInfo, setOtpDeliveryInfo] = useState(null);
  const [otpTimer, setOtpTimer] = useState(0);

  // Standard Form state
  const [form, setForm] = useState({
    name: '',
    email: 'farmer@agriwise.com',
    password: 'Farmer@123',
    phone: '',
    role: 'Farmer',
    preferred_language: currentLang || 'en'
  });

  // Handle escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Handle Send OTP via Free External Email Service
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!otpEmail || !otpEmail.includes('@')) {
      setAuthError('Please enter a valid email address');
      return;
    }

    setAuthError('');
    setAuthSuccess('');
    setLoading(true);

    try {
      const res = await api.sendEmailOtp(otpEmail);
      setOtpSent(true);
      setOtpDeliveryInfo(res);
      setAuthSuccess(`Security verification code dispatched to ${otpEmail}`);
      
      // Auto-populate for seamless demo/testing if demo_otp returned
      if (res.demo_otp) {
        setOtpCode(res.demo_otp);
      }

      setOtpTimer(60);
      const timerInterval = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setAuthError(err.message || 'Failed to dispatch email OTP. Please verify email address.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length !== 6) {
      setAuthError('Please enter the complete 6-digit verification code');
      return;
    }

    setAuthError('');
    setLoading(true);
    try {
      const res = await api.verifyEmailOtp(otpEmail, otpCode);
      if (onLoginSuccess) onLoginSuccess(res.user);
      onClose();
    } catch (err) {
      setAuthError(err.message || 'Invalid or expired OTP code');
    } finally {
      setLoading(false);
    }
  };

  // Handle Quick Demo Login
  const handleQuickDemoLogin = async (roleKey) => {
    setAuthError('');
    setLoading(true);
    try {
      const acc = DEMO_ACCOUNTS[roleKey];
      const res = await api.login(acc.email, acc.password);
      if (onLoginSuccess) {
        onLoginSuccess(res.user);
      } else if (onRoleSwitch) {
        await onRoleSwitch(roleKey);
      }
      onClose();
    } catch (err) {
      setAuthError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle Password Login & Register
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      if (authMode === 'register') {
        const res = await api.register(form);
        if (onLoginSuccess) onLoginSuccess(res.user);
      } else {
        const res = await api.login(form.email, form.password);
        if (onLoginSuccess) onLoginSuccess(res.user);
      }
      onClose();
    } catch (err) {
      setAuthError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  const currentTip = AGRONOMY_TIPS[tipIndex];

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        background: '#FAF8F5',
        zIndex: 1300,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* 1. TOP HEADER BAR */}
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid rgba(36, 107, 67, 0.10)',
        padding: '14px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        {/* Left: Back to Public Portal */}
        <button
          onClick={onClose}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ffffff',
            border: '1.5px solid rgba(36, 107, 67, 0.16)',
            borderRadius: '999px',
            padding: '8px 18px',
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#246B43',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 6px rgba(36, 107, 67, 0.04)'
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = '#38A169';
            e.currentTarget.style.background = '#F2FAF4';
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.16)';
            e.currentTarget.style.background = '#ffffff';
          }}
        >
          <ArrowLeft size={16} color="#246B43" />
          <span>Back to Public Portal</span>
        </button>

        {/* Center: Brand & Desk Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: '#246B43',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sprout size={18} color="#38A169" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#246B43', letterSpacing: '-0.02em' }}>
              agriwise
            </span>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6B7280', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              AUTHENTICATION DESK
            </span>
          </div>
        </div>

        {/* Right: Language Selector & Close */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <LanguageSelector variant="compact" />
          <button
            onClick={onClose}
            style={{
              background: '#F2FAF4',
              border: 'none',
              color: '#246B43',
              cursor: 'pointer',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      {/* 2. MAIN TWO-COLUMN CONTAINER */}
      <main style={{
        maxWidth: '1180px',
        width: '100%',
        margin: '36px auto 60px',
        padding: '0 24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '36px',
        alignItems: 'start'
      }}>
        
        {/* LEFT COLUMN: Mascot + Agronomy Tip + ICAR Badges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Card 1: Kisan Mitra Mascot Card */}
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1.5px solid rgba(36, 107, 67, 0.12)',
            padding: '32px 24px',
            textAlign: 'center',
            boxShadow: '0 12px 32px rgba(36, 107, 67, 0.05)',
            position: 'relative'
          }}>
            {/* Mascot Vector SVG */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <svg width="170" height="170" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Concentric ambient rings */}
                <circle cx="90" cy="90" r="86" stroke="#B7E4C7" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.8" />
                <circle cx="90" cy="90" r="76" fill="#F2FAF4" />
                <circle cx="90" cy="90" r="66" fill="#DDF3E4" opacity="0.5" />
                
                {/* Floating leaves */}
                <g transform="translate(24, 40) rotate(-15)">
                  <circle cx="8" cy="8" r="10" fill="#ffffff" />
                  <path d="M 5 11 C 5 7 8 5 11 5 C 11 9 8 11 5 11 Z" fill="#38A169" />
                </g>
                <g transform="translate(142, 38) rotate(15)">
                  <circle cx="8" cy="8" r="10" fill="#ffffff" />
                  <path d="M 5 11 C 5 7 8 5 11 5 C 11 9 8 11 5 11 Z" fill="#38A169" />
                </g>

                {/* Body / Field Vest */}
                <path d="M 52 144 C 52 118 70 114 90 114 C 110 114 128 118 128 144 Z" fill="#246B43" />
                {/* White Shirt Collar */}
                <path d="M 76 114 L 90 134 L 104 114 Z" fill="#ffffff" />
                {/* Badge on vest */}
                <circle cx="114" cy="130" r="4.5" fill="#38A169" />

                {/* Neck */}
                <rect x="83" y="102" width="14" height="16" rx="4" fill="#FBD5B5" />

                {/* Head / Face */}
                <ellipse cx="90" cy="80" rx="26" ry="28" fill="#FCE7D2" />
                {/* Ears */}
                <ellipse cx="64" cy="80" rx="4.5" ry="7" fill="#FBD5B5" />
                <ellipse cx="116" cy="80" rx="4.5" ry="7" fill="#FBD5B5" />

                {/* Eyes with friendly sparkle */}
                <ellipse cx="80" cy="78" rx="3.2" ry="3.8" fill="#1F2937" />
                <circle cx="81.5" cy="76.8" r="1" fill="#ffffff" />
                <ellipse cx="100" cy="78" rx="3.2" ry="3.8" fill="#1F2937" />
                <circle cx="101.5" cy="76.8" r="1" fill="#ffffff" />

                {/* Eyebrows */}
                <path d="M 75 72 Q 80 69 85 72" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M 95 72 Q 100 69 105 72" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />

                {/* Smile */}
                <path d="M 82 89 Q 90 97 98 89" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                {/* Cheeks */}
                <circle cx="74" cy="85" r="4" fill="#FCA5A5" opacity="0.6" />
                <circle cx="106" cy="85" r="4" fill="#FCA5A5" opacity="0.6" />

                {/* Cap / Turban in Warm Amber (#F59E0B) */}
                <path d="M 64 70 C 64 50 74 42 90 42 C 106 42 116 50 116 70 Z" fill="#F59E0B" />
                <ellipse cx="90" cy="68" rx="27" ry="6" fill="#D97706" />
                {/* Cap Emblem */}
                <circle cx="90" cy="54" r="5" fill="#ffffff" />
                <path d="M 88 56 C 88 53 90 52 92 52 C 92 55 90 56 88 56 Z" fill="#246B43" />

                {/* Headset with mic boom */}
                <path d="M 62 76 C 60 76 58 78 58 82 C 58 86 60 88 62 88" stroke="#246B43" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M 64 74 Q 90 40 116 74" stroke="#246B43" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.4" />
                <path d="M 62 84 Q 68 98 80 96" stroke="#246B43" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <circle cx="81" cy="96" r="3.5" fill="#38A169" />
              </svg>
            </div>

            {/* Mascot Pill Badge */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#246B43',
              color: '#ffffff',
              padding: '6px 14px',
              borderRadius: '999px',
              boxShadow: '0 4px 12px rgba(36, 107, 67, 0.20)'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38A169', boxShadow: '0 0 8px #38A169' }}></span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                Kisan Mitra (किसान मित्र)
              </span>
              <span style={{
                fontSize: '0.66rem',
                fontWeight: 800,
                background: '#38A169',
                color: '#246B43',
                padding: '2px 6px',
                borderRadius: '4px',
                letterSpacing: '0.06em'
              }}>
                AI MASCOT
              </span>
            </div>
          </div>

          {/* Card 2: Interactive Agronomy Tip Card */}
          <div 
            onClick={() => setTipIndex((prev) => (prev + 1) % AGRONOMY_TIPS.length)}
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              padding: '22px 24px',
              boxShadow: '0 8px 24px rgba(36, 107, 67, 0.04)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              position: 'relative'
            }}
            onMouseOver={e => e.currentTarget.style.borderColor = '#38A169'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.12)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#246B43' }}>
                {currentTip.title}
              </div>
              <span style={{
                fontSize: '0.70rem',
                fontWeight: 700,
                background: '#F2FAF4',
                color: '#246B43',
                border: '1px solid rgba(56, 161, 105, 0.2)',
                padding: '3px 8px',
                borderRadius: '999px'
              }}>
                {currentTip.category}
              </span>
            </div>

            <p style={{
              fontSize: '0.84rem',
              color: '#374151',
              lineHeight: 1.55,
              fontStyle: 'italic',
              marginBottom: '16px'
            }}>
              {currentTip.quote}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #F3F4F6' }}>
              <span style={{ fontSize: '0.72rem', color: '#9CA3AF', fontWeight: 500 }}>
                Click card for next tip
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {AGRONOMY_TIPS.map((_, i) => (
                  <span 
                    key={i} 
                    style={{
                      width: i === tipIndex ? '16px' : '6px',
                      height: '6px',
                      borderRadius: '3px',
                      background: i === tipIndex ? '#38A169' : '#D1D5DB',
                      transition: 'all 0.2s ease'
                    }} 
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Dual Badges (ICAR Validated & Kisan Stack) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '14px'
          }}>
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              padding: '16px',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <ShieldCheck size={18} color="#38A169" />
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#246B43' }}>
                  ICAR Validated
                </span>
              </div>
              <p style={{ fontSize: '0.72rem', color: '#6B7280', lineHeight: 1.4 }}>
                CIBRC fertilizer &amp; pesticide dosage protocols
              </p>
            </div>

            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1.5px solid rgba(36, 107, 67, 0.12)',
              padding: '16px',
              boxShadow: '0 4px 14px rgba(36, 107, 67, 0.04)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Sprout size={18} color="#38A169" />
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#246B43' }}>
                  Kisan Stack
                </span>
              </div>
              <p style={{ fontSize: '0.72rem', color: '#6B7280', lineHeight: 1.4 }}>
                PM-Kisan &amp; Soil Health Card integration ready
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: The Authentication Desk Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          border: '1.5px solid rgba(36, 107, 67, 0.12)',
          padding: '36px',
          boxShadow: '0 16px 40px rgba(36, 107, 67, 0.08)'
        }}>
          
          {/* Top Auth Mode Tabs: Sign In to Field Desk | Multi-Step Register */}
          <div style={{
            display: 'flex',
            background: '#F3F4F6',
            padding: '5px',
            borderRadius: '14px',
            marginBottom: '22px'
          }}>
            <button
              type="button"
              onClick={() => { setAuthMode('signin'); setAuthError(''); setAuthSuccess(''); }}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: '10px',
                border: 'none',
                background: authMode === 'signin' ? '#ffffff' : 'transparent',
                color: authMode === 'signin' ? '#246B43' : '#4B5563',
                fontWeight: authMode === 'signin' ? 800 : 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: authMode === 'signin' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              Sign In to Field Desk
            </button>

            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(''); setAuthSuccess(''); }}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: '10px',
                border: 'none',
                background: authMode === 'register' ? '#ffffff' : 'transparent',
                color: authMode === 'register' ? '#246B43' : '#4B5563',
                fontWeight: authMode === 'register' ? 800 : 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: authMode === 'register' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              Multi-Step Register
            </button>
          </div>

          {/* In Sign In Mode: Toggle Login Method (OTP vs Password) */}
          {authMode === 'signin' && (
            <div style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '20px'
            }}>
              <button
                type="button"
                onClick={() => { setLoginMethod('otp'); setAuthError(''); }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: loginMethod === 'otp' ? '1.5px solid #246B43' : '1px solid #E5E7EB',
                  background: loginMethod === 'otp' ? '#F2FAF4' : '#ffffff',
                  color: loginMethod === 'otp' ? '#246B43' : '#6B7280'
                }}
              >
                <Mail size={13} color={loginMethod === 'otp' ? '#38A169' : '#6B7280'} />
                <span>External Email OTP (SendGrid)</span>
              </button>

              <button
                type="button"
                onClick={() => { setLoginMethod('password'); setAuthError(''); }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: loginMethod === 'password' ? '1.5px solid #246B43' : '1px solid #E5E7EB',
                  background: loginMethod === 'password' ? '#F2FAF4' : '#ffffff',
                  color: loginMethod === 'password' ? '#246B43' : '#6B7280'
                }}
              >
                <KeyRound size={13} color={loginMethod === 'password' ? '#38A169' : '#6B7280'} />
                <span>Password Login</span>
              </button>
            </div>
          )}

          {/* Feedback Alerts */}
          {authError && (
            <div style={{
              background: '#FEE2E2',
              border: '1px solid #FCA5A5',
              color: '#991B1B',
              padding: '12px 16px',
              borderRadius: '12px',
              fontSize: '0.82rem',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div style={{
              background: '#F2FAF4',
              border: '1px solid #B7E4C7',
              color: '#246B43',
              padding: '12px 16px',
              borderRadius: '12px',
              fontSize: '0.82rem',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <CheckCircle2 size={16} color="#38A169" style={{ flexShrink: 0 }} />
              <span>{authSuccess}</span>
            </div>
          )}

          {/* 1. PASSWORD SIGN IN FLOW */}
          {authMode === 'signin' && loginMethod === 'password' && (
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '6px' }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="email" 
                    required 
                    className="form-input" 
                    placeholder="farmer@agriwise.com" 
                    value={form.email} 
                    onChange={e => setForm({...form, email: e.target.value})} 
                    style={{
                      width: '100%',
                      padding: '12px 14px 12px 40px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(36, 107, 67, 0.16)',
                      fontSize: '0.92rem',
                      background: '#ffffff'
                    }}
                  />
                  <Mail size={18} color="#78716C" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '6px' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    required 
                    className="form-input" 
                    placeholder="••••••••" 
                    value={form.password} 
                    onChange={e => setForm({...form, password: e.target.value})} 
                    style={{
                      width: '100%',
                      padding: '12px 42px 12px 40px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(36, 107, 67, 0.16)',
                      fontSize: '0.92rem',
                      background: '#ffffff'
                    }}
                  />
                  <Lock size={18} color="#78716C" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#78716C',
                      cursor: 'pointer',
                      padding: '4px'
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '14px',
                  borderRadius: '12px',
                  background: '#246B43',
                  color: '#ffffff',
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  marginTop: '4px',
                  boxShadow: '0 8px 20px rgba(36, 107, 67, 0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
                disabled={loading}
              >
                <span>{loading ? 'Authenticating...' : 'Sign In →'}</span>
              </button>
            </form>
          )}

          {/* 2. EMAIL OTP FLOW */}
          {authMode === 'signin' && loginMethod === 'otp' && (
            <div>
              {!otpSent ? (
                <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '6px' }}>
                      Registered Email Address
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="email" 
                        required 
                        className="form-input" 
                        placeholder="farmer@agriwise.com" 
                        value={otpEmail} 
                        onChange={e => setOtpEmail(e.target.value)} 
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 40px',
                          borderRadius: '12px',
                          border: '1.5px solid rgba(36, 107, 67, 0.16)',
                          fontSize: '0.92rem'
                        }}
                      />
                      <Mail size={18} color="#78716C" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                    <span style={{ fontSize: '0.74rem', color: '#6B7280', marginTop: '4px', display: 'block' }}>
                      A 6-digit verification code will be sent via reliable transactional cloud email.
                    </span>
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary" 
                    style={{
                      width: '100%',
                      justifyContent: 'center',
                      padding: '14px',
                      borderRadius: '12px',
                      background: '#246B43',
                      fontSize: '0.96rem',
                      fontWeight: 800,
                      boxShadow: '0 8px 20px rgba(36, 107, 67, 0.22)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                    disabled={loading}
                  >
                    <Send size={16} />
                    <span>{loading ? 'Dispatching OTP Code...' : 'Send Verification OTP Code'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#246B43' }}>
                        Enter 6-Digit Verification Code
                      </label>
                      <span style={{ fontSize: '0.74rem', color: '#38A169', fontWeight: 700 }}>
                        {otpEmail}
                      </span>
                    </div>

                    <div style={{ position: 'relative' }}>
                      <input 
                        type="text" 
                        maxLength="6"
                        required 
                        className="form-input" 
                        placeholder="849201" 
                        value={otpCode} 
                        onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))} 
                        style={{
                          width: '100%',
                          padding: '14px 14px 14px 40px',
                          borderRadius: '12px',
                          border: '2px solid #38A169',
                          fontSize: '1.4rem',
                          letterSpacing: '8px',
                          fontWeight: 800,
                          textAlign: 'center',
                          color: '#246B43'
                        }}
                      />
                      <KeyRound size={20} color="#38A169" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>

                    {/* Instant Auto-Fill test badge */}
                    {otpDeliveryInfo?.demo_otp && (
                      <div style={{
                        marginTop: '10px',
                        background: '#FEF3C7',
                        border: '1px solid #FDE68A',
                        padding: '8px 14px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '0.76rem'
                      }}>
                        <span style={{ color: '#92400E', fontWeight: 600 }}>
                          🔑 Instant Test Code: <strong>{otpDeliveryInfo.demo_otp}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setOtpCode(otpDeliveryInfo.demo_otp)}
                          style={{
                            background: '#92400E',
                            color: '#ffffff',
                            border: 'none',
                            padding: '3px 10px',
                            borderRadius: '6px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Auto-Fill
                        </button>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      type="submit" 
                      className="btn-primary" 
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        padding: '14px',
                        borderRadius: '12px',
                        background: '#246B43',
                        fontSize: '0.96rem',
                        fontWeight: 800
                      }}
                      disabled={loading || otpCode.length !== 6}
                    >
                      <CheckCircle2 size={16} />
                      <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Enter Field Desk'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={loading || otpTimer > 0}
                      className="btn-secondary"
                      style={{ padding: '12px 16px', borderRadius: '12px' }}
                      title="Resend code"
                    >
                      <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                      {otpTimer > 0 ? `${otpTimer}s` : 'Resend'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => { setOtpSent(false); setAuthSuccess(''); }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#246B43',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      textAlign: 'center'
                    }}
                  >
                    Change Email Address
                  </button>
                </form>
              )}
            </div>
          )}

          {/* 3. MULTI-STEP REGISTER FLOW */}
          {authMode === 'register' && (
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.80rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '4px' }}>
                  Full Legal Name *
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    required 
                    className="form-input" 
                    placeholder="Ramesh Patel" 
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})} 
                    style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: '10px', border: '1.5px solid rgba(36, 107, 67, 0.16)' }}
                  />
                  <User size={16} color="#78716C" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.80rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '4px' }}>
                  Email Address *
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="email" 
                    required 
                    className="form-input" 
                    placeholder="farmer@agriwise.com" 
                    value={form.email} 
                    onChange={e => setForm({...form, email: e.target.value})} 
                    style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: '10px', border: '1.5px solid rgba(36, 107, 67, 0.16)' }}
                  />
                  <Mail size={16} color="#78716C" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.80rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '4px' }}>
                  Mobile Number
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="+91-9876543210" 
                    value={form.phone} 
                    onChange={e => setForm({...form, phone: e.target.value})} 
                    style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: '10px', border: '1.5px solid rgba(36, 107, 67, 0.16)' }}
                  />
                  <Phone size={16} color="#78716C" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.80rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '4px' }}>
                  Password *
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="password" 
                    required 
                    className="form-input" 
                    placeholder="••••••••" 
                    value={form.password} 
                    onChange={e => setForm({...form, password: e.target.value})} 
                    style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: '10px', border: '1.5px solid rgba(36, 107, 67, 0.16)' }}
                  />
                  <Lock size={16} color="#78716C" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.80rem', fontWeight: 700, color: '#246B43', display: 'block', marginBottom: '4px' }}>
                  Stakeholder Role *
                </label>
                <select 
                  className="form-select" 
                  value={form.role} 
                  onChange={e => setForm({...form, role: e.target.value})}
                  style={{ width: '100%', padding: '11px', borderRadius: '10px', border: '1.5px solid rgba(36, 107, 67, 0.16)' }}
                >
                  <option value="Farmer">👨‍🌾 Farmer (Cultivator &amp; Producer)</option>
                  <option value="Buyer">🛒 Wholesale Buyer / Food Processor</option>
                  <option value="Delivery">🚚 Delivery Logistics Partner</option>
                  <option value="FPO">🏢 Farmer Producer Org (FPO Lead)</option>
                  <option value="Admin">🛡️ Platform Administrator</option>
                </select>
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '14px',
                  borderRadius: '12px',
                  background: '#246B43',
                  fontSize: '0.96rem',
                  fontWeight: 800,
                  marginTop: '6px'
                }}
                disabled={loading}
              >
                <span>{loading ? 'Creating Account...' : 'Register & Enter Field Desk →'}</span>
              </button>
            </form>
          )}

          {/* 4. 1-CLICK QUICK ACCESS LOGINS SECTION (From Reference Image) */}
          <div style={{
            marginTop: '28px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(36, 107, 67, 0.10)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#F59E0B', fontWeight: 900 }}>⚡</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#246B43', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  1-Click Quick Access Logins
                </span>
              </div>
              <span style={{ fontSize: '0.72rem', color: '#6B7280' }}>
                Instant sign in
              </span>
            </div>

            {/* 5 Role Cards Grid matching reference layout */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '10px',
              marginBottom: '14px'
            }}>
              {/* Farmer */}
              <div
                onClick={() => handleQuickDemoLogin('Farmer')}
                style={{
                  background: '#ffffff',
                  border: '1.5px solid rgba(36, 107, 67, 0.14)',
                  borderRadius: '12px',
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = '#38A169';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(36, 107, 67, 0.08)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.14)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#F2FAF4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sprout size={16} color="#38A169" />
                  </div>
                  <span style={{ fontSize: '0.64rem', fontWeight: 700, background: '#F2FAF4', color: '#246B43', padding: '2px 6px', borderRadius: '4px' }}>
                    Producer
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#246B43' }}>Farmer</div>
                <div style={{ fontSize: '0.70rem', color: '#6B7280', marginTop: '2px' }}>Ramesh Patel</div>
              </div>

              {/* Buyer */}
              <div
                onClick={() => handleQuickDemoLogin('Buyer')}
                style={{
                  background: '#ffffff',
                  border: '1.5px solid rgba(36, 107, 67, 0.14)',
                  borderRadius: '12px',
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = '#38A169';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(36, 107, 67, 0.08)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.14)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Briefcase size={16} color="#B45309" />
                  </div>
                  <span style={{ fontSize: '0.64rem', fontWeight: 700, background: '#FEF3C7', color: '#B45309', padding: '2px 6px', borderRadius: '4px' }}>
                    Wholesale
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#246B43' }}>Buyer</div>
                <div style={{ fontSize: '0.70rem', color: '#6B7280', marginTop: '2px' }}>Ananya Sharma</div>
              </div>

              {/* Delivery */}
              <div
                onClick={() => handleQuickDemoLogin('Delivery')}
                style={{
                  background: '#ffffff',
                  border: '1.5px solid rgba(36, 107, 67, 0.14)',
                  borderRadius: '12px',
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = '#38A169';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(36, 107, 67, 0.08)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.14)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Truck size={16} color="#0369A1" />
                  </div>
                  <span style={{ fontSize: '0.64rem', fontWeight: 700, background: '#E0F2FE', color: '#0369A1', padding: '2px 6px', borderRadius: '4px' }}>
                    Logistics
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#246B43' }}>Delivery</div>
                <div style={{ fontSize: '0.70rem', color: '#6B7280', marginTop: '2px' }}>Vikram Singh</div>
              </div>

              {/* FPO Lead */}
              <div
                onClick={() => handleQuickDemoLogin('FPO')}
                style={{
                  background: '#ffffff',
                  border: '1.5px solid rgba(36, 107, 67, 0.14)',
                  borderRadius: '12px',
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = '#38A169';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(36, 107, 67, 0.08)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.14)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Users size={16} color="#7E22CE" />
                  </div>
                  <span style={{ fontSize: '0.64rem', fontWeight: 700, background: '#F3E8FF', color: '#7E22CE', padding: '2px 6px', borderRadius: '4px' }}>
                    Aggregator
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#246B43' }}>FPO Lead</div>
                <div style={{ fontSize: '0.70rem', color: '#6B7280', marginTop: '2px' }}>Sanjay Verma</div>
              </div>

              {/* Admin */}
              <div
                onClick={() => handleQuickDemoLogin('Admin')}
                style={{
                  background: '#ffffff',
                  border: '1.5px solid rgba(36, 107, 67, 0.14)',
                  borderRadius: '12px',
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = '#38A169';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(36, 107, 67, 0.08)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'rgba(36, 107, 67, 0.14)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldAlert size={16} color="#B91C1C" />
                  </div>
                  <span style={{ fontSize: '0.64rem', fontWeight: 700, background: '#FEE2E2', color: '#B91C1C', padding: '2px 6px', borderRadius: '4px' }}>
                    Governance
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#246B43' }}>Admin</div>
                <div style={{ fontSize: '0.70rem', color: '#6B7280', marginTop: '2px' }}>Platform Admin</div>
              </div>
            </div>

            {/* Dropdown helper */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.74rem', color: '#6B7280' }}>
                Or choose role from dropdown:
              </span>
              <select
                onChange={(e) => {
                  if (e.target.value) handleQuickDemoLogin(e.target.value);
                }}
                defaultValue=""
                style={{
                  fontSize: '0.75rem',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid rgba(36, 107, 67, 0.18)',
                  background: '#ffffff',
                  color: '#246B43',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <option value="" disabled>Select stakeholder role...</option>
                <option value="Farmer">👨‍🌾 Farmer (Ramesh Patel)</option>
                <option value="Buyer">💼 Buyer (Ananya Sharma)</option>
                <option value="Delivery">🚚 Delivery (Vikram Singh)</option>
                <option value="FPO">👥 FPO Lead (Sanjay Verma)</option>
                <option value="Admin">🛡️ Admin (Platform Administrator)</option>
              </select>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
