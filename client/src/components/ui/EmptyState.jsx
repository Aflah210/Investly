import React from 'react';
import Button from './Button';

const EmptyState = ({
  title = 'No data available',
  description = 'Start adding records or check back later.',
  icon: Icon,
  actionLabel,
  onActionClick,
  className = '',
  ...props
}) => {
  return (
    <div 
      className={`flex flex-col items-center justify-center text-center p-12 bg-card-bg/20 border border-dashed border-border-color/40 rounded-custom ${className}`}
      {...props}
    >
      {Icon && (
        <div className="p-4 bg-secondary-bg border border-border-color/50 rounded-full text-muted mb-4 animate-pulse">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-text-primary tracking-tight mb-1">{title}</h3>
      <p className="text-sm text-muted max-w-sm mb-6 leading-relaxed">{description}</p>
      {actionLabel && onActionClick && (
        <Button onClick={onActionClick} variant="outline" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
