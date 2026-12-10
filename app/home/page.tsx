'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Settings,
  ScanText,
  ChevronRight,
  Volume2,
  Mic,
  FolderLock,
  Shield,
  Users,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  X,
  BellRing,
  Phone,
  Check,
  KeyRound,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { speakThai, stopThaiSpeech } from '@/lib/speech';
import { DEFAULT_USER_SETTINGS } from '@/lib/sentinel-types';

const VOICE_COMMANDS = [
  { label: 'ตรวจสอบข้อความ', keywords: ['ตรวจ', 'สแกน', 'ข้อความ', 'ลิงก์', 'เช็ก'], href: '/scan' },
  { label: 'เรียกครอบครัว', keywords: ['ครอบครัว', 'ลูก', 'โทรหา'], href: '/family' },
  { label: 'เก็บหลักฐาน', keywords: ['หลักฐาน', 'แฟ้ม', 'ประวัติ'], href: '/evidence' },
  { label: 'เตรียมแจ้งตำรวจไซเบอร์', keywords: ['ตำรวจ', 'แจ้งความ', '1441'], href: '/cyber-police' },
  { label: 'ขอความช่วยเหลือฉุกเฉิน', keywords: ['ฉุกเฉิน', 'ช่วยด้วย', 'ด่วน'], href: '/emergency' },
];

interface SpeechRecognitionResultEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function matchVoiceCommand(transcript: string): { label: string; href: string } {
  const clean = transcript.trim().toLowerCase();
  for (const cmd of VOICE_COMMANDS) {
    if (cmd.keywords.some((kw) => clean.includes(kw))) {
      return { label: cmd.label, href: cmd.href };
    }
  }
  return { label: 'ตรวจสอบข้อความ', href: '/scan' };
}

export default function HomeDashboardPage() {
  const router = useRouter();
  const {
    user,
    evidenceList,
    familyLinks,
    familyAlerts,
    unreadAlertCount,
    markAlertRead,
    setCurrentAnalysis,
  } = useSentinel();

  const settings = user?.settings || DEFAULT_USER_SETTINGS;
  const isFamily = user?.role === 'family';

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceStage, setVoiceStage] = useState<'listening' | 'ready' | 'error'>('listening');
  const [heardTranscript, setHeardTranscript] = useState('');
  const [matchedLabel, setMatchedLabel] = useState('');
  const [targetHref, setTargetHref] = useState('/scan');
  const [voiceErrorMsg, setVoiceErrorMsg] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const latestItem = evidenceList[0];

  const stopRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopRecognition();
      stopThaiSpeech();
    };
  }, []);

  const startVoiceListening = () => {
    setVoiceOpen(true);
    setHeardTranscript('');
    setMatchedLabel('');
    setVoiceErrorMsg('');
    stopThaiSpeech();
    stopRecognition();

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceStage('error');
      setVoiceErrorMsg(
        'เบราว์เซอร์นี้ยังไม่รองรับการรับเสียงอัตโนมัติ สามารถแตะเลือกคำสั่งด้านล่างแทนได้ทันที'
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'th-TH';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;
      setVoiceStage('listening');

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        const matched = matchVoiceCommand(transcript);
        setHeardTranscript(transcript);
        setMatchedLabel(matched.label);
        setTargetHref(matched.href);
        setVoiceStage('ready');
        speakThai(
          `ระบบได้ยินว่า ${transcript} ต้องการเปิดหน้า${matched.label} กดยืนยันเพื่อดำเนินการได้เลยค่ะ`,
          settings.speechSpeed
        );
      };

      rec.onerror = (ev) => {
        setVoiceStage('error');
        setVoiceErrorMsg(
          ev.error === 'not-allowed'
            ? 'กรุณาอนุญาตการใช้ไมโครโฟน หรือแตะเลือกคำสั่งด้านล่างแทน'
            : 'ไม่ได้ยินเสียงพูดชัดเจน กรุณากดลองพูดใหม่ หรือแตะคำสั่งด้านล่าง'
        );
      };

      rec.start();
    } catch {
      setVoiceStage('error');
      setVoiceErrorMsg('ไม่สามารถเปิดไมโครโฟนได้ในขณะนี้ กรุณาแตะคำสั่งด้านล่าง');
    }
  };

  const closeVoiceModal = () => {
    stopRecognition();
    stopThaiSpeech();
    setVoiceOpen(false);
  };

  const selectFallbackCommand = (label: string, href: string) => {
    stopRecognition();
    setHeardTranscript(label);
    setMatchedLabel(label);
    setTargetHref(href);
    setVoiceStage('ready');
    speakThai(
      `เลือกคำสั่ง ${label} กดยืนยันเพื่อดำเนินการได้เลยค่ะ`,
      settings.speechSpeed
    );
  };

  const handleOpenRecentAnalysis = () => {
    if (!latestItem) return;
    setCurrentAnalysis({
      level: latestItem.level,
      title: latestItem.title,
      headline: latestItem.headline,
      note: latestItem.note,
      reasons: latestItem.reasons,
      senderOrSource: latestItem.senderOrSource,
      detectedLink: latestItem.detectedLink,
      analyzedText: latestItem.originalText,
      scanType: latestItem.scanType,
      analyzedAtDate: latestItem.dateLabel,
      analyzedAtTime: latestItem.timeLabel,
    });
    router.push('/risk-analysis');
  };

  if (!user) return null;

  // Family Role Real-Time Dashboard
  if (isFamily) {
    return (
      <AppShell>
        <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 pt-5 pb-6 rounded-b-3xl lg:rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AvatarImage
                variant="daughter"
                alt={user.name}
                className="w-11 h-11 rounded-full border-2 border-light-inverse-primary"
              />
              <div className="min-w-0">
                <p className="font-body text-sm text-light-on-primary-container">
                  มุมมองผู้ดูแลครอบครัว
                </p>
                <h1 className="font-headline text-lg font-semibold text-light-on-primary truncate">
                  {user.name}
                </h1>
              </div>
            </div>

            <Link
              href="/settings"
              aria-label="ตั้งค่า"
              className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              <Settings className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-2xl bg-light-primary-container p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BellRing className="w-7 h-7 text-light-inverse-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-base font-semibold text-light-on-primary">
                  ติดตามการแจ้งเตือนแบบเรียลไทม์
                </p>
                <p className="font-body text-sm text-light-on-primary-container">
                  เชื่อมผู้สูงอายุแล้ว {familyLinks.length} ท่าน · แจ้งเตือนใหม่ {unreadAlertCount} รายการ
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
          {/* Prompt to link elderly if none linked */}
          {familyLinks.length === 0 ? (
            <section className="bg-light-surface rounded-3xl p-6 border border-light-outline-variant shadow-sm flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                <KeyRound className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-xl font-bold text-light-primary">
                  ยังไม่ได้เชื่อมต่อกับผู้สูงอายุ
                </h2>
                <p className="font-body text-base text-light-on-surface-variant max-w-md">
                  ขอรหัสเชิญ 6 หลักจากหน้า &ldquo;เชื่อมต่อครอบครัว&rdquo; บนเครื่องของผู้สูงอายุ เพื่อรับการแจ้งเตือนและดูหลักฐานที่ได้รับอนุญาต
                </p>
              </div>
              <Link
                href="/family"
                className="min-h-[52px] px-6 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center gap-2 hover:bg-light-primary-container"
              >
                <Users className="w-5 h-5" aria-hidden="true" />
                <span>กรอกรหัสเชิญ 6 หลักเพื่อเชื่อมต่อ</span>
              </Link>
            </section>
          ) : (
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-xl font-semibold text-light-primary">
                  ผู้สูงอายุที่ดูแล ({familyLinks.length} ท่าน)
                </h2>
                <Link
                  href="/family"
                  className="font-label text-sm font-semibold text-light-secondary hover:underline"
                >
                  เพิ่ม/จัดการ
                </Link>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {familyLinks.map((link) => (
                  <div
                    key={link.linkId}
                    className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarImage
                        variant="elderly"
                        alt={link.elderlyName}
                        className="w-12 h-12 rounded-full border border-light-outline-variant"
                      />
                      <div className="min-w-0">
                        <p className="font-title text-lg font-semibold text-light-primary truncate">
                          {link.elderlyName}
                        </p>
                        <p className="font-body text-sm text-light-on-surface-variant">
                          สถานะ: {link.relation} · {link.elderlyPhone || 'ไม่ระบุเบอร์'}
                        </p>
                      </div>
                    </div>
                    {link.elderlyPhone && (
                      <a
                        href={`tel:${link.elderlyPhone.replace(/[^0-9+]/g, '')}`}
                        className="min-h-[44px] px-4 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        <span>โทร</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Real-time Family Alerts Feed */}
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-xl font-semibold text-light-primary">
              การแจ้งเตือนจากผู้สูงอายุ
            </h2>

            {familyAlerts.length === 0 ? (
              <div className="bg-light-surface rounded-2xl p-6 border border-light-outline-variant text-center flex flex-col items-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-safe" aria-hidden="true" />
                <p className="font-title text-base font-semibold text-light-primary">
                  ยังไม่มีการแจ้งเตือนใหม่ในขณะนี้
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  เมื่อผู้สูงอายุพบความเสี่ยงสูง กดปุ่มฉุกเฉิน หรือส่งสรุปเหตุการณ์ รายการจะแสดงที่นี่ทันที
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {familyAlerts.map((alert) => {
                  const isUrgent = alert.type === 'emergency' || alert.level === 'danger';
                  return (
                    <article
                      key={alert.id}
                      className={`rounded-2xl p-4 border shadow-sm flex flex-col gap-2.5 ${
                        isUrgent
                          ? 'bg-danger-container/50 border-danger/30'
                          : 'bg-light-surface border-light-outline-variant'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-label text-xs font-semibold ${
                            isUrgent
                              ? 'bg-danger text-on-danger'
                              : 'bg-caution-container text-on-caution-container'
                          }`}
                        >
                          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {alert.type === 'emergency'
                              ? 'ฉุกเฉิน'
                              : alert.type === 'high_risk'
                                ? 'เตือนภัยเสี่ยงสูงอัตโนมัติ'
                                : 'ผู้สูงอายุส่งให้ช่วยดู'}
                          </span>
                        </span>

                        {!alert.read && (
                          <button
                            type="button"
                            onClick={() => markAlertRead(alert.id)}
                            className="min-h-[36px] px-3 rounded-lg bg-light-surface border border-light-outline-variant font-label text-xs font-semibold text-light-primary inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>รับทราบแล้ว</span>
                          </button>
                        )}
                      </div>

                      <h3 className="font-title text-lg font-semibold text-light-primary">
                        {alert.title}
                      </h3>
                      <p className="font-body text-base text-light-on-surface">{alert.summary}</p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {alert.evidenceId && (
                          <Link
                            href={`/evidence/${encodeURIComponent(alert.evidenceId)}`}
                            className="min-h-[40px] px-3.5 rounded-xl bg-light-primary text-light-on-primary font-label text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <FolderLock className="w-4 h-4" aria-hidden="true" />
                            <span>เปิดดูหลักฐาน</span>
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Family Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/scan"
              className="bg-light-secondary text-light-on-secondary rounded-2xl p-4 flex items-center gap-3 hover:bg-light-tertiary transition-colors"
            >
              <ScanText className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span className="font-title text-base font-semibold">ช่วยสแกนข้อความให้ท่าน</span>
            </Link>
            <Link
              href="/evidence"
              className="bg-light-surface border border-light-outline-variant rounded-2xl p-4 flex items-center gap-3 hover:bg-light-surface-container-low transition-colors"
            >
              <FolderLock className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
              <span className="font-title text-base font-semibold text-light-primary">
                ดูแฟ้มหลักฐาน ({evidenceList.length})
              </span>
            </Link>
          </div>
        </main>
      </AppShell>
    );
  }

  // Elderly Role Dashboard (Simplified & Large Text for Older Adults)
  return (
    <AppShell>
      {/* Clean Minimal Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 rounded-b-3xl lg:rounded-2xl shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <AvatarImage
            variant="elderly"
            alt={user.name}
            className="w-12 h-12 rounded-full border-2 border-light-inverse-primary"
          />
          <div className="min-w-0">
            <p className="font-body text-sm text-light-on-primary-container">
              สวัสดีครับ/ค่ะ
            </p>
            <h1 className="font-headline text-xl font-bold text-light-on-primary truncate">
              {user.name}
            </h1>
          </div>
        </div>

        <Link
          href="/settings"
          aria-label="ตั้งค่า"
          className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
        >
          <Settings className="w-6 h-6" aria-hidden="true" />
        </Link>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
            {/* 1. Primary Hero CTA */}
            <Link
              href="/scan"
              className="min-h-[96px] rounded-3xl bg-light-secondary text-light-on-secondary p-6 shadow-md flex items-center gap-4 hover:bg-light-tertiary transition-colors"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <ScanText className="w-9 h-9" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-headline text-2xl font-bold text-light-on-secondary">
                  ตรวจข้อความ / รูปภาพ
                </h2>
                <p className="font-body text-lg text-white/90 mt-0.5">
                  วางข้อความ หรือเลือกรูป
                </p>
              </div>
              <ChevronRight className="w-8 h-8 shrink-0" aria-hidden="true" />
            </Link>

            {/* 2. Quick Help Grid (2x2 clean tiles, short labels) */}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/family"
                className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-2.5 hover:bg-light-surface-container-low transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-light-tertiary-container text-light-on-tertiary-container flex items-center justify-center">
                  <Users className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-lg font-semibold text-light-on-surface">
                    ครอบครัว
                  </h3>
                  <p className="font-body text-base text-light-on-surface-variant tabular-nums">
                    {familyLinks.length} คน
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
                    ฉุกเฉิน
                  </h3>
                  <p className="font-body text-base text-on-danger-container">
                    ขอความช่วยเหลือ
                  </p>
                </div>
              </Link>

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
                    {evidenceList.length} รายการ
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
                    แจ้งตำรวจ 1441
                  </h3>
                  <p className="font-body text-base text-light-on-surface-variant">
                    โทรปรึกษา
                  </p>
                </div>
              </Link>
            </div>
          </div>

          {/* 3. Simplified Voice Assistant Button Card */}
          <section className="lg:col-span-5 bg-light-surface rounded-3xl p-5 border-2 border-light-secondary shadow-sm flex flex-col items-center justify-center text-center gap-3.5">
            <button
              type="button"
              onClick={startVoiceListening}
              aria-label="กดเพื่อพูดสั่งงานด้วยเสียง"
              className="w-24 h-24 rounded-full bg-light-primary text-light-on-primary shadow-md flex items-center justify-center hover:bg-light-primary-container transition-transform active:scale-95 cursor-pointer"
            >
              <Mic className="w-11 h-11" aria-hidden="true" />
            </button>

            <h3 className="font-title text-xl font-bold text-light-primary">
              กดเพื่อพูดสั่งงาน
            </h3>
          </section>
        </div>

        {/* 4. Compact Recent Check Strip */}
        {latestItem && (
          <button
            type="button"
            onClick={handleOpenRecentAnalysis}
            className="w-full text-left bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex items-center justify-between gap-3 hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <div className="min-w-0 flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-label text-xs font-semibold whitespace-nowrap ${
                    latestItem.level === 'danger'
                      ? 'bg-danger-container text-on-danger-container'
                      : latestItem.level === 'caution'
                        ? 'bg-caution-container text-on-caution-container'
                        : 'bg-safe-container text-on-safe-container'
                  }`}
                >
                  {latestItem.level === 'danger' ? (
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : latestItem.level === 'caution' ? (
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {latestItem.level === 'danger'
                      ? 'อันตราย'
                      : latestItem.level === 'caution'
                        ? 'ระวัง'
                        : 'ปกติ'}
                  </span>
                </span>
                <span className="font-mono text-xs text-light-outline tabular-nums">
                  ล่าสุด · {latestItem.timeLabel}
                </span>
              </div>
              <p className="font-title text-lg font-semibold text-light-on-surface truncate">
                {latestItem.title}
              </p>
            </div>
            <ChevronRight className="w-6 h-6 text-light-outline shrink-0" aria-hidden="true" />
          </button>
        )}
      </main>

      {/* Voice Assistant Modal (Real Web Speech Recognition + Fallback Buttons) */}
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
                <Mic
                  className={`w-10 h-10 text-light-secondary ${
                    voiceStage === 'listening' ? 'animate-pulse' : ''
                  }`}
                  aria-hidden="true"
                />
              )}
              <p className="font-title text-lg font-semibold">
                {voiceStage === 'listening'
                  ? 'กำลังฟังเสียงพูดของคุณ...'
                  : voiceStage === 'ready'
                    ? `คำสั่งที่เข้าใจ: "${matchedLabel}"`
                    : 'ไม่สามารถรับเสียงอัตโนมัติได้'}
              </p>
              <p className="font-body text-base">
                {voiceStage === 'ready'
                  ? `ได้ยินคำว่า "${heardTranscript}" กดยืนยันเพื่อเปิดหน้าจอนะครับ/คะ`
                  : voiceStage === 'error'
                    ? voiceErrorMsg
                    : 'พูดคำสั่งภาษาไทยช้า ๆ ชัด ๆ หรือแตะคำสั่งด้านล่าง'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-medium text-light-on-surface-variant">
                คำสั่งเสียงด่วน (แตะเลือกได้ทันที):
              </span>
              <div className="grid grid-cols-2 gap-2">
                {VOICE_COMMANDS.slice(0, 4).map((cmd) => (
                  <button
                    key={cmd.href}
                    type="button"
                    onClick={() => selectFallbackCommand(cmd.label, cmd.href)}
                    className="min-h-[48px] px-3 py-2 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-label text-sm font-medium text-light-primary text-left hover:bg-light-surface-container transition-colors cursor-pointer"
                  >
                    “{cmd.label}”
                  </button>
                ))}
              </div>
            </div>

            {voiceStage === 'ready' ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={startVoiceListening}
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
            ) : (
              voiceStage === 'error' && (
                <button
                  type="button"
                  onClick={startVoiceListening}
                  className="min-h-[48px] w-full rounded-xl bg-light-primary text-light-on-primary font-label text-base font-semibold cursor-pointer"
                >
                  ลองเปิดไมโครโฟนอีกครั้ง
                </button>
              )
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
