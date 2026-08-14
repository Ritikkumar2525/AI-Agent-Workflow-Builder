'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Zap } from 'lucide-react';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signUp } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await signUp(email, password, name);
      if (res?.success) {
        router.push('/dashboard');
      } else {
        setError(res?.error || 'Registration failed');
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred');
      console.error('Registration failed', err);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-2 mb-8">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08]">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-semibold tracking-tight text-white">FlowForge AI</span>
      </div>
      
      <div className="w-full rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">Create account</h1>
          <p className="text-[#999] text-sm mt-1">Start building your AI agent workflows.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 ring-1 ring-red-500/20 rounded-xl mb-4">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#999]" htmlFor="name">Name</label>
            <input 
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white placeholder:text-white/40 focus:ring-white/20 focus:outline-none transition-all duration-200"
              placeholder="Jane Doe"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#999]" htmlFor="email">Email</label>
            <input 
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white placeholder:text-white/40 focus:ring-white/20 focus:outline-none transition-all duration-200"
              placeholder="name@example.com"
            />
          </div>
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#999]" htmlFor="password">Password</label>
            <input 
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] ring-1 ring-white/[0.08] text-white placeholder:text-white/40 focus:ring-white/20 focus:outline-none transition-all duration-200"
              placeholder="••••••••"
            />
          </div>
          
          <button 
            type="submit"
            className="w-full mt-2 py-3 rounded-full bg-white text-black font-medium hover:opacity-90 transition-all duration-200"
          >
            Create account
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-[#999]">
            Already have an account?{' '}
            <Link href="/login" className="text-white hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
