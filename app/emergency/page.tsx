'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Volume2,
  Hand,
  Phone,
  Shield,
  FolderLock,
  BellRing,
  Loader2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { DEFAULT_USER_SETTINGS } from '@/lib/sentinel-types';
import { speakThai } from '@/lib/speech';

export default function EmergencyHelpPage() {
  const { familyLinks, user, sendEmergencyAlertToFamily } = useSentinel();
  const settings = user?.settings || DEFAULT_USER_SETTINGS;
  const primaryLink = familyLinks[0];

  const [sendingAlert, setSendingAlert] = useState(false);
  const [alertSentCount, setAlertSentCount] = useState<number | null>(null);
  const [alertError, setAlertError] = useState('');

  const speakCalmHelp = () => {
    speakThai(
      'กรุณาตั้งสติและหยุดทำรายการทันทีนะคะ ยังไม่ต้องโอนเงิน กดปุ่มส่งแจ้งเตือนฉุกเฉินหรือโทรหาครอบครัว หรือกดปุ่มสีฟ้าเพื่อโทรสายด่วนตำรวจไซเบอร์ 1441 ค่ะ',
      settings.speechSpeed
    );
  };

  const handleTriggerEmergencyAlert = async () => {
    setSendingAlert(true);
    setAlertError('');
    try {
      const count = await sendEmergencyAlertToFamily();
      setAlertSentCount(count);
    } catch (err) {
      setAlertError(err instanceof Error ? err.message : 'ไม่สามารถส่งแจ้งเตือนได้');
    } finally {
      setSendingAlert(false);
    }
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Urgent Header */}
      <header className="bg-danger text-on-danger px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/home"
            aria-label="กลับหน้าหลัก"
            className="w-11 h-11 rounded-full bg-white/20 text-on-danger inline-flex items-center justify-center hover:bg-white/30"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-on-danger">
            ขอความช่วยเหลือฉุกเฉิน
          </h1>
        </div>
        <button
          type="button"
          onClick={speakCalmHelp}
          aria-label="ฟังคำแนะนำ"
          className="w-11 h-11 rounded-full bg-white/20 text-on-danger inline-flex items-center justify-center hover:bg-white/30 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Calm Down & Pause Card */}
        <section className="rounded-3xl bg-danger-container text-on-danger-container p-6 border border-danger/30 flex flex-col items-center gap-3 text-center">
          <div className="w-16 h-16 rounded-2xl bg-danger/10 text-danger flex items-center justify-center">
            <Hand className="w-9 h-9" aria-hidden="true" />
          </div>
          <h2 className="font-headline text-2xl font-bold">
            ตั้งสติ และหยุดทำรายการทันที
          </h2>
          <p className="font-body text-lg max-w-prose leading-relaxed">
            วางสายหรือปิดหน้าจอนั้นไว้ก่อน ยังไม่ต้องโอนเงินและไม่ต้องบอกรหัส OTP
            ให้ใครครับ/ค่ะ
          </p>
        </section>

        {/* Real-time Emergency Alert to Family */}
        {user?.role === 'elderly' && (
          <section className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={sendingAlert}
              onClick={handleTriggerEmergencyAlert}
              className="min-h-[60px] w-full px-5 py-3.5 rounded-2xl bg-danger text-on-danger font-label text-base font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm hover:opacity-95 cursor-pointer"
            >
              {sendingAlert ? (
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
              ) : (
                <BellRing className="w-6 h-6" aria-hidden="true" />
              )}
              <span>ส่งแจ้งเตือนฉุกเฉินเข้าแดชบอร์ดครอบครัวทันที</span>
            </button>
            {alertSentCount !== null && (
              <p className="rounded-xl bg-safe-container text-on-safe-container p-3.5 font-body text-base text-center">
                {alertSentCount > 0
                  ? `ส่งแจ้งเตือนฉุกเฉินถึงครอบครัวจำนวน ${alertSentCount} คนเรียบร้อยแล้ว`
                  : 'ยังไม่มีสมาชิกครอบครัวที่เปิดรับแจ้งเตือนฉุกเฉิน — กรุณาโทรหาครอบครัวหรือสายด่วน 1441 ด้านล่าง'}
              </p>
            )}
            {alertError && (
              <p className="rounded-xl bg-danger-container text-on-danger-container p-3 text-sm text-center">
                {alertError}
              </p>
            )}
          </section>
        )}

        {/* 1. Call Family */}
        {primaryLink && (
          <section className="flex flex-col gap-2.5">
            <h3 className="font-headline text-xl font-semibold text-light-primary">
              1. โทรหาครอบครัวทันที
            </h3>
            {primaryLink.familyPhone ? (
              <a
                href={`tel:${primaryLink.familyPhone.replace(/[^0-9+]/g, '')}`}
                className="min-h-[72px] w-full px-5 py-3.5 rounded-2xl bg-light-primary text-light-on-primary flex items-center justify-between gap-3 shadow-sm hover:bg-light-primary-container transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <AvatarImage
                    variant="daughter"
                    alt={primaryLink.familyName}
                    className="w-12 h-12 rounded-full border border-light-inverse-primary"
                  />
                  <div className="min-w-0">
                    <p className="font-title text-lg font-semibold truncate">
                      โทรหา {primaryLink.familyName} ({primaryLink.relation})
                    </p>
                    <p className="font-mono text-sm text-light-inverse-primary tabular-nums">
                      {primaryLink.familyPhone}
                    </p>
                  </div>
                </div>
                <Phone className="w-7 h-7 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href="/family"
                className="min-h-[56px] w-full px-5 py-3 rounded-2xl bg-light-surface border border-light-outline text-light-primary font-label text-base font-semibold inline-flex items-center justify-center"
              >
                ดูรายชื่อครอบครัวที่เชื่อมต่อ ({primaryLink.familyName})
              </Link>
            )}
          </section>
        )}

        {/* 2. Call Cyber Police 1441 */}
        <section className="flex flex-col gap-2.5">
          <h3 className="font-headline text-xl font-semibold text-light-primary">
            2. สายด่วนตำรวจไซเบอร์ (24 ชม.)
          </h3>
          <a
            href="tel:1441"
            className="min-h-[72px] w-full px-5 py-3.5 rounded-2xl bg-light-secondary text-light-on-secondary flex items-center justify-between gap-3 shadow-sm hover:bg-light-tertiary transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <Shield className="w-9 h-9 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-lg font-semibold">
                  โทรสายด่วนศูนย์ AOC 1441
                </p>
                <p className="font-body text-sm text-white/90">
                  ช่วยอายัดบัญชีม้าและให้คำปรึกษา
                </p>
              </div>
            </div>
            <Phone className="w-7 h-7 shrink-0" aria-hidden="true" />
          </a>
        </section>

        {/* 3. Prepare Evidence */}
        <Link
          href="/cyber-police"
          className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-surface border border-light-outline text-light-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-surface-container-low whitespace-nowrap"
        >
          <FolderLock className="w-5 h-5" aria-hidden="true" />
          <span>เปิดแฟ้มหลักฐานเพื่อเตรียมแจ้งความ</span>
        </Link>
      </main>
    </AppShell>
  );
}
