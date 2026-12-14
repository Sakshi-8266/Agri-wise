import React from 'react';
import { LogOut, ArrowLeft, X, ShieldAlert, CheckCircle2, User } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import CustomAgriLogo from './CustomAgriLogo';

export default function LogoutConfirmModal({
  isOpen,
  onClose,
  onConfirmLogout,
  onExitToLanding,
  currentUser
}) {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const rawName = currentUser?.name || 'Farmer Member';
  const cleanName = rawName.split(' (')[0] || rawName;

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(11, 28, 20, 0.65)',
        backdropFilter: 'blur(6px)',
        padding: '16px',
        animation: 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      onClick={onClose}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#ffffff',
          borderRadius: '24px',
          border: '1px solid rgba(24, 27, 24, 0.12)',
          boxShadow: '0 24px 60px rgba(45, 106, 62, 0.28), 0 4px 16px rgba(0,0,0,0.06)',
          overflow: 'hidden',
          animation: 'scaleIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header Ribbon */}
        <div style={{
          background: '#EAF6EC',
          borderBottom: '1px solid #C6E3CB',
          padding: '20px 24px',
          color: '#1D2B20',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative'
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
              <ShieldAlert size={22} color="#B45309" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#1D221B', margin: 0 }}>
                {t('auth.logoutConfirmTitle', 'Confirm Session Termination')}
              </h3>
              <p style={{ fontSize: '0.74rem', color: '#9A6309', margin: '2px 0 0', fontWeight: 600 }}>
                Agri-Wise Field Desk Security
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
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
            onMouseEnter={(e) => e.currentTarget.style.background = '#DDF0E0'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '24px' }}>
          {/* Active User Card */}
          <div style={{
            background: '#F6F8F1',
            border: '1px solid rgba(24, 27, 24, 0.09)',
            borderRadius: '14px',
            padding: '14px 16px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: '#CBEAD1',
              color: '#1D2B20',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.95rem',
              border: '2px solid #C98A1A',
              flexShrink: 0
            }}>
              {cleanName[0] || 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#4B915C' }}>
                {cleanName}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#374151', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#4B915C', fontWeight: 700 }}>{currentUser?.role || 'Farmer'}</span>
                <span>•</span>
                <span>{currentUser?.email || 'Active Session'}</span>
              </div>
            </div>
          </div>

          <p style={{
            fontSize: '0.86rem',
            color: '#374151',
            lineHeight: 1.5,
            marginBottom: '20px'
          }}>
            Are you sure you want to end your active workspace session? Any unsaved form drafts or temporary uploads will be cleared.
          </p>

          {/* Action Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* 1. Confirm Logout (Terracotta Clay Accent) */}
            <button
              onClick={onConfirmLogout}
              style={{
                width: '100%',
                padding: '12px 18px',
                borderRadius: '12px',
                border: 'none',
                background: '#EF4444',
                color: '#ffffff',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(194, 65, 12, 0.25)',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#9A3412';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#EF4444';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <LogOut size={16} />
              {t('common.confirmLogout', 'Yes, Log Out of Session')}
            </button>

            {/* 2. Switch to Public Landing / Public Portal */}
            {onExitToLanding && (
              <button
                onClick={onExitToLanding}
                style={{
                  width: '100%',
                  padding: '11px 18px',
                  borderRadius: '12px',
                  border: '1px solid rgba(45, 106, 62, 0.16)',
                  background: '#F6F8F1',
                  color: '#4B915C',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F4EFEA';
                  e.currentTarget.style.borderColor = '#6EC081';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#F6F8F1';
                  e.currentTarget.style.borderColor = 'rgba(45, 106, 62, 0.16)';
                }}
              >
                <ArrowLeft size={15} />
                {t('nav.landingLink', 'Go to Public Portal (Keep Session)')}
              </button>
            )}

            {/* 3. Cancel & Stay on Dashboard */}
            <button
              onClick={onClose}
              style={{
                width: '100%',
                padding: '10px 18px',
                borderRadius: '12px',
                border: '1px solid transparent',
                background: 'transparent',
                color: '#78716C',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F6F8F1';
                e.currentTarget.style.color = '#6EC081';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#78716C';
              }}
            >
              {t('common.cancel', 'Cancel & Stay on Dashboard')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
