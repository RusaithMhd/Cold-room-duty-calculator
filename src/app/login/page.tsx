'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCalculatorStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';
import Input from '@/components/ui/Input';
import { ShieldAlert, LogIn } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { loginUser, addToast, currentUser, isHydrated } = useCalculatorStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isHydrated && currentUser) {
      if (currentUser.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    }
  }, [isHydrated, currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      loginUser(data);
      addToast(`Welcome back, ${data.name}!`, 'success');
      
      if (data.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
      addToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="text-center">
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">ColdCo Authentication</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">Sign in to your ColdCo Group Landed Cost & Engineering account</p>
          </div>

          <div className="p-6 sm:p-8 border border-slate-200 bg-white shadow-sm rounded-3xl">
            {error && (
              <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Input
                  label="Email Address"
                  type="email"
                  required
                  placeholder="name@coldco.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="relative">
                <Input
                  label="Password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer py-3 flex items-center justify-center gap-2 mt-6"
              >
                <LogIn className="h-4 w-4" />
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 text-center">
              <p className="text-xs text-slate-600 leading-relaxed">
                <span className="font-bold text-slate-900 block mb-1">Demo Credentials:</span>
                Admin: <code className="bg-slate-100 text-[#145E36] font-bold px-1.5 py-0.5 rounded border border-slate-200">admin@coldco.com</code> / <code className="bg-slate-100 font-mono px-1.5 py-0.5 rounded border border-slate-200">admin</code>
                <br />
                Sales: <code className="bg-slate-100 text-[#145E36] font-bold px-1.5 py-0.5 rounded border border-slate-200">rusa.rock72@gmail.com</code> / <code className="bg-slate-100 font-mono px-1.5 py-0.5 rounded border border-slate-200">rusaith123</code>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
