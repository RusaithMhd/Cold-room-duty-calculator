'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCalculatorStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { ShieldAlert, LogIn, Mail, Lock } from 'lucide-react';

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
        router.push('/calculator');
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

      // Log user in
      loginUser(data);
      addToast(`Welcome back, ${data.name}!`, 'success');
      
      // Redirect based on role or default to calculator
      if (data.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/calculator');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
      addToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[420px] space-y-6">
          <div className="text-center">
            <h1 className="text-[24px] font-bold text-[#1E293B]">Welcome Back</h1>
            <p className="text-[13px] text-[#64748B] mt-1.5">Sign in to your Coldco Group Landed Cost account</p>
          </div>

          <Card className="p-6 border border-[#E5E7EB] bg-white shadow-sm rounded-2xl">
            {error && (
              <div className="mb-4 p-3.5 bg-[#FEF2F2] border border-[#FEE2E2] rounded-xl flex items-start gap-2.5 text-[13px] text-[#991B1B]">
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

              <Button
                type="submit"
                disabled={loading}
                className="w-full mt-6"
              >
                <LogIn className="h-4 w-4" />
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E5E7EB] text-center">
              <p className="text-[12px] text-[#64748B] leading-relaxed">
                <span className="font-semibold text-[#1E293B]">Demo Accounts:</span>
                <br />
                Admin: <code className="bg-[#F5F7F8] px-1 py-0.5 rounded font-mono text-[#145E36]">admin@coldco.com</code> / <code className="bg-[#F5F7F8] px-1 py-0.5 rounded font-mono text-[#145E36]">admin</code>
                <br />
                Sales: <code className="bg-[#F5F7F8] px-1 py-0.5 rounded font-mono text-[#145E36]">sales@coldco.com</code> / <code className="bg-[#F5F7F8] px-1 py-0.5 rounded font-mono text-[#145E36]">sales</code>
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
