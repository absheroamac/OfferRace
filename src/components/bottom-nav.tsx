'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Briefcase, Calendar, BarChart3 } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'Applications', icon: Briefcase, href: '/applications' },
    { label: 'Spacer', icon: null, href: '' }, // Placeholder for FAB
    { label: 'Calendar', icon: Calendar, href: '/calendar' },
    { label: 'Analytics', icon: BarChart3, href: '/analytics' },
  ];

  const isActive = (href: string) => {
    if (href === '/dashboard' && pathname === '/') return true;
    return pathname === href || pathname?.startsWith(href + '/');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/80 backdrop-blur-md border-t border-slate-900 pb-safe">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between relative">
        {navItems.map((item) => {
          if (item.label === 'Spacer') {
            return <div key="spacer" className="w-12 h-12" />; // Spacer for FAB
          }

          const Icon = item.icon!;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 py-1 text-center group"
            >
              <div
                className={`p-1.5 rounded-xl transition-all duration-300 ${
                  active
                    ? 'text-indigo-400 bg-indigo-500/10 scale-110'
                    : 'text-slate-500 hover:text-slate-300 group-active:scale-95'
                }`}
              >
                <Icon className="w-5.5 h-5.5" />
              </div>
              <span
                className={`text-[10px] font-medium mt-0.5 transition-colors ${
                  active ? 'text-indigo-400 font-semibold' : 'text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
