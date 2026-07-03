import React from 'react';

const Badge = ({
  children,
  variant = 'primary', // primary, secondary, success, danger, warning, muted
  className = '',
  ...props
}) => {
  const baseStyle = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wider select-none';
  
  const variants = {
    primary: 'bg-primary-accent/10 border-primary-accent/30 text-primary-accent',
    secondary: 'bg-secondary-accent/10 border-secondary-accent/30 text-secondary-accent',
    success: 'bg-positive/10 border-positive/30 text-positive',
    danger: 'bg-negative/10 border-negative/30 text-negative',
    warning: 'bg-warning/10 border-warning/30 text-warning',
    muted: 'bg-muted/10 border-border-color text-muted'
  };

  return (
    <span className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

export default Badge;
