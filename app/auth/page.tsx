'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ShieldCheck,
  UserCheck,
  Users,
  Phone,
  Mail,
  Lock,
  LogIn,
  Loader2,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  type ConfirmationResult,
} from 'firebase/auth';
import { createGoogleProvider, getFirebaseAuth } from '@/lib/firebase/client';
import { useSentinel } from '@/components/SentinelProvider';
import { UserRole } from '@/lib/sentinel-types';

type AuthMethod = 'google' | 'phone' | 'email';

const ROLES: Array<{ id: UserRole; label: string; desc: string; icon: typeof UserCheck }> = [
  {
    id: 'elderly',
    label: 'ผู้สูงอายุ',
    desc: 'สแกนข้อความ เก็บหลักฐาน และส่งแจ้งเตือนเมื่อต้องการ',
    icon: UserCheck,
  },
  {
    id: 'family',
    label: 'ครอบครัว',
    desc: 'รับแจ้งเตือนและช่วยดูแลความปลอดภัยผู้สูงอายุ',
    icon: Users,
  },
];

function formatThaiPhoneE164(raw: string): string {
  const digits = raw.replace(/[^0-9+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('0')) return `+66${digits.slice(1)}`;
  return `+66${digits}`;
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'รูปแบบอีเมลไม่ถูกต้อง';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
    case 'auth/email-already-in-use':
      return 'อีเมลนี้ถูกใช้งานแล้ว กรุณาเปลี่ยนเป็นแท็บเข้าสู่ระบบ';
    case 'auth/weak-password':
      return 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร';
    case 'auth/popup-closed-by-user':
      return 'ปิดหน้าต่างลงชื่อเข้าใช้ก่อนเสร็จสิ้น กรุณาลองใหม่อีกครั้ง';
    case 'auth/unauthorized-domain':
      return 'โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Console (Authorized domains)';
    case 'auth/operation-not-allowed':
      return 'วิธีเข้าสู่ระบบนี้ยังไม่ได้เปิดใช้งานใน Firebase Console';
    case 'auth/invalid-phone-number':
      return 'หมายเลขโทรศัพท์ไม่ถูกต้อง กรุณากรอกเบอร์มือถือไทย 10 หลัก (เช่น 0812345678)';
    case 'auth/invalid-verification-code':
      return 'รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
    case 'auth/too-many-requests':
      return 'มีการลองเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่';
    default:
      return err instanceof Error ? err.message : 'ไม่สามารถเข้าสู่ระบบได้ในขณะนี้';
  }
}

export default function AuthPage() {
  const router = useRouter();
  const {
    firebaseUser,
    authLoading,
    profileLoading,
    needsOnboarding,
    user,
    completeOnboarding,
    signOutUser,
  } = useSentinel();

  // Auth method state
  const [authMethod, setAuthMethod] = useState<AuthMethod>('google');
  const [emailMode, setEmailMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Phone OTP state
  const [phoneAuthInput, setPhoneAuthInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  // Onboarding state
  const [selectedRole, setSelectedRole] = useState<UserRole>('elderly');
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [phoneProfileInput, setPhoneProfileInput] = useState<string | null>(null);
  const [inviteCodeToJoin, setInviteCodeToJoin] = useState('');
  const [relationInput, setRelationInput] = useState('ลูกสาว');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const effectiveName = nameInput ?? firebaseUser?.displayName ?? '';
  const effectivePhone = phoneProfileInput ?? firebaseUser?.phoneNumber ?? '';

  useEffect(() => {
    if (!authLoading && !profileLoading && firebaseUser && user && !needsOnboarding) {
      router.replace('/home');
    }
  }, [authLoading, profileLoading, firebaseUser, user, needsOnboarding, router]);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // Ignore cleanup errors
        }
        recaptchaRef.current = null;
      }
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const auth = getFirebaseAuth();
      await signInWithPopup(auth, createGoogleProvider());
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) {
      setErrorMsg('กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน');
      return;
    }
    setErrorMsg('');
    setBusy(true);
    try {
      const auth = getFirebaseAuth();
      if (emailMode === 'register') {
        await createUserWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      } else {
        await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneAuthInput.trim()) {
      setErrorMsg('กรุณากรอกหมายเลขโทรศัพท์');
      return;
    }
    setErrorMsg('');
    setBusy(true);
    try {
      const auth = getFirebaseAuth();
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }
      const formatted = formatThaiPhoneE164(phoneAuthInput);
      const confirmation = await signInWithPhoneNumber(auth, formatted, recaptchaRef.current);
      setConfirmationResult(confirmation);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // Ignore
        }
        recaptchaRef.current = null;
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !otpCode.trim()) {
      setErrorMsg('กรุณากรอกรหัส OTP 6 หลัก');
      return;
    }
    setErrorMsg('');
    setBusy(true);
    try {
      await confirmationResult.confirm(otpCode.trim());
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveName.trim()) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุลของคุณ');
      return;
    }
    setErrorMsg('');
    setBusy(true);
    try {
      await completeOnboarding({
        name: effectiveName.trim(),
        phone: effectivePhone.trim(),
        role: selectedRole,
        inviteCodeToJoin: selectedRole === 'family' ? inviteCodeToJoin.trim() : undefined,
        relation: selectedRole === 'family' ? relationInput.trim() : undefined,
      });
      router.push('/home');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-light-background flex flex-col items-center justify-center p-6 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-light-primary" aria-hidden="true" />
        <p className="font-title text-lg text-light-primary">กำลังโหลดข้อมูลบัญชี...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-background text-light-on-background">
      <div className="max-w-[430px] lg:max-w-4xl mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="ย้อนกลับ"
            className="w-12 h-12 rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container-low transition-colors"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-light-primary" aria-hidden="true" />
            <span className="font-headline text-xl font-bold text-light-primary">
              SENTINEL
            </span>
          </div>
          <div className="w-12" />
        </header>

        {/* Onboarding view when signed in with Firebase Auth but no Firestore profile yet */}
        {firebaseUser && needsOnboarding ? (
          <motion.main
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto w-full bg-light-surface rounded-3xl p-6 border border-light-outline-variant shadow-sm flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-2xl font-bold text-light-primary">
                ตั้งค่าโปรไฟล์เริ่มต้น
              </h1>
              <p className="font-body text-base text-light-on-surface-variant">
                เลือกบทบาทของคุณเพื่อเตรียมหน้าจอและสิทธิ์ความปลอดภัยที่เหมาะสม
              </p>
            </div>

            <form onSubmit={handleOnboardingSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <span className="font-label text-base font-semibold text-light-on-surface">
                  บทบาทผู้ใช้งาน
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ROLES.map((role) => {
                    const Icon = role.icon;
                    const active = selectedRole === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setSelectedRole(role.id)}
                        className={`p-4 rounded-2xl text-left flex flex-col gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary border-2 border-light-primary shadow-sm'
                            : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                          <span className="font-title text-lg font-semibold">{role.label}</span>
                        </div>
                        <p
                          className={`font-body text-sm ${
                            active ? 'text-light-on-primary-container' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {role.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-base font-semibold text-light-on-surface">
                  ชื่อ-นามสกุล (หรือชื่อที่เรียกในครอบครัว)
                </span>
                <input
                  type="text"
                  value={effectiveName}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="เช่น คุณสมศรี ใจดี"
                  className="min-h-14 px-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-body text-lg focus:outline-none focus:ring-2 focus:ring-light-secondary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-base font-semibold text-light-on-surface">
                  เบอร์โทรศัพท์ติดต่อ (สำหรับโทรด่วนในครอบครัว)
                </span>
                <input
                  type="tel"
                  value={effectivePhone}
                  onChange={(e) => setPhoneProfileInput(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="min-h-14 px-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-mono text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-light-secondary"
                />
              </label>

              {selectedRole === 'family' && (
                <div className="rounded-2xl bg-light-secondary-container/60 p-4 border border-light-outline-variant flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-light-primary">
                    <KeyRound className="w-5 h-5" aria-hidden="true" />
                    <span className="font-title text-base font-semibold">
                      เชื่อมบัญชีผู้สูงอายุทันที (ไม่บังคับ กรอกภายหลังได้)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-sm font-medium">รหัสเชิญ 6 หลัก</span>
                      <input
                        type="text"
                        maxLength={6}
                        value={inviteCodeToJoin}
                        onChange={(e) => setInviteCodeToJoin(e.target.value.toUpperCase())}
                        placeholder="เช่น A7K9M2"
                        className="min-h-[48px] px-3.5 rounded-xl bg-light-surface border border-light-outline font-mono text-base uppercase tracking-widest"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-sm font-medium">ความสัมพันธ์</span>
                      <input
                        type="text"
                        value={relationInput}
                        onChange={(e) => setRelationInput(e.target.value)}
                        placeholder="เช่น ลูกสาว / ลูกชาย"
                        className="min-h-[48px] px-3.5 rounded-xl bg-light-surface border border-light-outline font-body text-base"
                      />
                    </label>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-danger-container text-on-danger-container p-3.5 flex items-start gap-2 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body">{errorMsg}</p>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[56px] w-full px-6 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
                >
                  {busy && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
                  <span>บันทึกและเริ่มใช้งาน SENTINEL</span>
                </button>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="min-h-[44px] w-full rounded-xl text-sm font-label text-light-on-surface-variant hover:underline cursor-pointer"
                >
                  เปลี่ยนบัญชีอื่น / ออกจากระบบ
                </button>
              </div>
            </form>
          </motion.main>
        ) : (
          <main className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
            {/* Intro */}
            <div className="lg:col-span-5 flex flex-col gap-4 mb-6 lg:mb-0">
              <h1 className="font-headline text-[26px] font-bold text-light-primary leading-tight">
                เข้าสู่ระบบอย่างปลอดภัย
              </h1>
              <p className="font-body text-lg text-light-on-surface-variant leading-relaxed">
                เลือกวิธีเข้าสู่ระบบที่สะดวกสำหรับคุณหรือให้ลูกหลานช่วยตั้งค่าให้ได้ทันที
              </p>

              <div className="rounded-2xl bg-light-secondary-container text-light-on-secondary-container p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-base leading-relaxed">
                  ข้อมูลการสแกนและหลักฐานของคุณถูกเก็บแยกเป็นส่วนตัว ครอบครัวจะเห็นเฉพาะรายการที่คุณเปิดสิทธิ์หรือกดส่งเท่านั้น
                </p>
              </div>
            </div>

            {/* Auth Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 bg-light-surface rounded-3xl p-5 sm:p-6 border border-light-outline-variant shadow-sm flex flex-col gap-5"
            >
              {/* Method Switcher */}
              <div className="grid grid-cols-3 p-1 rounded-2xl bg-light-surface-container gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('google');
                    setErrorMsg('');
                  }}
                  className={`min-h-[46px] rounded-xl font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    authMethod === 'google'
                      ? 'bg-light-surface text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('phone');
                    setErrorMsg('');
                  }}
                  className={`min-h-[46px] rounded-xl font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    authMethod === 'phone'
                      ? 'bg-light-surface text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  เบอร์โทร OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('email');
                    setErrorMsg('');
                  }}
                  className={`min-h-[46px] rounded-xl font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    authMethod === 'email'
                      ? 'bg-light-surface text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  อีเมล
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-danger-container text-on-danger-container p-3.5 flex items-start gap-2 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body">{errorMsg}</p>
                </div>
              )}

              {/* 1. Google Sign-In */}
              {authMethod === 'google' && (
                <div className="flex flex-col gap-4 py-2">
                  <p className="font-body text-base text-light-on-surface-variant leading-relaxed">
                    แนะนำสำหรับผู้ใช้งานทั่วไปและลูกหลาน: แตะปุ่มด้านล่างเพื่อเข้าสู่ระบบด้วยบัญชี Google ได้ทันทีโดยไม่ต้องจำรหัสผ่าน
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleGoogleSignIn}
                    className="min-h-[56px] w-full px-6 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? (
                      <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogIn className="w-5 h-5" aria-hidden="true" />
                    )}
                    <span>เข้าสู่ระบบด้วยบัญชี Google</span>
                  </button>
                </div>
              )}

              {/* 2. Phone Authentication */}
              {authMethod === 'phone' && (
                <div className="flex flex-col gap-4">
                  {!confirmationResult ? (
                    <form onSubmit={handleSendPhoneOtp} className="flex flex-col gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-base font-semibold text-light-on-surface">
                          หมายเลขโทรศัพท์มือถือ
                        </span>
                        <div className="relative flex items-center">
                          <Phone
                            className="w-5 h-5 text-light-outline absolute left-4 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="tel"
                            inputMode="tel"
                            value={phoneAuthInput}
                            onChange={(e) => setPhoneAuthInput(e.target.value)}
                            placeholder="08X-XXX-XXXX"
                            className="w-full min-h-14 pl-12 pr-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-mono text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-light-secondary"
                          />
                        </div>
                        <span className="font-body text-sm text-light-on-surface-variant">
                          ระบบจะส่งรหัสยืนยัน (OTP) 6 หลักทาง SMS ไปยังเบอร์นี้
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={busy}
                        className="min-h-[56px] w-full px-6 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
                      >
                        {busy && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
                        <span>ส่งรหัส OTP ยืนยันตัวตน</span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyPhoneOtp} className="flex flex-col gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-base font-semibold text-light-on-surface">
                          กรอกรหัส OTP 6 หลักที่ได้รับทาง SMS
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          className="min-h-14 px-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-mono text-xl tracking-widest text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-light-secondary"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmationResult(null);
                            setOtpCode('');
                          }}
                          className="min-h-[48px] rounded-2xl bg-light-surface border border-light-outline font-label text-base font-semibold cursor-pointer"
                        >
                          กรอกเบอร์ใหม่
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                          <span>ยืนยัน OTP</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* 3. Email/Password Authentication */}
              {authMethod === 'email' && (
                <form onSubmit={handleEmailAuth} className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 p-1 rounded-xl bg-light-surface-container-low">
                    <button
                      type="button"
                      onClick={() => setEmailMode('login')}
                      className={`min-h-[40px] rounded-lg font-label text-sm font-semibold cursor-pointer ${
                        emailMode === 'login'
                          ? 'bg-light-surface text-light-primary shadow-xs'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      เข้าสู่ระบบ
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmailMode('register')}
                      className={`min-h-[40px] rounded-lg font-label text-sm font-semibold cursor-pointer ${
                        emailMode === 'register'
                          ? 'bg-light-surface text-light-primary shadow-xs'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      สมัครสมาชิกใหม่
                    </button>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-base font-semibold text-light-on-surface">
                      อีเมล
                    </span>
                    <div className="relative flex items-center">
                      <Mail
                        className="w-5 h-5 text-light-outline absolute left-4 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full min-h-14 pl-12 pr-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-body text-base focus:outline-none focus:ring-2 focus:ring-light-secondary"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-base font-semibold text-light-on-surface">
                      รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
                    </span>
                    <div className="relative flex items-center">
                      <Lock
                        className="w-5 h-5 text-light-outline absolute left-4 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••"
                        className="w-full min-h-14 pl-12 pr-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-body text-base focus:outline-none focus:ring-2 focus:ring-light-secondary"
                      />
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[56px] w-full px-6 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
                  >
                    {busy && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
                    <span>
                      {emailMode === 'register' ? 'สร้างบัญชีด้วยอีเมล' : 'เข้าสู่ระบบด้วยอีเมล'}
                    </span>
                  </button>
                </form>
              )}

              <div id="recaptcha-container" />
            </motion.div>
          </main>
        )}
      </div>
    </div>
  );
}
