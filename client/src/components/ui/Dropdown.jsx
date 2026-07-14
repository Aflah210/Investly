import React from 'react';

const Dropdown = ({
  label,
  options = [], // [{ value: '...', label: '...' }]
  value,
  onChange,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`bg-secondary-bg border border-border-color/60 text-text-primary rounded-lg py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent cursor-pointer transition-all ${className}`}
        {...props}
      >
        {options.map((opt, i) => (
          <option key={i} value={opt.value} className="bg-primary-bg">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Dropdown;
