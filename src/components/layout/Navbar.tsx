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
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-xs transition-all">
      <div className="container mx-auto max-w-[1280px] flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6 md:gap-8">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
            <img 
              src="/Coldco Logo.png" 
              alt="ColdCo Logo" 
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <span className="hidden sm:inline-flex text-[10.5px] font-bold uppercase tracking-wider text-[#145E36] bg-[#145E36]/8 border border-[#145E36]/15 px-2.5 py-0.5 rounded-full">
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
                    className={`rounded-xl px-3.5 py-2 text-[13.5px] font-semibold transition ${
                      isActive
                        ? 'text-[#145E36] bg-[#145E36]/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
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
              <div className="flex items-center gap-2 bg-slate-100/80 border border-slate-200/80 rounded-xl px-3 py-1.5">
                <User className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-[13px] font-semibold text-slate-800">{currentUser.name}</span>
                <span className={`text-[10px] uppercase font-bold text-white px-2 py-0.5 rounded-md ${
                  isAdmin ? 'bg-[#145E36]' : 'bg-slate-700'
                }`}>
                  {currentUser.role}
                </span>
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[12.5px] text-[#145E36] font-semibold bg-[#145E36]/10 hover:bg-[#145E36]/15 border border-[#145E36]/20 rounded-xl px-3 py-1.5 transition"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Odoo Sync Live
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-[13px] text-rose-600 font-semibold hover:bg-rose-50 rounded-xl px-3 py-1.5 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-xl bg-[#145E36] hover:bg-[#0E4226] px-5 h-10 inline-flex items-center text-[13.5px] font-semibold text-white transition shadow-sm button-scale"
            >
              <LogIn className="h-4 w-4 mr-1.5" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <div className={`text-[10.5px] font-bold text-white px-2.5 py-0.5 rounded-lg capitalize ${
              isAdmin ? 'bg-[#145E36]' : 'bg-slate-700'
            }`}>
              {currentUser.role}
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drop-down drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-xl px-4 py-4 space-y-4 shadow-xl animate-fade">
          {currentUser ? (
            <>
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/70 rounded-2xl">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isAdmin ? 'bg-[#145E36]/10 text-[#145E36]' : 'bg-slate-200 text-slate-700'
                }`}>
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13.5px] font-bold text-slate-900 block truncate">{currentUser.name}</span>
                  <span className="text-[11.5px] text-slate-500 block truncate">{currentUser.email}</span>
                </div>
                <span className={`text-[10px] uppercase font-bold text-white px-2 py-0.5 rounded-md ${
                  isAdmin ? 'bg-[#145E36]' : 'bg-slate-700'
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
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold transition ${
                        isActive
                          ? 'text-[#145E36] bg-[#145E36]/10 border border-[#145E36]/20'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
              
              <div className="pt-2">
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center w-full h-11 text-[13.5px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100/80 rounded-2xl transition cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center w-full h-11 text-[14px] font-semibold text-white bg-[#145E36] hover:bg-[#0E4226] rounded-2xl transition shadow-sm"
            >
              <LogIn className="h-4 w-4 mr-2" />
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
