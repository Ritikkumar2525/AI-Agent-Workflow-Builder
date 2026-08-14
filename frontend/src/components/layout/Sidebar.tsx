'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Workflow, Play, Settings, ChevronLeft, ChevronRight, Zap } from 'lucide-react';

import { OrgSwitcher } from './OrgSwitcher';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Workflows', href: '/dashboard/workflows', icon: Workflow },
  { name: 'Runs', href: '/dashboard/runs', icon: Play },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      style={{ width: collapsed ? 80 : 280 }}
      className="relative flex flex-col h-screen border-r bg-gray-950 border-gray-800/50 z-20 transition-all duration-300"
    >
      {/* Logo Area */}
      <div className="flex items-center h-16 px-4 border-b border-gray-800/50 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
              FlowForge AI
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard');
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-600/10 text-blue-400'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              }`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-300'}`} />
              {!collapsed && (
                <span className="ml-3 font-medium truncate">{item.name}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Org Switcher */}
      <div className="p-4 border-t border-gray-800/50">
        <OrgSwitcher />
      </div>

      {/* Collapse Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute z-30 flex items-center justify-center w-6 h-6 bg-gray-800 border border-gray-700 rounded-full -right-3 top-20 text-gray-400 hover:text-white transition-colors hover:bg-gray-700"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </div>
  );
}
