import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', duration = 3600) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    const newToast = { id, message, type };
    
    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}

      {/* Floating Bottom Toast Container */}
      <div 
        className="toast-container" 
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 10000,
          pointerEvents: 'none',
          maxWidth: '92vw',
          width: '420px'
        }}
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isWarning = toast.type === 'warning';
          const isError = toast.type === 'error';

          return (
            <div
              key={toast.id}
              className="toast-notification animate-toast-in"
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 18px',
                background: isError ? '#FEF2F2' : isWarning ? '#FFFBEB' : '#EAF6EC',
                color: isError ? '#991B1B' : isWarning ? '#92400E' : '#1D2B20',
                borderRadius: '14px',
                boxShadow: '0 10px 28px rgba(29, 43, 32, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)',
                border: `1px solid ${
                  isSuccess ? '#96CFA3' : isWarning ? '#E9C46A' : isError ? '#FCA5A5' : '#C6E3CB'
                }`,
                backdropFilter: 'blur(10px)'
              }}
            >
              {/* Type Accent Icon */}
              <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                {isSuccess && <CheckCircle2 size={19} color="#2F6B3E" />}
                {isWarning && <AlertTriangle size={19} color="#B45309" />}
                {isError && <AlertCircle size={19} color="#DC2626" />}
                {!isSuccess && !isWarning && !isError && <Info size={19} color="#1E6B99" />}
              </div>

              {/* Message */}
              <div style={{
                flex: 1,
                fontSize: '0.86rem',
                fontWeight: 600,
                lineHeight: 1.35,
                color: isError ? '#991B1B' : isWarning ? '#92400E' : '#1D2B20'
              }}>
                {toast.message}
              </div>

              {/* Dismiss Button */}
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#4E544E',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: '6px',
                  transition: 'color 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#1D221B'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#4E544E'; }}
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
