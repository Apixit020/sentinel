'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Settings,
  Brain,
  ImagePlus,
  Loader2,
  AlertCircle,
  ClipboardPaste,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';
import { formatThaiDateTime } from '@/lib/date-th';
import { RiskLevel, SCAN_SAMPLE_MESSAGES } from '@/lib/sentinel-types';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

export default function ScanAndCheckPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { setCurrentAnalysis, getIdToken, user } = useSentinel();
  const isFamily = user?.role === 'family';

  const [scanInput, setScanInput] = useState('');
  const [uploadedImageName, setUploadedImageName] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imageMimeType, setImageMimeType] = useState<string>('');
  const [showSamples, setShowSamples] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const detectInputType = (): 'sms' | 'link' | 'phone' | 'image' => {
    if (imageBase64) return 'image';
    const trimmed = scanInput.trim();
    if (/^https?:\/\//i.test(trimmed) || /\.[a-z]{2,}\//i.test(trimmed)) return 'link';
    if (/^[0-9+\-\s()]{7,18}$/.test(trimmed)) return 'phone';
    return 'sms';
  };

  const handlePasteFromClipboard = async () => {
    setErrorMsg('');
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        setScanInput(text.trim());
      } else {
        setErrorMsg('ยังไม่มีข้อความที่คัดลอกไว้ ให้กดค้างที่ช่องข้อความแล้วเลือก "วาง" ได้เลย');
      }
    } catch {
      setErrorMsg('กดค้างที่ช่องข้อความด้านล่าง แล้วเลือก "วาง" ได้เลยครับ/ค่ะ');
    }
  };

  const fillSample = (level: RiskLevel) => {
    const sample = SCAN_SAMPLE_MESSAGES[level];
    setErrorMsg('');
    setUploadedImageName('');
    setImageBase64('');
    setImageMimeType('');
    setScanInput(sample.text);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setErrorMsg('รูปภาพใหญ่เกินไป กรุณาเลือกรูปที่เล็กลง');
      return;
    }

    setErrorMsg('');
    setUploadedImageName(file.name);
    setImageMimeType(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Part = result.includes(',') ? result.split(',')[1] : result;
      setImageBase64(base64Part);
    };
    reader.readAsDataURL(file);
  };

  const runAnalysis = async () => {
    const trimmed = scanInput.trim();
    if (!trimmed && !imageBase64) {
      setErrorMsg('กรุณาวางข้อความ หรือเลือกรูปภาพที่ต้องการตรวจก่อน');
      return;
    }

    const scanType = detectInputType();
    setErrorMsg('');
    setLoading(true);

    try {
      const idToken = await getIdToken();
      if (!idToken) {
        throw new Error('กรุณาเข้าสู่ระบบก่อนใช้งาน');
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          content: trimmed,
          inputType: scanType,
          imageBase64: imageBase64 || undefined,
          imageMimeType: imageMimeType || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่');
      }

      const { dateLabel, timeLabel } = formatThaiDateTime();

      setCurrentAnalysis({
        level: data.level,
        title: data.title,
        headline: data.headline,
        note: data.note,
        reasons: data.reasons,
        senderOrSource: data.senderOrSource,
        detectedLink: data.detectedLink || undefined,
        extractedText: data.extractedText || undefined,
        analyzedText: data.extractedText || trimmed || `[รูปภาพ: ${uploadedImageName}]`,
        scanType,
        analyzedAtDate: dateLabel,
        analyzedAtTime: timeLabel,
      });

      router.push('/risk-analysis');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถตรวจสอบได้ในขณะนี้';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/home"
            aria-label="กลับหน้าหลัก"
            className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:opacity-90"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            {isFamily ? 'ช่วยตรวจสอบข้อความ' : 'ตรวจข้อความ / รูปภาพ'}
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
        {/* Single Unified Input Card */}
        <section className="bg-light-surface rounded-3xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="scan-textarea"
              className="font-title text-lg font-semibold text-light-on-surface"
            >
              วางข้อความ หรือ ลิงก์ ที่นี่
            </label>
            <button
              type="button"
              onClick={handlePasteFromClipboard}
              className="min-h-[42px] px-3.5 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="w-4 h-4" aria-hidden="true" />
              <span>วางข้อความ</span>
            </button>
          </div>

          <textarea
            id="scan-textarea"
            rows={4}
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="แตะตรงนี้แล้ววางข้อความ..."
            className="w-full rounded-2xl bg-light-surface border border-light-outline p-4 font-body text-lg text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-secondary"
          />

          {/* Image Upload inside same flow */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {uploadedImageName ? (
            <div className="rounded-2xl bg-light-secondary-container/60 px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-body text-base text-light-on-surface truncate">
                เลือกรูปแล้ว: <strong>{uploadedImageName}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setUploadedImageName('');
                  setImageBase64('');
                  setImageMimeType('');
                }}
                className="min-h-[38px] px-3 rounded-xl bg-light-surface font-label text-sm text-danger font-semibold cursor-pointer whitespace-nowrap"
              >
                ลบรูป
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[56px] w-full px-4 py-3 rounded-2xl bg-light-surface-container-low border border-dashed border-light-outline text-light-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2.5 hover:bg-light-surface-container cursor-pointer"
            >
              <ImagePlus className="w-6 h-6 text-light-secondary" aria-hidden="true" />
              <span>หรือ เลือกรูปภาพหน้าจอ / QR</span>
            </button>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-danger-container text-on-danger-container p-3.5 flex items-start gap-2.5 text-base"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body">{errorMsg}</p>
            </div>
          )}

          {/* Giant Primary CTA */}
          <button
            type="button"
            onClick={runAnalysis}
            disabled={loading}
            className="min-h-[64px] w-full px-6 py-4 rounded-2xl bg-light-primary text-light-on-primary font-label text-xl font-semibold inline-flex items-center justify-center gap-2.5 shadow-md hover:bg-light-primary-container transition-colors disabled:opacity-70 cursor-pointer whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                <span>กำลังตรวจสอบให้...</span>
              </>
            ) : (
              <>
                <Brain className="w-6 h-6" aria-hidden="true" />
                <span>ตรวจดูว่าปลอดภัยไหม</span>
              </>
            )}
          </button>

          <p className="text-center font-body text-sm text-light-on-surface-variant">
            ตรวจเฉพาะสิ่งที่คุณส่งมาเท่านั้น
          </p>
        </section>

        {/* Collapsible Optional Sample Drawer */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSamples((prev) => !prev)}
            className="min-h-[40px] px-4 rounded-xl text-light-secondary font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:underline"
          >
            <span>ลองใช้ข้อความตัวอย่าง</span>
            {showSamples ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {showSamples && (
            <div className="w-full flex flex-wrap justify-center gap-2 p-3 rounded-2xl bg-light-surface border border-light-outline-variant">
              <button
                type="button"
                onClick={() => fillSample('danger')}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-danger-container text-on-danger-container font-label text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                SMS หลอกขอ OTP
              </button>
              <button
                type="button"
                onClick={() => fillSample('caution')}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-caution-container text-on-caution-container font-label text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                เบอร์แปลกอ้างพัสดุ
              </button>
              <button
                type="button"
                onClick={() => fillSample('safe')}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-safe-container text-on-safe-container font-label text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                ข้อความนัดหมอ
              </button>
            </div>
          )}
        </div>
      </main>
    </AppShell>
  );
}
