import React from 'react';

export default function Card({
  className = '',
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-3xl bg-white/5 transition-colors duration-300 sm:rounded-4xl ${
        className.includes('p-') ? '' : 'p-4 sm:p-6 lg:p-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}
