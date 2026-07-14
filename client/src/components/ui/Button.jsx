import React from 'react';

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // primary, secondary, success, danger, muted, outline
  size = 'md', // sm, md, lg
  className = '',
  disabled = false,
  isLoading = false,
  icon: Icon,
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary-bg focus:ring-primary-accent disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary-accent text-text-primary hover:bg-blue-600 active:bg-blue-700',
    secondary: 'bg-transparent border border-border-color text-text-secondary hover:bg-card-bg active:bg-card-elevated hover:text-text-primary',
    success: 'bg-positive text-text-primary hover:bg-green-600 active:bg-green-700',
    danger: 'bg-negative text-text-primary hover:bg-red-600 active:bg-red-700',
    muted: 'bg-muted text-primary-bg hover:bg-opacity-90',
    outline: 'border border-primary-accent text-primary-accent hover:bg-primary-accent/10 active:bg-primary-accent/20'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Loading...
        </>
      ) : (
        <>
          {Icon && <span className="mr-2 inline-flex"><Icon size={size === 'sm' ? 14 : 18} /></span>}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;
