'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Home,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Volume2,
  FileCheck2,
  Save,
  Users,
  Share2,
  FolderLock,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  ScanText,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';
import { DEFAULT_USER_SETTINGS, FeedbackRating, RiskLevel } from '@/lib/sentinel-types';
import { speakThai } from '@/lib/speech';

const LEVEL_STYLES: Record<
  RiskLevel,
  {
    card: string;
    badge: string;
    levelText: string;
    icon: typeof ShieldAlert;
    dotColor: string;
  }
> = {
  danger: {
    card: 'bg-danger-container text-on-danger-container border-danger/30',
    badge: 'bg-danger text-on-danger',
    levelText: 'พบสัญญาณเสี่ยงสูง',
    icon: ShieldAlert,
    dotColor: 'text-danger',
  },
  caution: {
    card: 'bg-caution-container text-on-caution-container border-caution/30',
    badge: 'bg-caution text-on-caution',
    levelText: 'ควรตรวจสอบเพิ่มเติม',
    icon: AlertTriangle,
    dotColor: 'text-caution',
  },
  safe: {
    card: 'bg-safe-container text-on-safe-container border-safe/30',
    badge: 'bg-safe text-on-safe',
    levelText: 'ยังไม่พบสัญญาณเสี่ยงชัดเจน',
    icon: CheckCircle2,
    dotColor: 'text-safe',
  },
};

export default function RiskAnalysisPage() {
  const router = useRouter();
  const { currentAnalysis, saveAnalysisToVault, submitFeedback, user } = useSentinel();
  const settings = user?.settings || DEFAULT_USER_SETTINGS;

  const [showCaption, setShowCaption] = useState(settings.alwaysShowCaptions);
  const [spokenText, setSpokenText] = useState('');
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [shareWithFamily, setShareWithFamily] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shareToast, setShareToast] = useState('');

  // Beta feedback state
  const [feedbackRating, setFeedbackRating] = useState<FeedbackRating | null>(null);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

  if (!currentAnalysis) {
    return (
      <AppShell showBottomNav={false}>
        <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
          <Link
            href="/home"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center"
            aria-label="กลับหน้าหลัก"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold">ผลวิเคราะห์ความเสี่ยง</h1>
          <div className="w-11" />
        </header>
        <main className="px-4 py-12 flex flex-col items-center text-center gap-4">
          <p className="font-title text-xl text-light-primary font-semibold">
            ยังไม่มีผลการตรวจสอบในรอบนี้
          </p>
          <p className="font-body text-base text-light-on-surface-variant">
            กรุณาส่งข้อความ ลิงก์ หรือรูปภาพเพื่อเริ่มวิเคราะห์ความเสี่ยงก่อนครับ/ค่ะ
          </p>
          <Link
            href="/scan"
            className="min-h-[52px] px-6 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center gap-2"
          >
            <ScanText className="w-5 h-5" aria-hidden="true" />
            <span>ไปหน้าตรวจสอบความเสี่ยง</span>
          </Link>
        </main>
      </AppShell>
    );
  }

  const style = LEVEL_STYLES[currentAnalysis.level];
  const VerdictIcon = style.icon;

  const handleSpeakVerdict = () => {
    const msg = `${style.levelText} ${currentAnalysis.headline} เหตุผลที่ตรวจพบคือ ${currentAnalysis.reasons.join(' และ ')}`;
    setSpokenText(msg);
    setShowCaption(true);
    speakThai(msg, settings.speechSpeed);
  };

  const handleConfirmSave = async () => {
    setSaving(true);
    try {
      await saveAnalysisToVault(currentAnalysis, shareWithFamily);
      setSaveModalOpen(false);
      router.push('/evidence');
    } finally {
      setSaving(false);
    }
  };

  const handleWebShareToFamily = async () => {
    const shareText = `[SENTINEL เตือนภัยออนไลน์]\nระดับ: ${style.levelText}\nหัวข้อ: ${currentAnalysis.title}\nคำแนะนำ: ${currentAnalysis.headline}\nข้อความที่ตรวจ: ${currentAnalysis.analyzedText}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `SENTINEL: ${currentAnalysis.title}`,
          text: shareText,
        });
        setShareToast('เปิดหน้าต่างแชร์ให้ครอบครัวเรียบร้อยแล้ว');
        return;
      } catch {
        // Fallback to clipboard if user cancels or share unavailable
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShareToast('คัดลอกสรุปผลวิเคราะห์แล้ว สามารถนำไปวางส่งใน LINE ให้ครอบครัวได้ทันที');
    } catch {
      setShareToast('ไม่สามารถคัดลอกอัตโนมัติได้');
    }
  };

  const handleSubmitFeedback = async (rating: FeedbackRating) => {
    setFeedbackRating(rating);
    setFeedbackSubmitting(true);
    try {
      await submitFeedback(
        rating,
        feedbackComment,
        currentAnalysis.title,
        currentAnalysis.level
      );
      setFeedbackSent(true);
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/scan"
            aria-label="ย้อนกลับ"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            ผลวิเคราะห์ความเสี่ยง
          </h1>
        </div>
        <Link
          href="/home"
          aria-label="หน้าหลัก"
          className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90"
        >
          <Home className="w-5 h-5" aria-hidden="true" />
        </Link>
      </header>

      <main className="px-4 lg:px-0 pt-5 flex flex-col gap-5">
        {/* Verdict Banner */}
        <section className={`rounded-3xl p-6 border flex flex-col gap-4 ${style.card}`}>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-label text-sm font-semibold whitespace-nowrap ${style.badge}`}
            >
              <VerdictIcon className="w-5 h-5" aria-hidden="true" />
              <span>{style.levelText}</span>
            </span>
            <span className="font-mono text-xs tabular-nums">
              {currentAnalysis.analyzedAtDate} · {currentAnalysis.analyzedAtTime}
            </span>
          </div>

          <h2 className="font-headline text-2xl font-bold leading-snug text-balance">
            {currentAnalysis.headline}
          </h2>

          <p className="font-body text-lg leading-relaxed">{currentAnalysis.note}</p>

          <button
            type="button"
            onClick={handleSpeakVerdict}
            className="min-h-[52px] w-full px-4 py-2.5 rounded-2xl bg-light-surface text-light-primary border border-light-outline-variant font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-6 h-6 text-light-secondary" aria-hidden="true" />
            <span>ฟังคำอธิบายด้วยเสียง (ช้า-ชัดเจน)</span>
          </button>

          {(showCaption || spokenText) && (
            <div className="rounded-2xl bg-light-surface/95 text-light-on-surface p-4 border border-light-outline-variant">
              <p className="font-label text-xs font-semibold text-light-secondary mb-1">
                คำบรรยายเสียง:
              </p>
              <p className="font-body text-base leading-relaxed">
                {spokenText ||
                  `${style.levelText} ${currentAnalysis.headline} เหตุผลที่ตรวจพบคือ ${currentAnalysis.reasons.join(' และ ')}`}
              </p>
            </div>
          )}
        </section>

        {/* Desktop 2-column content layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Analyzed Message Preview */}
          <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-2.5">
            <span className="font-label text-sm font-medium text-light-on-surface-variant">
              ข้อความที่นำมาตรวจสอบ
            </span>
            <p className="font-body text-base text-light-on-surface bg-light-surface-container-low p-4 rounded-xl break-words leading-relaxed">
              {currentAnalysis.analyzedText}
            </p>
            {currentAnalysis.detectedLink && (
              <p className="font-body text-sm text-light-on-surface-variant">
                ลิงก์ที่ตรวจพบ:{' '}
                <span className="font-mono text-danger break-all">
                  {currentAnalysis.detectedLink}
                </span>
              </p>
            )}
          </section>

          {/* Evidence-Based Reasons */}
          <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-6 h-6 text-light-primary" aria-hidden="true" />
              <h3 className="font-headline text-xl font-semibold text-light-primary">
                เหตุผลที่ระบบตรวจพบ
              </h3>
            </div>
            <ul className="flex flex-col gap-3 font-body text-lg text-light-on-surface">
              {currentAnalysis.reasons.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className={`font-mono text-sm font-bold shrink-0 mt-1 tabular-nums ${style.dotColor}`}
                  >
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{reason}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Action Buttons */}
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setSaveModalOpen(true)}
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-5 h-5" aria-hidden="true" />
            <span>บันทึกเข้าแฟ้มหลักฐาน</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleWebShareToFamily}
              className="min-h-[52px] px-4 py-2.5 rounded-2xl bg-light-secondary-container text-light-on-secondary-container font-label text-base font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>แชร์ให้ครอบครัว (LINE)</span>
            </button>
            <Link
              href="/family"
              className="min-h-[52px] px-4 py-2.5 rounded-2xl bg-light-surface border border-light-outline-variant text-light-primary font-label text-base font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low whitespace-nowrap"
            >
              <Users className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>ส่งในแอปครอบครัว</span>
            </Link>
          </div>

          {shareToast && (
            <p className="rounded-xl bg-safe-container text-on-safe-container px-4 py-2.5 font-body text-sm text-center">
              {shareToast}
            </p>
          )}
        </section>

        {/* Beta Tester Feedback Widget */}
        <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-3">
          <h3 className="font-title text-lg font-semibold text-light-primary">
            ผลวิเคราะห์นี้ช่วยคุณได้หรือไม่? (สำหรับปรับปรุงรุ่น Beta)
          </h3>

          {feedbackSent ? (
            <p className="rounded-xl bg-safe-container text-on-safe-container p-3.5 font-body text-base">
              ขอบคุณสำหรับความคิดเห็นครับ/ค่ะ ระบบบันทึกข้อมูลเรียบร้อยแล้ว
            </p>
          ) : (
            <>
              <input
                type="text"
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                placeholder="ข้อเสนอแนะเพิ่มเติม (ไม่บังคับ)"
                className="min-h-[44px] px-3.5 rounded-xl border border-light-outline font-body text-base"
              />
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={feedbackSubmitting}
                  onClick={() => handleSubmitFeedback('helpful')}
                  className={`min-h-[46px] px-2 rounded-xl border font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    feedbackRating === 'helpful'
                      ? 'bg-safe-container border-safe text-on-safe-container'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                  <span>แม่นยำ/ช่วยได้</span>
                </button>
                <button
                  type="button"
                  disabled={feedbackSubmitting}
                  onClick={() => handleSubmitFeedback('confusing')}
                  className={`min-h-[46px] px-2 rounded-xl border font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    feedbackRating === 'confusing'
                      ? 'bg-caution-container border-caution text-on-caution-container'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  <span>เข้าใจยาก</span>
                </button>
                <button
                  type="button"
                  disabled={feedbackSubmitting}
                  onClick={() => handleSubmitFeedback('inaccurate')}
                  className={`min-h-[46px] px-2 rounded-xl border font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    feedbackRating === 'inaccurate'
                      ? 'bg-danger-container border-danger text-on-danger-container'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                  <span>ผลไม่ตรง</span>
                </button>
              </div>
            </>
          )}
        </section>
      </main>

      {/* Save Confirmation Modal */}
      {saveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[390px] bg-light-surface rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center gap-2.5 text-light-primary">
              <FolderLock className="w-7 h-7" aria-hidden="true" />
              <h3 id="save-modal-title" className="font-headline text-xl font-bold">
                ยืนยันการบันทึกหลักฐาน
              </h3>
            </div>
            <p className="font-body text-base text-light-on-surface-variant leading-relaxed">
              ระบบจะบันทึกข้อความต้นฉบับ วันเวลา และผลวิเคราะห์ AI
              ไว้ในแฟ้มหลักฐานบนบัญชีของคุณอย่างปลอดภัย
            </p>
            {user?.role === 'elderly' && (
              <label className="flex items-center gap-3 p-3 rounded-xl bg-light-surface-container-low cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareWithFamily}
                  onChange={(e) => setShareWithFamily(e.target.checked)}
                  className="w-5 h-5 rounded text-light-primary shrink-0"
                />
                <span className="font-body text-sm text-light-on-surface">
                  อนุญาตให้ครอบครัวที่เชื่อมบัญชีเห็นรายการนี้ด้วย
                </span>
              </label>
            )}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => setSaveModalOpen(false)}
                className="min-h-[48px] rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-label text-base font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmSave}
                className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>ยืนยันบันทึก</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
