import React from 'react';

const Table = ({
  headers = [],
  children,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full overflow-x-auto rounded-custom border border-border-color/30 bg-card-bg/20">
      <table className={`w-full min-w-[600px] text-left border-collapse ${className}`} {...props}>
        <thead>
          <tr className="border-b border-border-color/50 bg-secondary-bg/50">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-text-secondary select-none"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-color/20 text-sm text-text-secondary">
          {children}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
