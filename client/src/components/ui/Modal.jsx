import React, { useEffect } from 'react';
import { IoClose } from 'react-icons/io5';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  className = '',
  size = 'md', // sm, md, lg, xl
  ...props
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" {...props}>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-primary-bg/70 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Container */}
      <div className={`relative bg-card-bg border border-border-color rounded-custom shadow-2xl w-full ${sizes[size]} transform transition-all duration-300 scale-100 flex flex-col max-h-[90vh] z-10 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-color/30">
          <h3 className="text-lg font-semibold text-text-primary tracking-tight">{title}</h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-muted hover:text-text-primary hover:bg-secondary-bg transition-all"
            aria-label="Close Modal"
          >
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
