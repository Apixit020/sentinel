'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bluetooth,
  Settings,
  ShieldCheck,
  ScanText,
  ChevronRight,
  Volume2,
  Mic,
  Lock,
  FolderLock,
  Shield,
  Users,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { speakThai, stopThaiSpeech } from '@/lib/speech';

const VOICE_COMMANDS = [
  { label: 'ตรวจสอบข้อความ', href: '/scan' },
  { label: 'เรียกครอบครัว', href: '/family' },
  { label: 'เก็บหลักฐาน', href: '/evidence' },
  { label: 'เตรียมแจ้งตำรวจไซเบอร์', href: '/cyber-police' },
];

export default function HomeDashboardPage() {
  const router = useRouter();
  const { user, evidenceList, familyMembers, settings, setPresetAnalysis } = useSentinel();

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceStage, setVoiceStage] = useState<'listening' | 'processing' | 'ready'>('listening');
  const [heardCommand, setHeardCommand] = useState('');
  const [targetHref, setTargetHref] = useState('/scan');

  const latestItem = evidenceList[0];

  const openVoiceModal = () => {
    setVoiceOpen(true);
    setVoiceStage('listening');
    setHeardCommand('');
    stopThaiSpeech();
  };

  const closeVoiceModal = () => {
    setVoiceOpen(false);
    stopThaiSpeech();
  };

  const simulateVoice = (cmd: string, href: string) => {
    setVoiceStage('processing');
    setTimeout(() => {
      setHeardCommand(cmd);
      setTargetHref(href);
      setVoiceStage('ready');
      speakThai(
        `ระบบได้ยินคำสั่ง ${cmd} กดยืนยันเพื่อดำเนินการได้เลยค่ะ`,
        settings.speechSpeed
      );
    }, 350);
  };

  const handleOpenRecentAnalysis = () => {
    if (latestItem) {
      setPresetAnalysis(latestItem.level, latestItem.originalText, latestItem.scanType);
    }
    router.push('/risk-analysis');
  };

  return (
    <AppShell>
      {/* Mobile / Top App Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 pt-5 pb-6 rounded-b-3xl lg:rounded-2xl shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AvatarImage
              variant="elderly"
              alt={user.name}
              className="w-11 h-11 rounded-full border-2 border-light-inverse-primary"
            />
            <div className="min-w-0">
              <p className="font-body text-sm text-light-on-primary-container">
                สวัสดีครับ/ค่ะ
              </p>
              <h1 className="font-headline text-lg font-semibold text-light-on-primary truncate">
                {user.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/device-connect"
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-light-primary-container text-light-inverse-primary font-label text-sm font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Bluetooth className="w-4 h-4" aria-hidden="true" />
              <span>CLIP</span>
            </Link>
            <Link
              href="/settings"
              aria-label="ตั้งค่า"
              className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              <Settings className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Status Summary Banner */}
        <div className="rounded-2xl bg-light-primary-container p-3.5 flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-light-inverse-primary shrink-0" aria-hidden="true" />
          <div>
            <p className="font-title text-base font-semibold text-light-on-primary">
              พร้อมช่วยตรวจสอบภัยออนไลน์
            </p>
            <p className="font-body text-sm text-light-on-primary-container">
              ส่งเฉพาะข้อความหรือภาพที่คุณสงสัย
            </p>
          </div>
        </div>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Top Interactive Split on Desktop: Primary Scan CTA + Voice Assistant */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
            {/* Primary Big Check Button */}
            <Link
              href="/scan"
              className="rounded-3xl bg-light-secondary text-light-on-secondary p-6 shadow-md flex items-center gap-4 hover:bg-light-tertiary transition-colors"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <ScanText className="w-9 h-9" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-headline text-xl font-semibold text-light-on-secondary">
                  ตรวจสอบข้อความ / ลิงก์
                </h2>
                <p className="font-body text-base text-white/90 mt-0.5">
                  วางข้อความ รูปภาพ หรือ QR Code เพื่อเช็กความเสี่ยง
                </p>
              </div>
              <ChevronRight className="w-7 h-7 shrink-0" aria-hidden="true" />
            </Link>

            {/* Quick Action Grid */}
            <section className="flex flex-col gap-2.5">
              <h2 className="font-headline text-xl font-semibold text-light-primary">
                เมนูช่วยเหลือด่วน
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/evidence"
                  className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-2.5 hover:bg-light-surface-container-low transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                    <FolderLock className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-title text-lg font-semibold text-light-on-surface">
                      แฟ้มหลักฐาน
                    </h3>
                    <p className="font-body text-base text-light-on-surface-variant tabular-nums">
                      {evidenceList.length} รายการที่บันทึก
                    </p>
                  </div>
                </Link>

                <Link
                  href="/cyber-police"
                  className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-2.5 hover:bg-light-surface-container-low transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                    <Shield className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-title text-lg font-semibold text-light-on-surface">
                      เตรียมแจ้งตำรวจ
                    </h3>
                    <p className="font-body text-base text-light-on-surface-variant tabular-nums">
                      สายด่วน 1441
                    </p>
                  </div>
                </Link>

                <Link
                  href="/family"
                  className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-2.5 hover:bg-light-surface-container-low transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-light-tertiary-container text-light-on-tertiary-container flex items-center justify-center">
                    <Users className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-title text-lg font-semibold text-light-on-surface">
                      เรียกครอบครัว
                    </h3>
                    <p className="font-body text-base text-light-on-surface-variant tabular-nums">
                      ผู้ไว้ใจ {familyMembers.length} คน
                    </p>
                  </div>
                </Link>

                <Link
                  href="/emergency"
                  className="bg-danger-container text-on-danger-container rounded-2xl p-4 border border-danger/20 shadow-sm flex flex-col gap-2.5 hover:opacity-95 transition-opacity"
                >
                  <div className="w-12 h-12 rounded-xl bg-danger text-on-danger flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-title text-lg font-semibold text-on-danger-container">
                      ช่วยเหลือฉุกเฉิน
                    </h3>
                    <p className="font-body text-base text-on-danger-container">
                      กดหยุดและขอความช่วยเหลือ
                    </p>
                  </div>
                </Link>
              </div>
            </section>
          </div>

          {/* SENTINEL Voice Assistant Big Microphone Card */}
          <section className="lg:col-span-5 bg-light-surface rounded-3xl p-5 border-2 border-light-secondary shadow-sm flex flex-col items-center justify-center text-center gap-4">
            <div className="flex items-center gap-1.5 text-light-secondary">
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-base font-semibold">
                ผู้ช่วยเสียง SENTINEL (ภาษาไทย)
              </span>
            </div>

            <button
              type="button"
              onClick={openVoiceModal}
              aria-label="กดเพื่อพูดสั่งงานด้วยเสียง"
              className="w-24 h-24 rounded-full bg-light-primary text-light-on-primary shadow-md flex items-center justify-center hover:bg-light-primary-container transition-transform active:scale-95 cursor-pointer"
            >
              <Mic className="w-11 h-11" aria-hidden="true" />
            </button>

            <div>
              <h3 className="font-title text-xl font-semibold text-light-primary">
                กดปุ่มไมโครโฟนเพื่อพูดสั่งงาน
              </h3>
              <p className="font-body text-base text-light-on-surface-variant mt-1">
                เช่น “ตรวจสอบข้อความ”, “เรียกครอบครัว”, “เก็บหลักฐาน” หรือ “เตรียมแจ้งตำรวจไซเบอร์”
              </p>
            </div>

            <div className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-light-surface-container-low text-light-on-surface-variant">
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-xs font-medium">
                {settings.micOnlyOnPress
                  ? 'ไมโครโฟนปิดอยู่ — เปิดเฉพาะตอนคุณกดปุ่ม'
                  : 'เปิดโหมดพร้อมฟังเมื่อกดใช้งาน'}
              </span>
            </div>
          </section>
        </div>

        {/* Recent Check Preview */}
        {latestItem && (
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold text-light-primary">
                การตรวจสอบล่าสุด
              </h2>
              <Link
                href="/evidence"
                className="font-label text-sm font-semibold text-light-secondary hover:underline whitespace-nowrap"
              >
                ดูทั้งหมด
              </Link>
            </div>

            <button
              type="button"
              onClick={handleOpenRecentAnalysis}
              className="w-full text-left bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-2 hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-label text-xs font-semibold whitespace-nowrap ${
                    latestItem.level === 'danger'
                      ? 'bg-danger-container text-on-danger-container'
                      : latestItem.level === 'caution'
                        ? 'bg-caution-container text-on-caution-container'
                        : 'bg-safe-container text-on-safe-container'
                  }`}
                >
                  {latestItem.level === 'danger' ? (
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  ) : latestItem.level === 'caution' ? (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {latestItem.level === 'danger'
                      ? 'พบสัญญาณเสี่ยงสูง'
                      : latestItem.level === 'caution'
                        ? 'ควรตรวจสอบเพิ่มเติม'
                        : 'ยังไม่พบสัญญาณเสี่ยงชัดเจน'}
                  </span>
                </span>
                <span className="font-mono text-xs text-light-outline tabular-nums">
                  {latestItem.timeLabel}
                </span>
              </div>

              <p className="font-title text-lg font-semibold text-light-on-surface">
                {latestItem.title}
              </p>
              <p className="font-body text-base text-light-on-surface-variant">
                แตะเพื่อดูเหตุผลและคำแนะนำจาก AI
              </p>
            </button>
          </section>
        )}
      </main>

      {/* Voice Assistant Modal */}
      {voiceOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-xs flex items-end lg:items-center justify-center p-0 lg:p-4"
        >
          <div className="w-full max-w-[430px] bg-light-surface rounded-t-3xl lg:rounded-3xl p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-6 h-6 text-light-secondary" aria-hidden="true" />
                <h2 id="voice-modal-title" className="font-headline text-xl font-bold text-light-primary">
                  ผู้ช่วยเสียง SENTINEL
                </h2>
              </div>
              <button
                type="button"
                onClick={closeVoiceModal}
                aria-label="ปิดหน้าต่างเสียง"
                className="w-11 h-11 rounded-full bg-light-surface-container text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl bg-light-secondary-container text-light-on-secondary-container p-5 flex flex-col items-center text-center gap-2">
              {voiceStage === 'ready' ? (
                <Volume2 className="w-10 h-10 text-light-secondary" aria-hidden="true" />
              ) : (
                <Mic className="w-10 h-10 text-light-secondary" aria-hidden="true" />
              )}
              <p className="font-title text-lg font-semibold">
                {voiceStage === 'listening'
                  ? 'กำลังฟังคำสั่งเสียง...'
                  : voiceStage === 'processing'
                    ? 'กำลังประมวลผลเสียง...'
                    : 'กำลังพูดยืนยันคำสั่ง'}
              </p>
              <p className="font-body text-base">
                {voiceStage === 'ready'
                  ? `ระบบได้ยินว่า "${heardCommand}" กรุณากดยืนยันเพื่อเปิดหน้าจอนะครับ/คะ`
                  : 'พูดคำสั่งภาษาไทยช้า ๆ ชัด ๆ หรือแตะคำสั่งตัวอย่างด้านล่าง'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-medium text-light-on-surface-variant">
                ลองพูดหรือแตะคำสั่งเสียง:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {VOICE_COMMANDS.map((cmd) => (
                  <button
                    key={cmd.href}
                    type="button"
                    onClick={() => simulateVoice(cmd.label, cmd.href)}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-label text-sm font-medium text-light-primary text-left hover:bg-light-surface-container transition-colors cursor-pointer"
                  >
                    “{cmd.label}”
                  </button>
                ))}
              </div>
            </div>

            {voiceStage === 'ready' && (
              <div className="rounded-2xl bg-light-surface-container p-4 flex flex-col gap-3">
                <p className="font-body text-base text-light-on-surface">
                  ระบบได้ยินคำสั่ง:{' '}
                  <strong className="font-title text-light-primary">“{heardCommand}”</strong>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={openVoiceModal}
                    className="min-h-[48px] rounded-xl bg-light-surface border border-light-outline text-light-on-surface font-label text-base font-semibold cursor-pointer"
                  >
                    พูดใหม่
                  </button>
                  <Link
                    href={targetHref}
                    onClick={() => stopThaiSpeech()}
                    className="min-h-[48px] rounded-xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center"
                  >
                    ยืนยันดำเนินการ
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
