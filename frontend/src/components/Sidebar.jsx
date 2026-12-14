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
      background: '#EAF6EC',
      borderRight: '1px solid #CDE5D1',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
      boxShadow: '2px 0 10px rgba(29, 43, 32, 0.04)',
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
          borderBottom: '1px solid #CDE5D1',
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
                fontWeight: 700,
                letterSpacing: '0.10em',
                color: '#7C4A27',
                textTransform: 'uppercase',
                padding: '6px 12px 4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>{group.group}</span>
                <span style={{ 
                  height: '1px', 
                  background: '#CFE5D3', 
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
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: isActive ? '1px solid #BCE0C3' : '1px solid transparent',
                    borderLeft: isActive ? '3.5px solid #C68314' : '3.5px solid transparent',
                    background: isActive ? '#FFFFFF' : 'transparent',
                    color: isActive ? '#1D221B' : '#2B4230',
                    fontSize: '0.83rem',
                    fontWeight: isActive ? 700 : 600,
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'background-color 0.14s ease',
                    boxShadow: isActive ? '0 1px 3px rgba(29, 43, 32, 0.06)' : 'none',
                    flexShrink: 0
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = '#DDF0E0';
                      e.currentTarget.style.color = '#1D221B';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#2B4230';
                    }
                  }}
                >
                  <span style={{
                    color: isActive ? '#C68314' : '#65B278',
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
                    <ChevronRight size={14} color="#7C4A27" style={{ opacity: 0.9 }} />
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
        borderTop: '1px solid #CDE5D1',
        background: '#DDF0E0'
      }}>
        {/* Clean 2-Way Language Toggle (English & Hindi) */}
        <div style={{ padding: '10px 12px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.70rem', color: '#7C4A27', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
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
              onMouseEnter={(e) => { if (onOpenProfile) e.currentTarget.style.background = '#CBEAD1'; }}
              onMouseLeave={(e) => { if (onOpenProfile) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#CBEAD1',
                color: '#1D2B20',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.82rem',
                fontWeight: 700,
                flexShrink: 0,
                border: '1.5px solid #C68314'
              }}>
                {currentUser.name ? currentUser.name[0] : 'U'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#1D221B',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {currentUser.name.split(' (')[0] || currentUser.name}
                </div>
                <div style={{
                  fontSize: '0.66rem',
                  color: '#9E650B',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}>
                  {currentUser.role}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '0.76rem', color: '#2B4230', fontWeight: 600 }}>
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
                color: '#7C4A27',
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
                e.currentTarget.style.color = '#C53030';
                e.currentTarget.style.background = 'rgba(197, 48, 48, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#7C4A27';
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
