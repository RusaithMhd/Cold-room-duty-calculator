'use client';

import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  content: string;
}

export default function Tooltip({ content }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative inline-flex items-center ml-1">
      <button
        type="button"
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        className="text-[#64748B] hover:text-[#1E293B] cursor-help p-0.5 rounded-full transition"
        aria-label="More information"
      >
        <HelpCircle className="h-4 w-4" />
      </button>
      {visible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-[#1E293B] text-white text-[12px] rounded-lg shadow-lg z-50 animate-fade">
          <div className="relative">
            {content}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-[#1E293B] rotate-45 mt-1" />
          </div>
        </div>
      )}
    </div>
  );
}
