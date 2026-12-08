'use client';

import React from 'react';
import Link from 'next/link';
import {
  FolderLock,
  Settings,
  Lock,
  Shield,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  BadgeCheck,
  ArrowRight,
  ScanText,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';

export default function EvidenceVaultPage() {
  const { evidenceList, user } = useSentinel();
  const isFamily = user?.role === 'family';

  return (
    <AppShell>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FolderLock className="w-7 h-7 text-light-inverse-primary" aria-hidden="true" />
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            {isFamily ? 'หลักฐานที่ผู้สูงอายุแชร์ให้' : 'แฟ้มหลักฐานดิจิทัล'}
          </h1>
        </div>
        <Link
          href="/settings"
          aria-label="ตั้งค่า"
          className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90"
        >
          <Settings className="w-5 h-5" aria-hidden="true" />
        </Link>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Vault Integrity Notice */}
        <div className="rounded-2xl bg-light-secondary-container text-light-on-secondary-container p-4 flex items-start gap-3 border border-light-outline-variant">
          <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-base">
            {isFamily
              ? 'แสดงเฉพาะหลักฐานที่ผู้สูงอายุเปิดสิทธิ์แชร์ให้ครอบครัวเห็นเท่านั้น'
              : 'ข้อความต้นฉบับและผลวิเคราะห์ถูกบันทึกแยกไว้แบบอ่านอย่างเดียว เพื่อใช้อ้างอิงแจ้งความ'}
          </p>
        </div>

        {/* Big Cyber Police Assist CTA */}
        <Link
          href="/cyber-police"
          className="min-h-14 w-full px-6 py-3.5 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2.5 shadow-md hover:bg-light-primary-container transition-colors whitespace-nowrap"
        >
          <Shield className="w-6 h-6" aria-hidden="true" />
          <span>เตรียมแจ้งตำรวจไซเบอร์</span>
        </Link>

        {/* Evidence List (Chronological) */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-semibold text-light-primary">
              รายการหลักฐาน (เรียงตามเวลาล่าสุด)
            </h2>
            <span className="font-label text-sm font-medium text-light-on-surface-variant tabular-nums">
              {evidenceList.length} รายการ
            </span>
          </div>

          {evidenceList.length === 0 ? (
            <div className="bg-light-surface rounded-3xl p-8 border border-light-outline-variant text-center flex flex-col items-center gap-4">
              <FolderLock className="w-10 h-10 text-light-outline" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-title text-lg font-semibold text-light-primary">
                  ยังไม่มีรายการหลักฐานที่บันทึกไว้
                </p>
                <p className="font-body text-base text-light-on-surface-variant">
                  {isFamily
                    ? 'เมื่อผู้สูงอายุสแกนข้อความและกดแชร์ให้ครอบครัว รายการจะแสดงที่นี่ทันที'
                    : 'เมื่อคุณตรวจสอบข้อความหรือภาพที่น่าสงสัยแล้ว สามารถกด "บันทึกเข้าแฟ้มหลักฐาน" เพื่อเก็บไว้เป็นหลักฐานได้ที่นี่'}
                </p>
              </div>
              {!isFamily && (
                <Link
                  href="/scan"
                  className="min-h-[48px] px-5 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-sm font-semibold inline-flex items-center gap-2"
                >
                  <ScanText className="w-4 h-4" aria-hidden="true" />
                  <span>ไปหน้าตรวจสอบข้อความ</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {evidenceList.map((item) => {
                const isDanger = item.level === 'danger';
                const isCaution = item.level === 'caution';
                return (
                  <Link
                    key={item.id}
                    href={`/evidence/${encodeURIComponent(item.id)}`}
                    className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col justify-between gap-2.5 hover:bg-light-surface-container-low transition-colors"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-label text-xs font-semibold whitespace-nowrap ${
                            isDanger
                              ? 'bg-danger-container text-on-danger-container'
                              : isCaution
                                ? 'bg-caution-container text-on-caution-container'
                                : 'bg-safe-container text-on-safe-container'
                          }`}
                        >
                          {isDanger ? (
                            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                          ) : isCaution ? (
                            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>
                            {isDanger ? 'เสี่ยงสูง' : isCaution ? 'ควรตรวจสอบ' : 'ปกติ'}
                          </span>
                        </span>
                        <span className="font-mono text-xs text-light-outline tabular-nums">
                          {item.dateLabel} · {item.timeLabel}
                        </span>
                      </div>

                      <h3 className="font-title text-lg font-semibold text-light-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-sm text-light-on-surface-variant">
                        {item.summaryLine} · รหัส <span className="font-mono">{item.shortCode}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant/60 gap-2">
                      <span className="inline-flex items-center gap-1 font-label text-xs font-medium text-safe">
                        {item.sharedWithFamily ? (
                          <>
                            <Users className="w-4 h-4" aria-hidden="true" />
                            <span>แชร์ให้ครอบครัวแล้ว</span>
                          </>
                        ) : (
                          <>
                            <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                            <span>เก็บเป็นส่วนตัว</span>
                          </>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 font-label text-sm font-semibold text-light-secondary whitespace-nowrap">
                        <span>ดูรายละเอียด</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
}
