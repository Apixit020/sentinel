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
  X,
  Download,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';
import { speakThai } from '@/lib/speech';

export default function CyberPoliceAssistPage() {
  const { user, evidenceList, settings } = useSentinel();
  const [confirmed, setConfirmed] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  const orderedEvents = [...evidenceList].reverse();

  const speakPoliceSteps = () => {
    speakThai(
      'ขั้นตอนเตรียมแจ้งตำรวจไซเบอร์ 1 ตรวจสอบสรุปเหตุการณ์ 2 ติ๊กยืนยันความถูกต้อง 3 กดสร้างไฟล์ PDF และนำไปยื่นที่เว็บไซต์ตำรวจไซเบอร์ หรือโทรสายด่วน 1441 ค่ะ',
      settings.speechSpeed
    );
  };

  const downloadReportText = () => {
    const lines = [
      'รายงานรวบรวมหลักฐานดิจิทัล SENTINEL',
      `ผู้แจ้ง: ${user.name} (${user.phone})`,
      `จำนวนหลักฐาน: ${evidenceList.length} รายการ (ไฟล์ต้นฉบับไม่ถูกแก้ไข)`,
      '',
      '--- ลำดับเหตุการณ์ ---',
      ...orderedEvents.map(
        (ev, idx) =>
          `${idx + 1}. [${ev.shortCode}] ${ev.dateLabel} ${ev.timeLabel} — ${ev.title}\n   ข้อความ/แหล่งที่มา: ${ev.originalText}\n   ระดับความเสี่ยง: ${ev.level}`
      ),
      '',
      'หมายเหตุ: รายงานนี้จัดเตรียมเพื่อนำไปยื่นที่ https://www.thaipoliceonline.go.th/ หรือโทรสายด่วน 1441',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SENTINEL-REPORT-2569-1207.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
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
        {/* Honest Status Alert */}
        <div
          role="alert"
          className="rounded-2xl bg-caution-container text-on-caution-container p-4 flex items-start gap-3 border border-caution/30"
        >
          <Info className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-base leading-relaxed">
            <strong>หมายเหตุสำคัญ:</strong> หน้านี้ช่วยจัดเตรียมแฟ้มหลักฐานให้คุณเท่านั้น{' '}
            <strong>ระบบยังไม่ได้ส่งข้อมูลไปยังตำรวจโดยอัตโนมัติ</strong>
          </p>
        </div>

        {/* Hotline 1441 Card */}
        <section className="bg-light-primary text-light-on-primary rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm">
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

        {/* Chronological Incident Summary (clean editorial numbering, no left accent stripe) */}
        <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-light-primary">
            สรุปเหตุการณ์ตามลำดับเวลา
          </h2>
          <ol className="flex flex-col divide-y divide-light-outline-variant/60">
            {orderedEvents.map((ev, index) => (
              <li key={ev.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-mono text-sm font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-xs text-light-secondary tabular-nums">
                    {ev.dateLabel} · {ev.timeLabel}
                  </p>
                  <p className="font-title text-base font-semibold text-light-on-surface mt-0.5">
                    {ev.title} ({ev.shortCode})
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* User Verification Checkbox */}
        <label className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex items-center gap-3.5 cursor-pointer">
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

        {/* Export PDF & Open ThaiPoliceOnline */}
        <section className="flex flex-col gap-3">
          <button
            type="button"
            disabled={!confirmed}
            onClick={() => setPdfModalOpen(true)}
            className={`min-h-14 w-full px-6 py-3.5 rounded-2xl font-label text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
              confirmed
                ? 'bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container cursor-pointer'
                : 'bg-light-surface-container-highest text-light-outline cursor-not-allowed'
            }`}
          >
            <FileText className="w-5 h-5" aria-hidden="true" />
            <span>ส่งออกแฟ้มหลักฐานเป็น PDF</span>
          </button>

          <a
            href="https://www.thaipoliceonline.go.th/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-tertiary transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-5 h-5" aria-hidden="true" />
            <span>เปิดเว็บแจ้งความตำรวจไซเบอร์</span>
          </a>
          <p className="text-center font-mono text-xs text-light-on-surface-variant">
            https://www.thaipoliceonline.go.th/
          </p>
        </section>
      </main>

      {/* PDF Report Preview Modal */}
      {pdfModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[390px] bg-light-surface rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 id="pdf-modal-title" className="font-headline text-xl font-bold text-light-primary">
                ตัวอย่างรายงาน PDF
              </h3>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low p-4 border border-light-outline-variant font-body text-base flex flex-col gap-1.5">
              <p className="font-title font-semibold text-light-primary">
                รายงานรวบรวมหลักฐานดิจิทัล SENTINEL
              </p>
              <p>ผู้แจ้ง: {user.name}</p>
              <p>
                จำนวนหลักฐาน: <span className="tabular-nums">{evidenceList.length}</span> รายการ
                (แยกไฟล์ต้นฉบับแล้ว)
              </p>
              <p className="font-mono text-xs text-light-outline">
                SENTINEL-REPORT-2569-1207.pdf
              </p>
            </div>

            <p className="font-body text-sm text-safe">
              สร้างไฟล์รายงานตัวอย่างเรียบร้อย สามารถนำไปแนบแจ้งความที่ thaipoliceonline.go.th ได้
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={downloadReportText}
                className="min-h-[48px] rounded-2xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>ดาวน์โหลดสรุป</span>
              </button>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-sm font-semibold cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
