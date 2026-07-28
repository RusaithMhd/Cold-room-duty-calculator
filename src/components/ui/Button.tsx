import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  children: React.ReactNode;
}

export default function Button({ 
  variant = 'primary', 
  className = '', 
  children, 
  ...props 
}: ButtonProps) {
  const baseStyle = 'button-scale h-12 px-6 rounded-[12px] text-[14px] font-medium flex items-center justify-center gap-2 transition duration-150 ease-in-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-[#145E36] text-white hover:bg-[#0E4226] shadow-sm',
    secondary: 'bg-[#F5F7F8] text-[#1E293B] hover:bg-[#E5E7EB] border border-[#E5E7EB]',
    danger: 'bg-[#DC2626] text-white hover:bg-[#b91c1c]',
    ghost: 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7F8]',
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
