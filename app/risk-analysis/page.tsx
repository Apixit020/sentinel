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
  Save,
  Share2,
  FolderLock,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  ScanText,
  ChevronDown,
  ChevronUp,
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
    levelText: 'อันตราย! ห้ามทำตาม',
    icon: ShieldAlert,
    dotColor: 'text-danger',
  },
  caution: {
    card: 'bg-caution-container text-on-caution-container border-caution/30',
    badge: 'bg-caution text-on-caution',
    levelText: 'ควรระวัง ถามลูกหลานก่อน',
    icon: AlertTriangle,
    dotColor: 'text-caution',
  },
  safe: {
    card: 'bg-safe-container text-on-safe-container border-safe/30',
    badge: 'bg-safe text-on-safe',
    levelText: 'ปลอดภัย ยังไม่พบความเสี่ยง',
    icon: CheckCircle2,
    dotColor: 'text-safe',
  },
};

export default function RiskAnalysisPage() {
  const router = useRouter();
  const { currentAnalysis, saveAnalysisToVault, submitFeedback, user } = useSentinel();
  const settings = user?.settings || DEFAULT_USER_SETTINGS;
  const isFamily = user?.role === 'family';

  const [spokenText, setSpokenText] = useState('');
  const [showDetails, setShowDetails] = useState(isFamily);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [shareWithFamily, setShareWithFamily] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shareToast, setShareToast] = useState('');

  // Compact Beta feedback state
  const [feedbackRating, setFeedbackRating] = useState<FeedbackRating | null>(null);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [showCommentBox, setShowCommentBox] = useState(false);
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
          <h1 className="font-headline text-xl font-bold">ผลตรวจ</h1>
          <div className="w-11" />
        </header>
        <main className="px-4 py-12 flex flex-col items-center text-center gap-4">
          <p className="font-title text-xl text-light-primary font-semibold">
            ยังไม่มีผลการตรวจ
          </p>
          <Link
            href="/scan"
            className="min-h-[56px] px-6 rounded-2xl bg-light-primary text-light-on-primary font-label text-lg font-semibold inline-flex items-center gap-2"
          >
            <ScanText className="w-5 h-5" aria-hidden="true" />
            <span>ไปตรวจข้อความ</span>
          </Link>
        </main>
      </AppShell>
    );
  }

  const style = LEVEL_STYLES[currentAnalysis.level];
  const VerdictIcon = style.icon;

  const handleSpeakVerdict = () => {
    const msg = `${style.levelText} ${currentAnalysis.headline} ${currentAnalysis.note}`;
    setSpokenText(msg);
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
    const shareText = `[SENTINEL] ${style.levelText}\n${currentAnalysis.headline}\nข้อความ: ${currentAnalysis.analyzedText}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `SENTINEL: ${currentAnalysis.title}`,
          text: shareText,
        });
        setShareToast('เปิดหน้าต่างแชร์ให้ลูกหลานแล้ว');
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShareToast('คัดลอกแล้ว นำไปวางส่งใน LINE ให้ลูกหลานได้เลย');
    } catch {
      setShareToast('ไม่สามารถคัดลอกได้');
    }
  };

  const handleQuickFeedback = async (rating: FeedbackRating) => {
    setFeedbackRating(rating);
    if (rating === 'inaccurate') {
      setShowCommentBox(true);
      return;
    }
    setFeedbackSubmitting(true);
    try {
      await submitFeedback(rating, '', currentAnalysis.title, currentAnalysis.level);
      setFeedbackSent(true);
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const handleSubmitInaccurateFeedback = async () => {
    setFeedbackSubmitting(true);
    try {
      await submitFeedback(
        'inaccurate',
        feedbackComment,
        currentAnalysis.title,
        currentAnalysis.level
      );
      setFeedbackSent(true);
      setShowCommentBox(false);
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
            ผลการตรวจสอบ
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
        {/* 1. Primary Calm Verdict Banner */}
        <section className={`rounded-3xl p-6 border flex flex-col gap-4 ${style.card}`}>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl font-label text-base font-bold whitespace-nowrap ${style.badge}`}
            >
              <VerdictIcon className="w-5 h-5" aria-hidden="true" />
              <span>{style.levelText}</span>
            </span>
            <span className="font-mono text-xs tabular-nums">
              {currentAnalysis.analyzedAtTime}
            </span>
          </div>

          <h2 className="font-headline text-[26px] font-bold leading-snug text-balance">
            {currentAnalysis.headline}
          </h2>

          <p className="font-body text-xl leading-relaxed">{currentAnalysis.note}</p>

          <button
            type="button"
            onClick={handleSpeakVerdict}
            className="min-h-[56px] w-full px-4 py-3 rounded-2xl bg-light-surface text-light-primary border border-light-outline-variant font-label text-lg font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-6 h-6 text-light-secondary" aria-hidden="true" />
            <span>ฟังเสียงอธิบาย</span>
          </button>

          {spokenText && (
            <div className="rounded-2xl bg-light-surface/95 text-light-on-surface p-4 border border-light-outline-variant">
              <p className="font-body text-base leading-relaxed">{spokenText}</p>
            </div>
          )}
        </section>

        {/* 2. Primary Action Buttons */}
        <section className="flex flex-col gap-3">
          {currentAnalysis.level !== 'safe' && (
            <button
              type="button"
              onClick={handleWebShareToFamily}
              className="min-h-[60px] w-full px-6 py-3.5 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-lg font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm hover:bg-light-tertiary transition-colors cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-5 h-5" aria-hidden="true" />
              <span>ส่งให้ลูกหลานช่วยดู (LINE)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSaveModalOpen(true)}
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-primary text-light-on-primary font-label text-lg font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-5 h-5" aria-hidden="true" />
            <span>เก็บเป็นหลักฐาน</span>
          </button>

          {shareToast && (
            <p className="rounded-xl bg-safe-container text-on-safe-container px-4 py-2.5 font-body text-base text-center">
              {shareToast}
            </p>
          )}
        </section>

        {/* 3. Progressive Disclosure: Detailed Reasons & Original Text */}
        <section className="bg-light-surface rounded-2xl border border-light-outline-variant shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            aria-expanded={showDetails}
            className="min-h-[56px] w-full px-5 py-3.5 flex items-center justify-between gap-3 font-title text-lg font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
          >
            <span>ดูเหตุผลและข้อความเดิม</span>
            {showDetails ? (
              <ChevronUp className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
          </button>

          {showDetails && (
            <div className="px-5 pb-5 pt-2 border-t border-light-outline-variant/60 flex flex-col gap-5">
              <div className="flex flex-col gap-2.5">
                <h3 className="font-title text-base font-semibold text-light-primary">
                  เหตุผลที่ตรวจพบ
                </h3>
                <ul className="flex flex-col gap-2.5 font-body text-lg text-light-on-surface">
                  {currentAnalysis.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className={`font-mono text-sm font-bold shrink-0 mt-1 tabular-nums ${style.dotColor}`}
                      >
                        {idx + 1}.
                      </span>
                      <span className="leading-relaxed">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-sm font-medium text-light-on-surface-variant">
                  ข้อความที่นำมาตรวจ
                </span>
                <p className="font-body text-base text-light-on-surface bg-light-surface-container-low p-4 rounded-xl break-words leading-relaxed">
                  {currentAnalysis.analyzedText}
                </p>
                {currentAnalysis.detectedLink && (
                  <p className="font-body text-sm text-light-on-surface-variant">
                    ลิงก์:{' '}
                    <span className="font-mono text-danger break-all">
                      {currentAnalysis.detectedLink}
                    </span>
                  </p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 4. Compact 1-Line Feedback */}
        <section className="bg-light-surface rounded-2xl px-4 py-3.5 border border-light-outline-variant flex flex-col gap-3">
          {feedbackSent ? (
            <p className="font-body text-base text-safe text-center">
              ขอบคุณครับ/ค่ะ บันทึกความคิดเห็นแล้ว
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-base font-medium text-light-on-surface">
                  ผลนี้ตรงไหม?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={feedbackSubmitting}
                    onClick={() => handleQuickFeedback('helpful')}
                    className={`min-h-[42px] px-4 rounded-xl border font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      feedbackRating === 'helpful'
                        ? 'bg-safe-container border-safe text-on-safe-container'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                    <span>ตรง</span>
                  </button>
                  <button
                    type="button"
                    disabled={feedbackSubmitting}
                    onClick={() => handleQuickFeedback('inaccurate')}
                    className={`min-h-[42px] px-4 rounded-xl border font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      feedbackRating === 'inaccurate'
                        ? 'bg-danger-container border-danger text-on-danger-container'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                    <span>ไม่ตรง</span>
                  </button>
                </div>
              </div>

              {showCommentBox && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="บอกสั้นๆ ว่าผิดตรงไหน (ไม่บังคับ)"
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-light-outline font-body text-base"
                  />
                  <button
                    type="button"
                    disabled={feedbackSubmitting}
                    onClick={handleSubmitInaccurateFeedback}
                    className="min-h-[42px] px-4 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold cursor-pointer"
                  >
                    ส่ง
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* Simplified Save Confirmation Modal */}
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
                เก็บเป็นหลักฐาน
              </h3>
            </div>
            {user?.role === 'elderly' && (
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-light-surface-container-low cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareWithFamily}
                  onChange={(e) => setShareWithFamily(e.target.checked)}
                  className="w-6 h-6 rounded text-light-primary shrink-0"
                />
                <span className="font-body text-base text-light-on-surface">
                  ให้ลูกหลานดูรายการนี้ด้วย
                </span>
              </label>
            )}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => setSaveModalOpen(false)}
                className="min-h-[52px] rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-label text-base font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmSave}
                className="min-h-[52px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>บันทึก</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
