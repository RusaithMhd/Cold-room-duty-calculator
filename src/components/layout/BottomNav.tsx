'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, BarChart3, Shield, Home } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: 'Duty Calc', href: '/', icon: Home },
    { name: 'Design Studio', href: '/design-wizard', icon: Calculator },
    { name: 'Catalog', href: '/catalog', icon: BarChart3 },
    { name: 'Admin', href: '/admin', icon: Shield },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[#E5E7EB] bg-white/95 px-4 py-2.5 backdrop-blur-md">
      <div className="flex justify-around items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-1 transition ${
                isActive ? 'text-[#145E36]' : 'text-[#64748B]'
              }`}
            >
              <div className={`p-1 rounded-lg transition ${isActive ? 'bg-[#145E36]/5' : ''}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
