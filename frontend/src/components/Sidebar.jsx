import React, { useState } from 'react';
import { LogOut, ChevronRight, ArrowLeft, Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSelector from './LanguageSelector';
import CustomAgriLogo from './CustomAgriLogo';

export default function Sidebar({
  currentUser,
  currentRole,
  activeTab,
  setActiveTab,
  tabGroups = [],
  tabs = [], // fallback if flat tabs passed
  onLogout,
  onOpenProfile
}) {
  const { t, currentLanguageObj } = useLanguage();
  const [showLangModal, setShowLangModal] = useState(false);

  // Normalize into groups if flat array was provided
  const normalizedGroups = tabGroups.length > 0 
    ? tabGroups 
    : [{ group: t('nav.navigationHeader', 'Platform Modules'), items: tabs }];

  return (
    <aside style={{
      width: '264px',
      minWidth: '264px',
      height: '100vh',
      maxHeight: '100vh',
      position: 'fixed',
      top: 0,
      left: 0,
      bottom: 0,
      background: 'linear-gradient(180deg, #EAF6EE 0%, #DCF0E3 100%)',
      borderRight: '1px solid #C5E6D0',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
      boxShadow: '4px 0 20px rgba(36, 107, 67, 0.08)',
      overflow: 'hidden'
    }}>
      {/* Brand Header with Custom Agricultural AI Logo */}
      <div 
        onClick={() => setActiveTab('overview')}
        style={{
          padding: '18px 20px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          cursor: 'pointer',
          borderBottom: '1px solid #C5E6D0',
          flexShrink: 0
        }}
      >
        <CustomAgriLogo size={36} variant="full" inverted={false} />
      </div>

      {/* Navigation Sections Grouped Functionally */}
      <div 
        className="sidebar-nav-scroll"
        style={{
          padding: '14px 10px',
          flex: '1 1 auto',
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          overscrollBehavior: 'contain'
        }}
      >
        {normalizedGroups.map((group, gIdx) => (
          <div key={gIdx} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {/* Functional Group Header */}
            {group.group && (
              <div style={{
                fontSize: '0.62rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: '#527962',
                textTransform: 'uppercase',
                padding: '6px 12px 4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>{group.group}</span>
                <span style={{ 
                  height: '1px', 
                  background: '#C5E6D0', 
                  flex: 1, 
                  marginLeft: '8px' 
                }} />
              </div>
            )}

            {/* Navigation Tab Items */}
            {group.items.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: isActive ? '1px solid #B7E4C7' : '1px solid transparent',
                    borderLeft: isActive ? '3px solid #38A169' : '3px solid transparent',
                    background: isActive ? '#FFFFFF' : 'transparent',
                    color: isActive ? '#1B5233' : '#2D5E41',
                    fontSize: '0.83rem',
                    fontWeight: isActive ? 700 : 600,
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                    boxShadow: isActive ? '0 2px 10px rgba(36, 107, 67, 0.10)' : 'none',
                    flexShrink: 0
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(56, 161, 105, 0.12)';
                      e.currentTarget.style.color = '#1B5233';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#2D5E41';
                    }
                  }}
                >
                  <span style={{
                    color: isActive ? '#38A169' : '#40916C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {tab.icon}
                  </span>
                  <span style={{ 
                    flex: 1, 
                    whiteSpace: 'nowrap', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis' 
                  }}>
                    {tab.label}
                  </span>
                  {isActive && (
                    <ChevronRight size={14} color="#38A169" style={{ opacity: 0.95 }} />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Pinned Bottom Footer: Language Toggle + User Profile */}
      <div style={{
        flexShrink: 0,
        borderTop: '1px solid #C5E6D0',
        background: '#E0F2E6'
      }}>
        {/* Clean 2-Way Language Toggle (English & Hindi) */}
        <div style={{ padding: '10px 12px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.72rem', color: '#246B43', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {t('common.language', 'Language')}
          </span>
          <LanguageSelector variant="toggle" />
        </div>

        {/* User Card & Logout */}
        <div style={{
          padding: '8px 12px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}>
          {currentUser ? (
            <div 
              onClick={onOpenProfile}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '9px', 
                minWidth: 0,
                cursor: onOpenProfile ? 'pointer' : 'default',
                padding: '4px 6px',
                borderRadius: '8px',
                transition: 'background 0.15s ease',
                flex: 1
              }}
              title={onOpenProfile ? "Click to view full farmer profile details" : undefined}
              onMouseEnter={(e) => { if (onOpenProfile) e.currentTarget.style.background = 'rgba(56, 161, 105, 0.12)'; }}
              onMouseLeave={(e) => { if (onOpenProfile) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#38A169',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.82rem',
                fontWeight: 700,
                flexShrink: 0,
                border: '1px solid #F59E0B'
              }}>
                {currentUser.name ? currentUser.name[0] : 'U'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#1B5233',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {currentUser.name.split(' (')[0] || currentUser.name}
                </div>
                <div style={{
                  fontSize: '0.66rem',
                  color: '#B45309',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}>
                  {currentUser.role}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '0.76rem', color: '#246B43', fontWeight: 600 }}>
              Guest Session
            </div>
          )}

          {currentUser && (
            <button
              onClick={onLogout}
              title="Log Out"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#2E8B57',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease',
                flexShrink: 0
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#DC2626';
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#2E8B57';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Language Selection Modal */}
      <LanguageSelector 
        variant="modal"
        isOpen={showLangModal}
        onClose={() => setShowLangModal(false)}
      />
    </aside>
  );
}
