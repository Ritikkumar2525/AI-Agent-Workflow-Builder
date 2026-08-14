'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Workflow, Play, Settings, Bell, Zap } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { QuotaIndicator } from './QuotaIndicator';
import { OrgSwitcher } from './OrgSwitcher';

export function TopNav() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const navLinks = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Workflows', href: '/dashboard/workflows', icon: Workflow },
    { name: 'Runs', href: '/dashboard/runs', icon: Play },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-50 h-14 bg-black/60 backdrop-blur-xl backdrop-saturate-150 border-b border-white/[0.08]">
      <div className="max-w-[1400px] mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2 text-white hover:text-white/80 transition-colors">
            <Zap className="w-5 h-5 fill-white" />
            <span className="font-semibold tracking-tight">FlowForge AI</span>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
              
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    isActive 
                      ? 'text-white bg-white/[0.06]' 
                      : 'text-[#999] hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <QuotaIndicator />
          <button className="text-[#999] hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06]">
            <Bell className="w-4 h-4" />
          </button>
          <OrgSwitcher />
          {user && (
            <div className="relative">
              <button 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="w-8 h-8 rounded-full bg-white/[0.08] ring-1 ring-white/[0.08] flex items-center justify-center overflow-hidden hover:bg-white/[0.12] transition-colors"
              >
                <span className="text-xs font-medium text-white">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </span>
              </button>
              
              {isUserMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setIsUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-black ring-1 ring-white/[0.08] shadow-2xl overflow-hidden z-50 animate-fade-in origin-top-right">
                    <div className="px-4 py-3 border-b border-white/[0.08]">
                      <p className="text-sm font-medium text-white truncate">{user.displayName || 'User'}</p>
                      <p className="text-xs text-[#999] truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-white/[0.06] transition-colors"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
