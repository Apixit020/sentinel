'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  Volume2,
  LogOut,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { ROLE_LABELS } from '@/lib/sentinel-types';

export default function SettingsPage() {
  const { user, settings, updateSettings } = useSentinel();

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/home"
            aria-label="กลับหน้าหลัก"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            ตั้งค่าและความเป็นส่วนตัว
          </h1>
        </div>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* User Profile Card */}
        <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex items-center gap-4">
          <AvatarImage
            variant="elderly"
            alt={user.name}
            className="w-14 h-14 rounded-full border border-light-outline-variant"
          />
          <div className="flex-1 min-w-0">
            <h2 className="font-title text-xl font-semibold text-light-primary truncate">
              {user.name}
            </h2>
            <p className="font-body text-base text-light-on-surface-variant">
              บทบาท: {ROLE_LABELS[user.role]} ·{' '}
              <span className="font-mono text-sm tabular-nums">{user.phone}</span>
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Privacy & Consent Controls */}
          <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 text-light-primary">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              <h3 className="font-headline text-xl font-semibold">
                ความเป็นส่วนตัวและความปลอดภัย
              </h3>
            </div>

            <label className="flex items-center justify-between gap-4 py-2 border-b border-light-outline-variant/60">
              <div>
                <p className="font-title text-base font-semibold text-light-on-surface">
                  ขออนุญาตก่อนอ่านข้อความ
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  ไม่อ่านแชตหรือ SMS อัตโนมัติ
                </p>
              </div>
              <input
                type="checkbox"
                checked
                disabled
                aria-label="ขออนุญาตก่อนอ่านข้อความ (เปิดใช้งานเสมอ)"
                className="w-6 h-6 rounded text-light-primary shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-4 py-2 border-b border-light-outline-variant/60">
              <div>
                <p className="font-title text-base font-semibold text-light-on-surface">
                  ไม่บันทึกสายโทรอัตโนมัติ
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  คุ้มครองความเป็นส่วนตัวทุกการสนทนา
                </p>
              </div>
              <input
                type="checkbox"
                checked
                disabled
                aria-label="ไม่บันทึกสายโทรอัตโนมัติ (เปิดใช้งานเสมอ)"
                className="w-6 h-6 rounded text-light-primary shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
              <div>
                <p className="font-title text-base font-semibold text-light-on-surface">
                  เปิดไมโครโฟนเฉพาะตอนกดปุ่ม
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  ไม่ฟังเสียงตลอดเวลา
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.micOnlyOnPress}
                onChange={(e) => updateSettings({ micOnlyOnPress: e.target.checked })}
                className="w-6 h-6 rounded text-light-secondary shrink-0"
              />
            </label>
          </section>

          {/* Voice Assistant Settings */}
          <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 text-light-primary">
              <Volume2 className="w-6 h-6" aria-hidden="true" />
              <h3 className="font-headline text-xl font-semibold">
                ผู้ช่วยเสียงภาษาไทย
              </h3>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-base font-semibold text-light-on-surface">
                ความเร็วในการพูด
              </span>
              <select
                value={settings.speechSpeed}
                onChange={(e) =>
                  updateSettings({
                    speechSpeed: e.target.value === 'normal' ? 'normal' : 'slow',
                  })
                }
                className="min-h-[48px] px-3.5 rounded-xl border border-light-outline bg-light-surface font-body text-base text-light-on-surface"
              >
                <option value="slow">ช้าและชัดเจน (แนะนำสำหรับผู้สูงอายุ)</option>
                <option value="normal">ปานกลาง</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
              <div>
                <p className="font-title text-base font-semibold text-light-on-surface">
                  แสดงคำบรรยายข้อความเสมอ
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  สำหรับผู้ที่ไม่ได้ยินเสียงชัดเจน
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.alwaysShowCaptions}
                onChange={(e) =>
                  updateSettings({ alwaysShowCaptions: e.target.checked })
                }
                className="w-6 h-6 rounded text-light-secondary shrink-0"
              />
            </label>
          </section>
        </div>

        {/* Sign Out */}
        <Link
          href="/auth"
          className="min-h-[52px] w-full rounded-2xl bg-light-surface border border-light-outline text-danger font-label text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-danger-container/30 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-5 h-5" aria-hidden="true" />
          <span>ออกจากระบบ</span>
        </Link>
      </main>
    </AppShell>
  );
}
