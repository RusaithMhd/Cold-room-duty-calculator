import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export default function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`premium-card p-6 bg-white border border-[#E5E7EB] rounded-[16px] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
