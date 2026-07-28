'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Shield, Calculator, BarChart3, LogOut, LogIn, User } from 'lucide-react';
import { useCalculatorStore } from '@/lib/store';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, logoutUser } = useCalculatorStore();

  const isAdmin = currentUser?.role === 'admin';

  // Sales agents only see Calculator + Analytics; Admins also get Admin Console
  const navItems = [
    { name: 'Calculator', href: '/calculator', icon: Calculator },
    { name: 'Analytics', href: '/dashboard', icon: BarChart3 },
    ...(isAdmin ? [{ name: 'Admin Console', href: '/admin', icon: Shield }] : []),
  ];

  const handleLogout = () => {
    logoutUser();
    setIsOpen(false);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E7EB] bg-white">
      <div className="container mx-auto max-w-[1280px] flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
            <img 
              src="/Coldco Logo.png" 
              alt="ColdCo Logo" 
              className="h-9 w-auto object-contain"
            />
            <span className="ml-1 text-[11px] font-semibold uppercase tracking-wider text-[#145E36] bg-[#145E36]/5 px-2 py-0.5 rounded-full">
              Landed Cost
            </span>
          </Link>
          
          {currentUser && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3.5 py-2 text-[14px] font-medium transition ${
                      isActive
                        ? 'text-[#145E36] bg-[#145E36]/5'
                        : 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7F8]'
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {currentUser ? (
            <>
              {/* User Session Info */}
              <div className="flex items-center gap-2 bg-[#F5F7F8] border border-[#E5E7EB] rounded-xl px-3 py-1.5">
                <User className="h-3.5 w-3.5 text-[#64748B]" />
                <span className="text-[13px] font-semibold text-[#1E293B]">{currentUser.name}</span>
                <span className={`text-[10px] uppercase font-bold text-white px-1.5 py-0.5 rounded-md ${
                  isAdmin ? 'bg-[#145E36]' : 'bg-[#3A7080]'
                }`}>
                  {currentUser.role}
                </span>
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-[13px] text-[#145E36] font-medium bg-[#145E36]/5 hover:bg-[#145E36]/10 rounded-lg px-3 py-1.5 transition"
                >
                  Odoo Sync Live
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-[13px] text-[#DC2626] font-semibold hover:bg-[#DC2626]/5 rounded-lg px-3 py-1.5 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-[12px] bg-[#145E36] hover:bg-[#0E4226] px-5 h-10 inline-flex items-center text-[13px] font-semibold text-white transition button-scale"
            >
              <LogIn className="h-4 w-4 mr-1.5" />
              Sign In
            </Link>
          )}
        </div>

        {/* Hamburger toggle for mobile */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <div className={`text-[11px] font-bold text-white px-2 py-0.5 rounded-lg capitalize ${
              isAdmin ? 'bg-[#145E36]' : 'bg-[#3A7080]'
            }`}>
              {currentUser.role}
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F5F7F8] transition"
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drop-down drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-[#E5E7EB] bg-white px-6 py-4 space-y-4 animate-fade">
          {currentUser ? (
            <>
              <div className="flex items-center gap-3 py-2 border-b border-[#E5E7EB]">
                <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                  isAdmin ? 'bg-[#145E36]/10' : 'bg-[#3A7080]/10'
                }`}>
                  <User className={`h-4 w-4 ${isAdmin ? 'text-[#145E36]' : 'text-[#3A7080]'}`} />
                </div>
                <div>
                  <span className="text-[13px] font-bold text-[#1E293B] block">{currentUser.name}</span>
                  <span className="text-[11px] text-[#64748B] block mt-0.5">{currentUser.email}</span>
                </div>
                <span className={`ml-auto text-[10px] uppercase font-bold text-white px-2 py-0.5 rounded-md ${
                  isAdmin ? 'bg-[#145E36]' : 'bg-[#3A7080]'
                }`}>
                  {currentUser.role}
                </span>
              </div>

              <nav className="flex flex-col gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-semibold transition ${
                        isActive
                          ? 'text-[#145E36] bg-[#145E36]/5'
                          : 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7F8]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
              
              <div className="flex flex-col gap-2 pt-4 border-t border-[#E5E7EB]">
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center h-11 text-[13px] font-semibold text-[#DC2626] bg-[#DC2626]/5 hover:bg-[#DC2626]/10 rounded-xl transition cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-1.5" />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center h-11 text-[13px] font-semibold text-white bg-[#145E36] hover:bg-[#0E4226] rounded-xl transition"
              >
                <LogIn className="h-4 w-4 mr-1.5" />
                Sign In
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
