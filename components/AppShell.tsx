'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  ScanText,
  FolderLock,
  Users,
  ShieldCheck,
  Shield,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { ROLE_LABELS } from '@/lib/sentinel-types';

const ELDERLY_BOTTOM_TABS = [
  { href: '/home', label: 'หน้าหลัก', icon: Home },
  { href: '/scan', label: 'ตรวจสอบ', icon: ScanText },
  { href: '/evidence', label: 'หลักฐาน', icon: FolderLock },
  { href: '/family', label: 'ครอบครัว', icon: Users },
];

const FAMILY_BOTTOM_TABS = [
  { href: '/home', label: 'แจ้งเตือน', icon: Home },
  { href: '/scan', label: 'ช่วยตรวจ', icon: ScanText },
  { href: '/evidence', label: 'หลักฐาน', icon: FolderLock },
  { href: '/family', label: 'เชื่อมบัญชี', icon: Users },
];

const SIDEBAR_ITEMS = [
  { href: '/home', label: 'หน้าหลัก', familyLabel: 'แดชบอร์ดครอบครัว', icon: Home },
  { href: '/scan', label: 'ตรวจสอบข้อความ / ลิงก์', familyLabel: 'ช่วยสแกนตรวจสอบ', icon: ScanText },
  { href: '/evidence', label: 'แฟ้มหลักฐานดิจิทัล', familyLabel: 'หลักฐานที่แชร์ร่วมกัน', icon: FolderLock },
  { href: '/cyber-police', label: 'เตรียมแจ้งตำรวจไซเบอร์ 1441', familyLabel: 'เตรียมแจ้งตำรวจไซเบอร์ 1441', icon: Shield },
  { href: '/family', label: 'เชื่อมต่อครอบครัว', familyLabel: 'จัดการเชื่อมผู้สูงอายุ', icon: Users },
  { href: '/emergency', label: 'ขอความช่วยเหลือฉุกเฉิน', familyLabel: 'ศูนย์ช่วยเหลือฉุกเฉิน 1441', icon: AlertTriangle, urgent: true },
  { href: '/settings', label: 'ตั้งค่าและความเป็นส่วนตัว', familyLabel: 'ตั้งค่าและความเป็นส่วนตัว', icon: Settings },
];

export function AppShell({
  children,
  showBottomNav = true,
}: {
  children: React.ReactNode;
  showBottomNav?: boolean;
}) {
  const pathname = usePathname();
  const { user, evidenceList, unreadAlertCount } = useSentinel();

  const isFamily = user?.role === 'family';
  const bottomTabs = isFamily ? FAMILY_BOTTOM_TABS : ELDERLY_BOTTOM_TABS;

  const isActive = (href: string) => {
    if (href === '/evidence') {
      return pathname === '/evidence' || pathname.startsWith('/evidence/');
    }
    return pathname === href;
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-light-background text-light-on-background">
        <div className="lg:max-w-6xl lg:mx-auto lg:flex lg:gap-8 lg:px-6 lg:py-6">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:sticky lg:top-6 lg:self-start lg:bg-light-surface lg:rounded-2xl lg:border lg:border-light-outline-variant lg:p-5 lg:gap-6 lg:shadow-sm print:hidden">
            <Link href="/home" className="flex items-center gap-3 px-1">
              <div className="w-10 h-10 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <span className="font-display text-xl font-bold text-light-primary tracking-tight block leading-tight">
                  SENTINEL
                </span>
                <span className="font-body text-xs text-light-outline">
                  ดูแลภัยไซเบอร์ผู้สูงอายุ
                </span>
              </div>
            </Link>

            {user && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-light-surface-container-low">
                <AvatarImage
                  variant={isFamily ? 'daughter' : 'elderly'}
                  alt={user.name}
                  className="w-11 h-11 rounded-full"
                />
                <div className="min-w-0">
                  <p className="font-title text-sm font-semibold text-light-primary truncate">
                    {user.name}
                  </p>
                  <p className="font-body text-xs text-light-on-surface-variant truncate">
                    {ROLE_LABELS[user.role]}
                    {user.phone ? ` · ${user.phone}` : ''}
                  </p>
                </div>
              </div>
            )}

            <nav aria-label="เมนูหลักเดสก์ท็อป" className="flex flex-col gap-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const label = isFamily ? item.familyLabel : item.label;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl font-label text-sm font-medium flex items-center justify-between gap-2.5 transition-colors ${
                      item.urgent
                        ? active
                          ? 'bg-danger text-on-danger'
                          : 'bg-danger-container text-on-danger-container hover:opacity-90'
                        : active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </span>
                    {item.href === '/evidence' && (
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-light-inverse-primary' : 'text-light-outline'
                        }`}
                      >
                        {evidenceList.length}
                      </span>
                    )}
                    {item.href === '/home' && isFamily && unreadAlertCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-danger text-on-danger font-mono text-xs tabular-nums">
                        {unreadAlertCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Column */}
          <div
            className={`min-h-screen lg:min-h-0 flex-1 max-w-[430px] mx-auto lg:max-w-none flex flex-col ${
              showBottomNav ? 'pb-24 lg:pb-8' : 'pb-12 lg:pb-8'
            }`}
          >
            {children}
          </div>
        </div>

        {/* Mobile Fixed Bottom Navigation */}
        {showBottomNav && (
          <nav
            aria-label="เมนูหลัก"
            className="lg:hidden fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto bg-light-surface/95 backdrop-blur-md border-t border-light-outline-variant px-2 py-1.5 grid grid-cols-4 gap-1 z-30 print:hidden"
          >
            {bottomTabs.map((tab) => {
              const Icon = tab.icon;
              const active = isActive(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`relative min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <Icon className="w-6 h-6" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                  <span className="font-label text-[13px] leading-tight">{tab.label}</span>
                  {tab.href === '/home' && isFamily && unreadAlertCount > 0 && (
                    <span className="absolute top-1.5 right-4 w-2.5 h-2.5 rounded-full bg-danger" />
                  )}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </AuthGuard>
  );
}
