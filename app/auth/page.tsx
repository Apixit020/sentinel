'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ShieldCheck,
  UserCheck,
  Users,
  Shield,
  Phone,
  Lock,
  LogIn,
} from 'lucide-react';
import { useSentinel } from '@/components/SentinelProvider';
import { UserRole } from '@/lib/sentinel-types';

const ROLES: Array<{ id: UserRole; label: string; icon: typeof UserCheck }> = [
  { id: 'elderly', label: 'ผู้สูงอายุ', icon: UserCheck },
  { id: 'family', label: 'ครอบครัว', icon: Users },
  { id: 'admin', label: 'ผู้ดูแลระบบ', icon: Shield },
];

export default function AuthPage() {
  const router = useRouter();
  const { user, setUserProfile } = useSentinel();

  const [selectedRole, setSelectedRole] = useState<UserRole>(user.role);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [nameInput, setNameInput] = useState(user.name);
  const [phoneInput, setPhoneInput] = useState(user.phone);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phoneInput.trim();
    if (!cleanPhone) {
      setErrorMsg('กรุณากรอกหมายเลขโทรศัพท์เพื่อดำเนินการต่อ');
      return;
    }
    setErrorMsg('');
    setUserProfile({
      role: selectedRole,
      phone: cleanPhone,
      name: authTab === 'register' && nameInput.trim() ? nameInput.trim() : user.name,
    });
    router.push('/home');
  };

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

        <main className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
          {/* Intro & Role Selection */}
          <div className="lg:col-span-5 flex flex-col gap-5 mb-6 lg:mb-0">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-[26px] font-bold text-light-primary leading-tight">
                เข้าสู่ระบบอย่างปลอดภัย
              </h1>
              <p className="font-body text-lg text-light-on-surface-variant">
                เลือกบทบาทผู้ใช้งานและกรอกเบอร์โทรศัพท์
              </p>
            </div>

            <section className="flex flex-col gap-2.5" aria-label="เลือกบทบาทผู้ใช้งาน">
              <span className="font-label text-base font-semibold text-light-on-surface">
                ฉันคือ
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  const active = selectedRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRole(role.id)}
                      className={`min-h-[78px] p-2.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-2 border-light-primary shadow-sm'
                          : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                      }`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                      <span className="font-label text-sm font-medium">{role.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col gap-4"
          >
            {/* Segmented Control */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-light-surface-container">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`min-h-[44px] rounded-xl font-label text-base font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authTab === 'login'
                    ? 'bg-light-surface text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`min-h-[44px] rounded-xl font-label text-base font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authTab === 'register'
                    ? 'bg-light-surface text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                ลงทะเบียนใหม่
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="bg-light-surface rounded-2xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-5"
            >
              {authTab === 'register' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-base font-semibold text-light-on-surface">
                    ชื่อ-นามสกุล
                  </span>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="เช่น คุณสมศรี ใจดี"
                    className="min-h-14 px-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-body text-lg focus:outline-none focus:ring-2 focus:ring-light-secondary"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-base font-semibold text-light-on-surface">
                  หมายเลขโทรศัพท์
                </span>
                <div className="relative flex items-center">
                  <Phone
                    className="w-5 h-5 text-light-outline absolute left-4 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full min-h-14 pl-12 pr-4 rounded-2xl bg-light-surface border border-light-outline text-light-on-surface font-mono text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-light-secondary"
                  />
                </div>
                <span className="font-body text-base text-light-on-surface-variant">
                  ใช้รับรหัสยืนยันตัวตนแบบครั้งเดียว (OTP)
                </span>
              </label>

              {errorMsg && (
                <p role="alert" className="text-sm font-medium text-danger bg-danger-container text-on-danger-container px-4 py-2.5 rounded-xl">
                  {errorMsg}
                </p>
              )}

              <div className="rounded-2xl bg-light-secondary-container text-light-on-secondary-container p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-base leading-relaxed">
                  ข้อมูลส่วนตัวถูกเข้ารหัส และจะไม่เปิดเผยให้ครอบครัวเห็นหากคุณยังไม่อนุญาต
                </p>
              </div>

              <button
                type="submit"
                className="min-h-[56px] w-full px-6 py-3 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {authTab === 'register'
                    ? 'สร้างบัญชีผู้ใช้งาน'
                    : 'เข้าสู่ระบบและยืนยันตัวตน'}
                </span>
                <LogIn className="w-5 h-5" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
