'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Settings,
  ShieldCheck,
  MessageSquareWarning,
  Link2,
  Phone,
  QrCode,
  Brain,
  ImagePlus,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSentinel } from '@/components/SentinelProvider';
import { RiskLevel, ScanInputType } from '@/lib/sentinel-types';

const SCAN_TYPES: Array<{
  id: ScanInputType;
  label: string;
  inputTitle: string;
  icon: typeof MessageSquareWarning;
}> = [
  {
    id: 'sms',
    label: 'ข้อความ',
    inputTitle: 'วางข้อความ SMS หรือแชตที่น่าสงสัย',
    icon: MessageSquareWarning,
  },
  {
    id: 'link',
    label: 'ลิงก์เว็บ',
    inputTitle: 'วางลิงก์เว็บไซต์ (URL) ที่ต้องการตรวจสอบ',
    icon: Link2,
  },
  {
    id: 'phone',
    label: 'เบอร์โทร',
    inputTitle: 'กรอกหมายเลขโทรศัพท์ที่โทรเข้ามา',
    icon: Phone,
  },
  {
    id: 'image',
    label: 'ภาพ / QR',
    inputTitle: 'วางข้อความจากภาพหรืออัปโหลดภาพสลิป / QR Code',
    icon: QrCode,
  },
];

export default function ScanAndCheckPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { setCurrentAnalysis, setPresetAnalysis } = useSentinel();

  const [scanType, setScanType] = useState<ScanInputType>('sms');
  const [scanInput, setScanInput] = useState(
    'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp'
  );
  const [uploadedImageName, setUploadedImageName] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imageMimeType, setImageMimeType] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const activeConfig = SCAN_TYPES.find((t) => t.id === scanType) || SCAN_TYPES[0];

  const fillPreset = (level: RiskLevel) => {
    setErrorMsg('');
    setUploadedImageName('');
    setImageBase64('');
    setImageMimeType('');
    if (level === 'danger') {
      setScanType('sms');
      setScanInput(
        'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp'
      );
    } else if (level === 'caution') {
      setScanType('phone');
      setScanInput(
        'โทรจากเบอร์ 02-098-4412 แจ้งว่ามีพัสดุตกค้าง ให้แอดไลน์เพื่อยืนยันค่าธรรมเนียม 35 บาท'
      );
    } else {
      setScanType('sms');
      setScanInput(
        'โรงพยาบาลรามาธิบดี: แจ้งเตือนนัดตรวจสุขภาพคุณสมศรี ใจดี วันที่ 12 ธ.ค. 2569 เวลา 09:00 น. อาคาร 1 ชั้น 2'
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setScanType('image');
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
      setErrorMsg('กรุณาวางข้อความ ลิงก์ เบอร์โทร หรืออัปโหลดภาพที่ต้องการตรวจสอบ');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: trimmed,
          inputType: scanType,
          imageBase64: imageBase64 || undefined,
          imageMimeType: imageMimeType || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อ AI');
      }

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');

      setCurrentAnalysis({
        level: data.level,
        title: data.title,
        headline: data.headline,
        note: data.note,
        reasons: data.reasons,
        senderOrSource: data.senderOrSource,
        detectedLink: data.detectedLink || undefined,
        extractedText: data.extractedText || undefined,
        analyzedText: data.extractedText || trimmed || `[ภาพหน้าจอ: ${uploadedImageName}]`,
        scanType,
        analyzedAtDate: '07 ธ.ค. 2569',
        analyzedAtTime: `${hh}:${mm} น.`,
      });

      router.push('/risk-analysis');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถวิเคราะห์ได้ในขณะนี้';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoImageSim = () => {
    setPresetAnalysis(
      'danger',
      'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp',
      'image'
    );
    router.push('/risk-analysis');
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
            ตรวจสอบความเสี่ยง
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
        {/* Privacy Notice */}
        <div
          role="alert"
          className="rounded-2xl bg-light-secondary-container text-light-on-secondary-container p-4 flex items-start gap-3 border border-light-outline-variant"
        >
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-base">
            AI จะตรวจเฉพาะข้อมูลที่คุณเลือกวางหรืออัปโหลดในหน้านี้เท่านั้น
          </p>
        </div>

        {/* Input Type Selector */}
        <section className="flex flex-col gap-2">
          <span className="font-label text-base font-semibold text-light-on-surface">
            เลือกสิ่งที่ต้องการตรวจสอบ
          </span>
          <div className="grid grid-cols-4 gap-2">
            {SCAN_TYPES.map((item) => {
              const Icon = item.icon;
              const active = scanType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScanType(item.id)}
                  className={`min-h-[68px] p-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                  <span className="font-label text-xs font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Input Box */}
        <section className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="font-label text-base font-semibold text-light-on-surface">
              {activeConfig.inputTitle}
            </span>
            <textarea
              rows={4}
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="วางข้อความที่ได้รับที่นี่..."
              className="w-full rounded-2xl bg-light-surface border border-light-outline p-3.5 font-body text-lg text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-secondary"
            />
          </label>

          {uploadedImageName && (
            <div className="rounded-xl bg-light-surface-container-low px-3.5 py-2.5 flex items-center justify-between text-sm">
              <span className="font-body text-light-on-surface truncate">
                แนบไฟล์ภาพแล้ว: <strong>{uploadedImageName}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setUploadedImageName('');
                  setImageBase64('');
                  setImageMimeType('');
                }}
                className="font-label text-danger font-medium ml-3 cursor-pointer whitespace-nowrap"
              >
                ลบภาพ
              </button>
            </div>
          )}

          {/* Sample Presets for Easy Demo */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-sm font-medium text-light-on-surface-variant">
              ตัวอย่างทดสอบด่วน (เลือกได้):
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillPreset('danger')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-danger-container text-on-danger-container font-label text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                SMS หลอกขอ OTP
              </button>
              <button
                type="button"
                onClick={() => fillPreset('caution')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-caution-container text-on-caution-container font-label text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                เบอร์แปลกอ้างพัสดุ
              </button>
              <button
                type="button"
                onClick={() => fillPreset('safe')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-safe-container text-on-safe-container font-label text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                ข้อความแจ้งนัดหมอ
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-danger-container text-on-danger-container p-3.5 flex items-start gap-2.5 text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-body">{errorMsg}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={runAnalysis}
            disabled={loading}
            className="min-h-14 w-full px-6 py-3.5 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-70 cursor-pointer whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                <span>กำลังให้ AI วิเคราะห์ความเสี่ยง...</span>
              </>
            ) : (
              <>
                <Brain className="w-6 h-6" aria-hidden="true" />
                <span>ให้ AI วิเคราะห์ความเสี่ยง</span>
              </>
            )}
          </button>
        </section>

        {/* OCR / Image Upload Card */}
        <section className="bg-light-surface rounded-2xl p-4 border border-dashed border-light-outline flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <ImagePlus className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-title text-lg font-semibold text-light-on-surface">
                เลือกรูปภาพหน้าจอ / QR
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                ระบบ OCR จะอ่านข้อความในภาพให้
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-3.5 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              อัปโหลดรูป
            </button>
            <button
              type="button"
              onClick={handleDemoImageSim}
              className="min-h-[44px] px-3.5 rounded-xl bg-light-surface-container text-light-primary font-label text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              จำลองรูป
            </button>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
