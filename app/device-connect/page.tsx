'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BluetoothSearching,
  Bluetooth,
  Lightbulb,
  BellRing,
  PauseCircle,
  CheckCircle2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ClipDeviceImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { DEFAULT_USER_SETTINGS } from '@/lib/sentinel-types';
import { playAlertBeep, speakThai, stopThaiSpeech } from '@/lib/speech';

type ClipSimState = 'safe' | 'danger' | 'paused';

export default function DeviceConnectPage() {
  const { user } = useSentinel();
  const settings = user?.settings || DEFAULT_USER_SETTINGS;
  const [simState, setSimState] = useState<ClipSimState>('safe');
  const [simLog, setSimLog] = useState(
    'รอการทดสอบ: แตะปุ่มด้านบนเพื่อดูการตอบสนองของ SENTINEL CLIP'
  );

  const triggerDanger = () => {
    setSimState('danger');
    setSimLog(
      'ส่งสัญญาณเตือนความเสี่ยงสูงไปยัง SENTINEL CLIP (จำลอง) พร้อมไฟแดงกะพริบ มอเตอร์สั่น และอ่านคำเตือนภาษาไทย'
    );
    playAlertBeep();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([220, 100, 220]);
      } catch {
        // Ignore vibrate failure on desktop
      }
    }
    speakThai(
      'เตือนภัยความเสี่ยงสูง กรุณากดปุ่มพอส และหยุดตรวจสอบก่อนโอนเงินนะคะ',
      settings.speechSpeed
    );
  };

  const triggerPause = () => {
    stopThaiSpeech();
    setSimState('paused');
    setSimLog(
      'ผู้ใช้กดปุ่ม PAUSE บน SENTINEL CLIP — ระบบแนะนำให้ชะลอการโอนเงินและถามครอบครัว'
    );
  };

  const resetSafe = () => {
    stopThaiSpeech();
    setSimState('safe');
    setSimLog('รีเซ็ตสถานะอุปกรณ์จำลองเป็นปกติแล้ว');
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/home"
            aria-label="กลับหน้าหลัก"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center shrink-0 hover:opacity-90"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-light-on-primary truncate">
            SENTINEL CLIP (BLE)
          </h1>
        </div>
        <span className="px-3 py-1 rounded-xl bg-caution-container text-on-caution-container font-label text-xs font-semibold whitespace-nowrap shrink-0">
          โหมดจำลอง
        </span>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Honest Hardware Simulation Notice */}
        <div
          role="alert"
          className="rounded-2xl bg-caution-container text-on-caution-container p-4 flex items-start gap-3 border border-caution/30"
        >
          <BluetoothSearching className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-base leading-relaxed">
            <strong>โหมดจำลองอุปกรณ์:</strong> ยังไม่ได้เชื่อมต่อฮาร์ดแวร์จริง
            สามารถกดทดสอบไฟ LED การสั่น เสียง Buzzer และปุ่ม PAUSE ได้ในหน้านี้
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Device Visual Card */}
          <section className="lg:col-span-6 bg-light-surface rounded-3xl p-5 border border-light-outline-variant shadow-sm flex flex-col items-center text-center justify-between gap-4">
            <ClipDeviceImage
              alt="อุปกรณ์เสริม SENTINEL CLIP"
              className="w-full h-48 lg:h-56 rounded-2xl"
            />

            <div className="flex items-center gap-2">
              <Bluetooth className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <h2 className="font-headline text-lg font-bold text-light-primary">
                สถานะจำลอง: พร้อมทดสอบการแจ้งเตือน
              </h2>
            </div>

            {/* Simulated LED Bar */}
            <div
              className={`w-full rounded-2xl p-4 flex items-center justify-center gap-2.5 transition-colors ${
                simState === 'danger'
                  ? 'bg-danger text-on-danger'
                  : simState === 'paused'
                    ? 'bg-caution-container text-on-caution-container'
                    : 'bg-safe-container text-on-safe-container'
              }`}
            >
              <Lightbulb className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="font-label text-base font-semibold">
                {simState === 'danger'
                  ? 'ไฟ LED: สีแดงกะพริบ · มอเตอร์สั่น · เสียง Buzzer'
                  : simState === 'paused'
                    ? 'โหมด PAUSE: หยุดชั่วคราวเพื่อตรวจสอบ'
                    : 'ไฟ LED: สีเขียว (ปกติ)'}
              </span>
            </div>
          </section>

          {/* Hardware Feature Simulation Controls */}
          <section className="lg:col-span-6 bg-light-surface rounded-3xl p-5 border border-light-outline-variant shadow-sm flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-xl font-semibold text-light-primary">
                จำลองการทำงานของอุปกรณ์
              </h3>

              <button
                type="button"
                onClick={triggerDanger}
                className="min-h-14 w-full px-4 py-3 rounded-2xl bg-danger text-on-danger font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 cursor-pointer"
              >
                <BellRing className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>จำลองเตือนความเสี่ยงสูง (ไฟแดง + สั่น + เสียง)</span>
              </button>

              <button
                type="button"
                onClick={triggerPause}
                className="min-h-14 w-full px-4 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container cursor-pointer"
              >
                <PauseCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>จำลองกดปุ่ม PAUSE บนตัวเครื่อง</span>
              </button>

              <button
                type="button"
                onClick={resetSafe}
                className="min-h-[48px] w-full px-4 py-2.5 rounded-2xl bg-light-surface-container text-light-on-surface font-label text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-surface-container-high cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>รีเซ็ตไฟ LED เป็นสีเขียว (ปกติ)</span>
              </button>
            </div>

            {/* Feedback Log */}
            <div className="rounded-2xl bg-light-surface-container-low p-4 font-body text-base text-light-on-surface leading-relaxed">
              {simLog}
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
