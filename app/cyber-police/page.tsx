'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Volume2,
  Info,
  Phone,
  FileText,
  ExternalLink,
  Download,
  Printer,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';
import { formatThaiDateTime } from '@/lib/date-th';
import { DEFAULT_USER_SETTINGS } from '@/lib/sentinel-types';
import { speakThai } from '@/lib/speech';

export default function CyberPoliceAssistPage() {
  const { user, evidenceList } = useSentinel();
  const settings = user?.settings || DEFAULT_USER_SETTINGS;
  const [confirmed, setConfirmed] = useState(false);

  const orderedEvents = [...evidenceList].reverse();
  const { dateLabel, timeLabel, codeSuffix } = formatThaiDateTime();

  const speakPoliceSteps = () => {
    speakThai(
      'ขั้นตอนเตรียมแจ้งตำรวจไซเบอร์ 1 ตรวจสอบสรุปเหตุการณ์ 2 ติ๊กยืนยันความถูกต้อง 3 กดพิมพ์หรือบันทึกเป็น PDF หรือดาวน์โหลดไฟล์สรุป เพื่อนำไปยื่นที่เว็บไซต์ตำรวจไซเบอร์ หรือโทรสายด่วน 1441 ค่ะ',
      settings.speechSpeed
    );
  };

  const downloadReportText = () => {
    const lines = [
      'รายงานรวบรวมหลักฐานดิจิทัล SENTINEL',
      `จัดทำเมื่อ: ${dateLabel} เวลา ${timeLabel}`,
      `ผู้แจ้ง: ${user?.name || 'ผู้ใช้งาน SENTINEL'} (${user?.phone || 'ไม่ระบุเบอร์'})`,
      `จำนวนหลักฐาน: ${evidenceList.length} รายการ (ข้อความต้นฉบับไม่ถูกแก้ไข)`,
      '',
      '--- ลำดับเหตุการณ์ ---',
      ...orderedEvents.map(
        (ev, idx) =>
          `${idx + 1}. [${ev.shortCode}] ${ev.dateLabel} ${ev.timeLabel} — ${ev.title}\n   ข้อความ/แหล่งที่มา: ${ev.originalText}\n   ผู้ส่ง/ลิงก์: ${ev.senderOrSource}${ev.detectedLink ? ` | ${ev.detectedLink}` : ''}\n   ระดับความเสี่ยง: ${ev.level}\n   เหตุผลที่ตรวจพบ: ${ev.reasons.join('; ')}`
      ),
      '',
      'หมายเหตุ: รายงานนี้จัดเตรียมเพื่อนำไปยื่นที่ https://www.thaipoliceonline.go.th/ หรือโทรสายด่วน 1441',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SENTINEL-REPORT-${codeSuffix}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Header (hidden on print) */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/evidence"
            aria-label="ย้อนกลับ"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            เตรียมแจ้งตำรวจไซเบอร์
          </h1>
        </div>
        <button
          type="button"
          onClick={speakPoliceSteps}
          aria-label="ฟังขั้นตอนด้วยเสียง"
          className="w-11 h-11 rounded-full bg-light-secondary text-light-on-secondary inline-flex items-center justify-center cursor-pointer"
        >
          <Volume2 className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Print-only formal header */}
        <div className="hidden print:block border-b pb-4 mb-2">
          <h1 className="text-2xl font-bold text-black">
            รายงานรวบรวมหลักฐานดิจิทัล SENTINEL
          </h1>
          <p className="text-sm text-gray-700 mt-1">
            ผู้แจ้ง: {user?.name || '-'} ({user?.phone || '-'}) · จัดทำเมื่อ: {dateLabel} {timeLabel}
          </p>
          <p className="text-sm text-gray-700">
            จำนวนหลักฐานทั้งหมด: {orderedEvents.length} รายการ (สำหรับประกอบการแจ้งความที่ thaipoliceonline.go.th / สายด่วน 1441)
          </p>
        </div>

        {/* Honest Status Alert */}
        <div
          role="alert"
          className="rounded-2xl bg-caution-container text-on-caution-container p-4 flex items-start gap-3 border border-caution/30 print:hidden"
        >
          <Info className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-base leading-relaxed">
            <strong>หมายเหตุสำคัญ:</strong> หน้านี้ช่วยจัดเตรียมแฟ้มหลักฐานให้คุณเท่านั้น{' '}
            <strong>ระบบยังไม่ได้ส่งข้อมูลไปยังตำรวจโดยอัตโนมัติ</strong>
          </p>
        </div>

        {/* Hotline 1441 Card */}
        <section className="bg-light-primary text-light-on-primary rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm print:hidden">
          <div>
            <p className="font-label text-sm font-medium text-light-inverse-primary">
              สายด่วนศูนย์ AOC ตำรวจไซเบอร์
            </p>
            <p className="font-display text-3xl font-bold tabular-nums mt-0.5">1441</p>
            <p className="font-body text-sm text-light-on-primary-container mt-0.5">
              ปรึกษาและระงับบัญชีม้าตลอด 24 ชั่วโมง
            </p>
          </div>
          <a
            href="tel:1441"
            className="min-h-[52px] px-5 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-base font-semibold inline-flex items-center gap-2 shrink-0 hover:bg-light-tertiary transition-colors whitespace-nowrap"
          >
            <Phone className="w-5 h-5" aria-hidden="true" />
            <span>โทร 1441</span>
          </a>
        </section>

        {/* Chronological Incident Summary */}
        <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-4 print:border-0 print:shadow-none print:p-0">
          <h2 className="font-headline text-xl font-semibold text-light-primary">
            สรุปเหตุการณ์ตามลำดับเวลา ({orderedEvents.length} รายการ)
          </h2>

          {orderedEvents.length === 0 ? (
            <p className="font-body text-base text-light-on-surface-variant">
              ยังไม่มีรายการหลักฐานในแฟ้ม กรุณาสแกนและบันทึกหลักฐานก่อนจัดทำรายงาน
            </p>
          ) : (
            <ol className="flex flex-col divide-y divide-light-outline-variant/60">
              {orderedEvents.map((ev, index) => (
                <li key={ev.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-mono text-sm font-semibold flex items-center justify-center shrink-0 tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <p className="font-mono text-xs text-light-secondary tabular-nums">
                      {ev.dateLabel} · {ev.timeLabel} · {ev.shortCode}
                    </p>
                    <p className="font-title text-base font-semibold text-light-on-surface">
                      {ev.title}
                    </p>
                    <p className="font-body text-sm text-light-on-surface-variant break-words">
                      ข้อความ: &ldquo;{ev.originalText}&rdquo;
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant">
                      ผู้ส่ง: {ev.senderOrSource}
                      {ev.detectedLink ? ` · ลิงก์: ${ev.detectedLink}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* User Verification Checkbox */}
        <label className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex items-center gap-3.5 cursor-pointer print:hidden">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="w-6 h-6 rounded border-light-outline text-light-primary focus:ring-light-secondary shrink-0"
          />
          <span className="font-body text-lg text-light-on-surface leading-relaxed">
            ข้าพเจ้าได้ตรวจสอบรายละเอียดและยืนยันว่าหลักฐานทั้ง{' '}
            <span className="tabular-nums font-semibold">{evidenceList.length}</span>{' '}
            รายการถูกต้องตรงตามเหตุการณ์จริง
          </span>
        </label>

        {/* Export Print/PDF & Text & ThaiPoliceOnline */}
        <section className="flex flex-col gap-3 print:hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!confirmed || orderedEvents.length === 0}
              onClick={handlePrintPdf}
              className={`min-h-14 px-5 py-3.5 rounded-2xl font-label text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                confirmed && orderedEvents.length > 0
                  ? 'bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container cursor-pointer'
                  : 'bg-light-surface-container-highest text-light-outline cursor-not-allowed'
              }`}
            >
              <Printer className="w-5 h-5" aria-hidden="true" />
              <span>พิมพ์ / บันทึกเป็น PDF</span>
            </button>

            <button
              type="button"
              disabled={!confirmed || orderedEvents.length === 0}
              onClick={downloadReportText}
              className={`min-h-14 px-5 py-3.5 rounded-2xl font-label text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                confirmed && orderedEvents.length > 0
                  ? 'bg-light-secondary-container text-light-on-secondary-container hover:opacity-90 cursor-pointer'
                  : 'bg-light-surface-container-highest text-light-outline cursor-not-allowed'
              }`}
            >
              <Download className="w-5 h-5" aria-hidden="true" />
              <span>ดาวน์โหลดไฟล์สรุป (.txt)</span>
            </button>
          </div>

          <a
            href="https://www.thaipoliceonline.go.th/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-tertiary transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-5 h-5" aria-hidden="true" />
            <span>เปิดเว็บแจ้งความตำรวจไซเบอร์</span>
          </a>
          <p className="text-center font-mono text-xs text-light-on-surface-variant flex items-center justify-center gap-1.5">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>https://www.thaipoliceonline.go.th/</span>
          </p>
        </section>
      </main>
    </AppShell>
  );
}
