import React, { createContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContext = createContext(null);

const ToastItem = ({ id, message, type, onClose }) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(id);
    }, 250); // Matches the toast-out animation duration
  }, [id, onClose]);

  // Auto close after 4 seconds
  React.useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [handleClose]);

  // Icon selector based on toast type
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />;
    }
  };

  // Border/glow color classes
  const getBorderClass = () => {
    switch (type) {
      case 'success':
        return 'border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:border-emerald-500/30';
      case 'error':
        return 'border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.15)] hover:border-rose-500/30';
      case 'warning':
        return 'border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:border-amber-500/30';
      case 'info':
      default:
        return 'border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:border-cyan-500/30';
    }
  };

  return (
    <div
      className={`relative w-80 max-w-sm rounded-xl border backdrop-blur-xl bg-[#080a0f]/85 p-4 flex items-start gap-3 transition-all duration-300 pointer-events-auto ${getBorderClass()} ${
        isExiting ? 'animate-toast-out' : 'animate-toast-in'
      }`}
    >
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
      
      <div className="flex-1 flex flex-col gap-0.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-white/40">
          {type === 'success' ? 'Success' : type === 'error' ? 'Error' : type === 'warning' ? 'Warning' : 'Info'}
        </span>
        <p className="text-xs font-semibold text-slate-100 leading-relaxed break-words">
          {message}
        </p>
      </div>

      <button
        onClick={handleClose}
        className="flex-shrink-0 p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
        aria-label="Close notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl overflow-hidden bg-white/5">
        <div
          className={`h-full origin-left transition-transform linear duration-4000 ${
            type === 'success' ? 'bg-emerald-500' : type === 'error' ? 'bg-rose-500' : type === 'warning' ? 'bg-amber-500' : 'bg-cyan-500'
          }`}
          style={{
            animation: 'toast-progress 4s linear forwards'
          }}
        />
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes toast-progress {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
      `}} />
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const success = useCallback((msg) => addToast(msg, 'success'), [addToast]);
  const error = useCallback((msg) => addToast(msg, 'error'), [addToast]);
  const warning = useCallback((msg) => addToast(msg, 'warning'), [addToast]);
  const info = useCallback((msg) => addToast(msg, 'info'), [addToast]);

  const value = { success, error, warning, info };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Toast Overlay Container */}
      <div 
        className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none"
        style={{ perspective: '1000px' }}
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={removeToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

