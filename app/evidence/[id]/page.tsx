'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  BadgeCheck,
  Volume2,
  Shield,
  Share2,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';
import { DEFAULT_USER_SETTINGS } from '@/lib/sentinel-types';
import { speakThai } from '@/lib/speech';

export default function EvidenceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const decodedId = decodeURIComponent(id);
  const { getEvidenceById, toggleEvidenceShare, user } = useSentinel();
  const settings = user?.settings || DEFAULT_USER_SETTINGS;

  const item = getEvidenceById(decodedId);
  const [updatingShare, setUpdatingShare] = useState(false);

  if (!item) {
    return (
      <AppShell showBottomNav={false}>
        <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center gap-3">
          <Link
            href="/evidence"
            aria-label="กลับแฟ้มหลักฐาน"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold">รายละเอียดหลักฐาน</h1>
        </header>
        <div className="p-8 text-center flex flex-col items-center gap-3">
          <p className="font-body text-lg text-light-on-surface-variant">
            ไม่พบข้อมูลหลักฐานรหัสนี้ หรือยังไม่ได้รับสิทธิ์เข้าถึง
          </p>
          <Link
            href="/evidence"
            className="min-h-[44px] px-5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold inline-flex items-center"
          >
            กลับไปยังแฟ้มหลักฐาน
          </Link>
        </div>
      </AppShell>
    );
  }

  const isOwner = user?.uid === item.ownerUid;
  const isDanger = item.level === 'danger';
  const isCaution = item.level === 'caution';

  const readDetailAloud = () => {
    const levelDesc = isDanger
      ? 'พบสัญญาณเสี่ยงสูง'
      : isCaution
        ? 'ควรตรวจสอบเพิ่มเติม'
        : 'ยังไม่พบสัญญาณเสี่ยงชัดเจน';
    speakThai(
      `หลักฐานรหัส ${item.shortCode} บันทึกเมื่อวันที่ ${item.dateLabel} เวลา ${item.timeLabel} เป็นรายการ ${item.title} สถานะ ${levelDesc} ค่ะ`,
      settings.speechSpeed
    );
  };

  const handleToggleShare = async () => {
    setUpdatingShare(true);
    try {
      await toggleEvidenceShare(item.id, !item.sharedWithFamily);
    } finally {
      setUpdatingShare(false);
    }
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/evidence"
            aria-label="กลับแฟ้มหลักฐาน"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center shrink-0 hover:opacity-90"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-light-on-primary truncate">
            รายละเอียดหลักฐาน
          </h1>
        </div>
        <span className="font-mono text-xs bg-light-primary-container px-2.5 py-1 rounded-lg tabular-nums shrink-0">
          {item.shortCode}
        </span>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Status & Timestamp */}
        <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-label text-sm font-semibold whitespace-nowrap ${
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
                {isDanger
                  ? 'พบสัญญาณเสี่ยงสูง'
                  : isCaution
                    ? 'ควรตรวจสอบเพิ่มเติม'
                    : 'ยังไม่พบสัญญาณเสี่ยงชัดเจน'}
              </span>
            </span>

            <span className="font-label text-xs font-medium text-safe inline-flex items-center gap-1">
              <BadgeCheck className="w-4 h-4" aria-hidden="true" />
              <span>ต้นฉบับอ่านอย่างเดียว</span>
            </span>
          </div>

          <h2 className="font-headline text-xl font-bold text-light-primary">
            {item.title}
          </h2>
          <p className="font-mono text-sm text-light-on-surface-variant tabular-nums">
            บันทึกเมื่อ: {item.dateLabel} · {item.timeLabel}
          </p>

          <button
            type="button"
            onClick={readDetailAloud}
            className="min-h-[48px] mt-1 px-4 rounded-2xl bg-light-secondary-container text-light-on-secondary-container font-label text-base font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            <span>อ่านรายละเอียดหลักฐานด้วยเสียง</span>
          </button>
        </section>

        {/* Desktop 2-column split: Original File vs AI Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-title text-lg font-semibold text-light-primary">
                ข้อความต้นฉบับที่บันทึกไว้
              </h3>
              <span className="px-2.5 py-0.5 rounded-lg bg-light-surface-container font-label text-xs font-medium text-light-on-surface-variant whitespace-nowrap">
                อ่านอย่างเดียว
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-low p-4 font-body text-base text-light-on-surface break-words leading-relaxed">
              “{item.originalText}”
            </div>

            <div className="flex flex-col gap-1.5 pt-1 font-body text-base">
              <p>
                <strong className="text-light-primary">ผู้ส่ง / เบอร์:</strong>{' '}
                <span className="font-mono text-sm">{item.senderOrSource}</span>
              </p>
              {item.detectedLink && (
                <p>
                  <strong className="text-light-primary">ลิงก์ที่พบ:</strong>{' '}
                  <span className="font-mono text-sm text-danger break-all">
                    {item.detectedLink}
                  </span>
                </p>
              )}
            </div>
          </section>

          <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-3">
            <h3 className="font-title text-lg font-semibold text-light-primary">
              สรุปผลวิเคราะห์จาก AI
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-base text-light-on-surface">
              {item.reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-sm text-light-secondary font-semibold shrink-0 mt-0.5 tabular-nums">
                    0{i + 1}.
                  </span>
                  <span className="leading-relaxed">{r}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Owner Privacy Share Control */}
        {isOwner && (
          <section className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-base font-semibold text-light-primary">
                  อนุญาตให้ครอบครัวดูหลักฐานนี้
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  {item.sharedWithFamily
                    ? 'ครอบครัวที่เชื่อมบัญชีแล้วสามารถดูรายการนี้ได้'
                    : 'ตอนนี้เก็บไว้ดูคนเดียว (ส่วนตัว)'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={updatingShare}
              onClick={handleToggleShare}
              className={`min-h-[42px] px-4 rounded-xl font-label text-sm font-semibold cursor-pointer whitespace-nowrap ${
                item.sharedWithFamily
                  ? 'bg-safe-container text-on-safe-container'
                  : 'bg-light-surface-container text-light-on-surface'
              }`}
            >
              {item.sharedWithFamily ? 'เปิดแชร์อยู่' : 'ปิดการแชร์'}
            </button>
          </section>
        )}

        {/* Actions */}
        <section className="flex flex-col gap-3">
          <Link
            href="/cyber-police"
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Shield className="w-5 h-5" aria-hidden="true" />
            <span>นำไปเตรียมแจ้งตำรวจไซเบอร์</span>
          </Link>
          {isOwner && (
            <Link
              href="/family"
              className="min-h-[52px] w-full px-5 py-3 rounded-2xl bg-light-surface border border-light-outline text-light-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-surface-container-low whitespace-nowrap"
            >
              <Share2 className="w-5 h-5" aria-hidden="true" />
              <span>ส่งสรุปให้ครอบครัว</span>
            </Link>
          )}
        </section>
      </main>
    </AppShell>
  );
}
