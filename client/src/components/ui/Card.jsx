import React from 'react';

const Card = ({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = '',
  hoverEffect = true,
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-card-bg border border-border-color/50 rounded-custom p-6 relative overflow-hidden transition-all duration-300 ${
        hoverEffect ? 'hover:border-primary-accent/40 hover:-translate-y-0.5' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {(title || subtitle || Icon || action) && (
        <div className="flex justify-between items-start mb-6 gap-4 border-b border-border-color/20 pb-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-2 bg-secondary-bg border border-border-color rounded-lg text-secondary-accent">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              {title && <h3 className="text-text-primary font-semibold text-lg tracking-tight">{title}</h3>}
              {subtitle && <p className="text-muted text-xs uppercase mt-0.5 font-medium tracking-wider">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
};

export default Card;
