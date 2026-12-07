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
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';

export default function EvidenceVaultPage() {
  const { evidenceList } = useSentinel();

  return (
    <AppShell>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FolderLock className="w-7 h-7 text-light-inverse-primary" aria-hidden="true" />
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            แฟ้มหลักฐานดิจิทัล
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
            ไฟล์ต้นฉบับถูกแยกเก็บและไม่ถูกแก้ไข เรียงตามลำดับวันเวลาเพื่อใช้อ้างอิง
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
              รายการหลักฐาน (เรียงตามเวลา)
            </h2>
            <span className="font-label text-sm font-medium text-light-on-surface-variant tabular-nums">
              {evidenceList.length} รายการ
            </span>
          </div>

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
                      {item.summaryLine} · รหัส <span className="font-mono">{item.id}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant/60">
                    <span className="inline-flex items-center gap-1 font-label text-xs font-medium text-safe">
                      <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                      <span>บันทึกไฟล์ต้นฉบับแล้ว</span>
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
        </section>
      </main>
    </AppShell>
  );
}
