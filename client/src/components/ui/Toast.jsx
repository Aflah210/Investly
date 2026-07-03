import React, { useState, useEffect } from 'react';
import { IoCheckmarkCircle, IoWarning, IoAlertCircle, IoClose } from 'react-icons/io5';

let toastCount = 0;
export const toast = {
  show(message, type = 'success', duration = 3000) {
    const event = new CustomEvent('add-toast', {
      detail: { id: toastCount++, message, type, duration }
    });
    window.dispatchEvent(event);
  },
  success(message, duration) {
    this.show(message, 'success', duration);
  },
  error(message, duration) {
    this.show(message, 'error', duration);
  },
  warning(message, duration) {
    this.show(message, 'warning', duration);
  },
  info(message, duration) {
    this.show(message, 'info', duration);
  }
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const addToast = (e) => {
      const { id, message, type, duration } = e.detail;
      setToasts((prev) => [...prev, { id, message, type }]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    };

    window.addEventListener('add-toast', addToast);
    return () => window.removeEventListener('add-toast', addToast);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const icons = {
    success: <IoCheckmarkCircle className="w-5 h-5 text-positive" />,
    error: <IoAlertCircle className="w-5 h-5 text-negative" />,
    warning: <IoWarning className="w-5 h-5 text-warning" />,
    info: <IoAlertCircle className="w-5 h-5 text-primary-accent" />
  };

  const borderColors = {
    success: 'border-positive/30 bg-positive/5',
    error: 'border-negative/30 bg-negative/5',
    warning: 'border-warning/30 bg-warning/5',
    info: 'border-primary-accent/30 bg-primary-accent/5'
  };

  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 p-4 rounded-custom border backdrop-blur-md shadow-2xl animate-slide-in ${borderColors[t.type]}`}
        >
          <span className="shrink-0 mt-0.5">{icons[t.type]}</span>
          <p className="text-sm font-medium text-text-primary flex-1">{t.message}</p>
          <button
            onClick={() => removeToast(t.id)}
            className="text-muted hover:text-text-primary p-0.5 rounded transition-colors"
          >
            <IoClose className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
