import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { Languages, Check, X, ChevronDown, Globe } from 'lucide-react';

export default function LanguageSelector({
  variant = 'dropdown', // 'toggle' | 'dropdown' | 'modal' | 'compact' | 'inline' | 'landing-banner'
  isOpen: externalIsOpen,
  onClose: externalOnClose,
  onSelected,
}) {
  const { currentLang, currentLanguageObj, setLanguage, languages, t } = useLanguage();
  const [internalIsOpen, setInternalIsOpen] = useState(false);

  const isModalOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsModalOpen = externalOnClose
    ? (val) => {
        if (!val) externalOnClose();
      }
    : setInternalIsOpen;

  const handleSelect = (code) => {
    setLanguage(code);
    setIsModalOpen(false);
    if (externalOnClose) externalOnClose();
    if (onSelected) onSelected(code);
  };

  const renderLanguageModal = () => {
    if (!isModalOpen || typeof document === 'undefined') return null;

    return createPortal(
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(29, 43, 32, 0.56)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '16px',
          animation: 'fadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={() => {
          setIsModalOpen(false);
          if (externalOnClose) externalOnClose();
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: '640px',
            width: '100%',
            maxHeight: '88vh',
            overflowY: 'auto',
            background: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 24px 60px rgba(29, 43, 32, 0.28)',
            border: '1px solid #C6E3CB',
            padding: '24px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            animation: 'scaleIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Modal Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: '#EAF6EC',
                  border: '1px solid #C6E3CB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#254D31',
                }}
              >
                <Globe size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#1D221B', margin: 0 }}>
                  {t('common.selectLanguage', 'Select Language Preference')}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: '#4E544E' }}>
                  {t('common.languagePrompt', 'Indian Farmers & Regional Dialects Supported')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                if (externalOnClose) externalOnClose();
              }}
              style={{
                background: '#F8FAF8',
                border: '1px solid #E2E6DC',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#1D221B',
                flexShrink: 0,
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* All 11 Indian Language Cards */}
          <div
            data-no-translate="true"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '10px',
            }}
          >
            {languages.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    border: isSelected ? '2px solid #2F6B3E' : '1px solid #E2E6DC',
                    background: isSelected ? '#EAF6EC' : '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = '#F8FAF8';
                      e.currentTarget.style.borderColor = '#96CFA3';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = '#FFFFFF';
                      e.currentTarget.style.borderColor = '#E2E6DC';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: isSelected ? '#CBEAD1' : '#F3F6F2',
                        color: isSelected ? '#1D2B20' : '#254D31',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {lang.short}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#1D221B' }}>
                        {lang.nativeName}{' '}
                        {lang.nativeName !== lang.name && (
                          <span style={{ fontWeight: 600, fontSize: '0.78rem', color: '#4E544E' }}>
                            ({lang.name})
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#4E544E', marginTop: '1px' }}>
                        {lang.region}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: '#2F6B3E',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={13} strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>,
      document.body
    );
  };

  // 1. FAST 1-CLICK TOGGLE + FULL 11-LANGUAGE PICKER MODAL
  if (variant === 'toggle' || variant === 'dropdown' || variant === 'compact') {
    const isCustomRegional = currentLang !== 'en' && currentLang !== 'hi';

    return (
      <>
        <div
          data-no-translate="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#F6F8F1',
            border: '1px solid #C6E3CB',
            borderRadius: '999px',
            padding: '3px 4px',
            gap: '2px',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.03)',
            userSelect: 'none',
          }}
          title={t('common.selectLanguage', 'Select Language Preference')}
        >
          <span
            style={{
              padding: '0 4px 0 6px',
              display: 'flex',
              alignItems: 'center',
              color: '#254D31',
            }}
          >
            <Languages size={13} />
          </span>

          <button
            type="button"
            onClick={() => handleSelect('en')}
            style={{
              background: currentLang === 'en' ? '#CBEAD1' : 'transparent',
              color: currentLang === 'en' ? '#1D2B20' : '#374151',
              border: 'none',
              borderRadius: '999px',
              padding: '3px 8px',
              fontSize: '0.72rem',
              fontWeight: currentLang === 'en' ? 800 : 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            EN
          </button>

          <button
            type="button"
            onClick={() => handleSelect('hi')}
            style={{
              background: currentLang === 'hi' ? '#CBEAD1' : 'transparent',
              color: currentLang === 'hi' ? '#1D2B20' : '#374151',
              border: 'none',
              borderRadius: '999px',
              padding: '3px 8px',
              fontSize: '0.72rem',
              fontWeight: currentLang === 'hi' ? 800 : 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            हिन्दी
          </button>

          <button
            type="button"
            onClick={() => setInternalIsOpen(true)}
            title="All 11 Indian Languages"
            style={{
              background: isCustomRegional ? '#CBEAD1' : '#FFFFFF',
              color: isCustomRegional ? '#1D2B20' : '#254D31',
              border: '1px solid #C6E3CB',
              borderRadius: '999px',
              padding: '2px 7px',
              fontSize: '0.70rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              transition: 'all 0.15s ease',
            }}
          >
            <span>{isCustomRegional ? currentLanguageObj.nativeName : 'All'}</span>
            <ChevronDown size={11} />
          </button>
        </div>

        {renderLanguageModal()}
      </>
    );
  }

  // 2. INLINE VARIANT (For Farmer Profile Language Preference Tab)
  if (variant === 'inline') {
    return (
      <div
        data-no-translate="true"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
          gap: '10px',
        }}
      >
        {languages.map((lang) => {
          const isSelected = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang.code)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: '12px',
                border: isSelected ? '2px solid #2F6B3E' : '1px solid #E2E6DC',
                background: isSelected ? '#EAF6EC' : '#F8FAF8',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    background: isSelected ? '#CBEAD1' : '#FFFFFF',
                    border: '1px solid #C6E3CB',
                    color: '#1D2B20',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.84rem',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {lang.short}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1D221B' }}>
                    {lang.nativeName}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#4E544E' }}>
                    {lang.name} • {lang.region}
                  </div>
                </div>
              </div>
              {isSelected && (
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: '#2F6B3E',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Check size={12} strokeWidth={3} />
                </div>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // 3. LANDING BANNER VARIANT (For Public Portal Language Strip)
  if (variant === 'landing-banner') {
    return (
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #C6E3CB',
          borderRadius: '18px',
          padding: '18px 22px',
          boxShadow: '0 4px 16px rgba(29, 43, 32, 0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: '#EAF6EC',
                color: '#254D31',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Languages size={16} />
            </div>
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#1D221B' }}>
              {t('landing.selectLanguagePrompt', 'Choose your regional language for complete farming assistance:')}
            </span>
          </div>
          <span
            data-no-translate="true"
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              color: '#254D31',
              background: '#EAF6EC',
              border: '1px solid #C6E3CB',
              padding: '3px 10px',
              borderRadius: '999px',
            }}
          >
            {currentLanguageObj.nativeName} ({currentLanguageObj.name})
          </span>
        </div>

        <div
          data-no-translate="true"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
        >
          {languages.map((lang) => {
            const isSelected = currentLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: isSelected ? '1.5px solid #2F6B3E' : '1px solid #E2E6DC',
                  background: isSelected ? '#CBEAD1' : '#F8FAF8',
                  color: isSelected ? '#1D2B20' : '#374151',
                  fontSize: '0.78rem',
                  fontWeight: isSelected ? 800 : 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span>{lang.nativeName}</span>
                {lang.nativeName !== lang.name && (
                  <span style={{ fontSize: '0.7rem', opacity: 0.75 }}>({lang.name})</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. MODAL VARIANT
  if (variant === 'modal') {
    return renderLanguageModal();
  }

  return null;
}
