import React from 'react';

const Input = React.forwardRef(({
  label,
  type = 'text',
  placeholder,
  error,
  helperText,
  icon: Icon,
  className = '',
  ...props
}, ref) => {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
            <Icon className="w-4 h-4" />
          </span>
        )}
        <input
          ref={ref}
          type={type}
          placeholder={placeholder}
          className={`w-full bg-secondary-bg border rounded-lg py-2.5 px-3.5 text-sm text-text-primary placeholder:text-muted/60 focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent transition-all ${
            Icon ? 'pl-10' : ''
          } ${
            error ? 'border-negative focus:border-negative focus:ring-negative' : 'border-border-color/60'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-negative font-medium">{error}</p>}
      {!error && helperText && <p className="text-xs text-muted/80">{helperText}</p>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
