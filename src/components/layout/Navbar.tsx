'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Shield, Calculator, BarChart3, LogOut, LogIn, User, FolderKanban, Users, Package, FileText, ChevronDown } from 'lucide-react';
import { useCalculatorStore } from '@/lib/store';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { currentUser, logoutUser } = useCalculatorStore();

  const isAdmin = currentUser?.role === 'admin';

  // Clean Corporate Navigation Items
  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Design Studio', href: '/design-wizard', icon: Calculator },
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'Customers', href: '/customers', icon: Users },
    { name: 'Catalog', href: '/catalog', icon: Package },
    { name: 'Quotes', href: '/quotes', icon: FileText },
    { name: 'Duty Calc', href: '/calculator', icon: Calculator },
    ...(isAdmin ? [{ name: 'Admin', href: '/admin', icon: Shield }] : []),
  ];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logoutUser();
    setIsProfileOpen(false);
    setIsOpen(false);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs transition-all">
      <div className="w-full max-w-[1440px] mx-auto flex h-16 items-center justify-between px-3 sm:px-5 lg:px-8 gap-2 sm:gap-4">
        {/* Left Side: Brand Logo & Navigation Links */}
        <div className="flex items-center gap-3 lg:gap-5 xl:gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-90 shrink-0">
            <img 
              src="/Coldco Logo.png" 
              alt="ColdCo Logo" 
              className="h-7 sm:h-8 lg:h-9 w-auto object-contain"
            />
            <span className="hidden xl:inline-flex text-[10px] font-extrabold uppercase tracking-wider text-[#145E36] bg-[#145E36]/10 border border-[#145E36]/20 px-2 py-0.5 rounded-full whitespace-nowrap">
              Engine Suite
            </span>
          </Link>
          
          {currentUser && (
            <nav className="hidden md:flex items-center gap-1 xl:gap-1.5 shrink-0">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                      isActive
                        ? 'text-[#145E36] bg-[#145E36]/10 font-bold border border-[#145E36]/20 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right Side: Profile Pill with Click Dropdown */}
        <div className="hidden md:flex items-center shrink-0 relative" ref={dropdownRef}>
          {currentUser ? (
            <>
              {/* Profile Trigger Button */}
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100/90 border border-slate-200 rounded-2xl px-3 py-1.5 shadow-2xs transition cursor-pointer"
              >
                <div className="h-7 w-7 rounded-xl bg-[#145E36]/10 text-[#145E36] flex items-center justify-center font-bold text-xs shrink-0 border border-[#145E36]/20">
                  <User className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">{currentUser.name}</span>
                <span className={`text-[9px] uppercase font-black text-white px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                  isAdmin ? 'bg-[#145E36]' : 'bg-slate-700'
                }`}>
                  {currentUser.role}
                </span>
                <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180 text-[#145E36]' : ''}`} />
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileOpen && (
                <div className="absolute right-0 top-12 w-60 bg-white border border-slate-200/90 rounded-2xl shadow-xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-2">
                  {/* User Profile Header */}
                  <div className="p-2.5 bg-slate-50 border border-slate-200/70 rounded-xl">
                    <span className="text-xs font-extrabold text-slate-900 block truncate">{currentUser.name}</span>
                    <span className="text-[11px] text-slate-500 block truncate mt-0.5">{currentUser.email || 'admin@coldco.co.uk'}</span>
                    <span className={`inline-block text-[9px] uppercase font-bold text-white px-2 py-0.5 rounded-md mt-1.5 ${
                      isAdmin ? 'bg-[#145E36]' : 'bg-slate-700'
                    }`}>
                      Role: {currentUser.role}
                    </span>
                  </div>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-[#145E36] hover:bg-slate-50 rounded-xl transition"
                    >
                      <Shield className="h-4 w-4 text-[#145E36]" />
                      <span>Admin Settings & Logs</span>
                    </Link>
                  )}

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-xl bg-[#145E36] hover:bg-[#0E4226] px-4 h-9 inline-flex items-center text-xs font-bold text-white transition shadow-sm"
            >
              <LogIn className="h-3.5 w-3.5 mr-1.5" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu toggle (Shown under md screens) */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <div className={`text-[10px] font-bold text-white px-2.5 py-0.5 rounded-lg capitalize ${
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
