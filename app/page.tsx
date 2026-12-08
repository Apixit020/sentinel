'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ShieldCheck, Volume2, ArrowRight, Lock, Users } from 'lucide-react';
import { useSentinel } from '@/components/SentinelProvider';

export default function SplashPage() {
  const { firebaseUser, user, authLoading } = useSentinel();
  const isReadySignedIn = !authLoading && Boolean(firebaseUser && user);

  return (
    <div className="min-h-screen bg-light-primary text-light-on-primary flex flex-col">
      <div className="w-full max-w-[430px] lg:max-w-5xl mx-auto px-6 py-6 flex-1 flex flex-col justify-between">
        {/* Top Row */}
        <header className="pt-2 flex items-center justify-between">
          <span className="font-label text-sm text-light-on-primary-container">
            เวอร์ชันทดลองใช้จริง (Beta) · สำหรับผู้สูงอายุและครอบครัว
          </span>
          <span className="font-mono text-sm text-light-inverse-primary tabular-nums">
            v1.0 Beta
          </span>
        </header>

        {/* Main Hero */}
        <main className="my-auto py-8 lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left gap-5"
          >
            <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-2xl bg-light-secondary flex items-center justify-center shadow-lg border-2 border-light-inverse-primary">
              <Lock className="w-12 h-12 lg:w-14 lg:h-14 text-light-on-secondary" strokeWidth={2.2} aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="font-display text-[32px] lg:text-[44px] font-bold leading-tight tracking-tight text-light-on-primary">
                SENTINEL
              </h1>
              <p className="font-title text-lg lg:text-2xl font-semibold text-light-inverse-primary text-balance">
                ผู้ช่วยดูแลความปลอดภัยออนไลน์สำหรับผู้สูงอายุ
              </p>
              <p className="font-body text-base lg:text-lg text-light-on-primary-container max-w-prose leading-relaxed">
                ช่วยตรวจจับข้อความ ลิงก์ และภาพสลิปน่าสงสัยด้วย AI เก็บหลักฐานอย่างเป็นระบบ
                และแจ้งเตือนครอบครัวที่ไว้ใจได้แบบเรียลไทม์
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 mt-8 lg:mt-0 flex flex-col gap-5"
          >
            <div className="w-full rounded-2xl bg-light-primary-container p-5 flex flex-col gap-3.5 text-left">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-light-inverse-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-body text-base text-light-on-primary leading-relaxed">
                  ไม่อ่านแชตหรือสายโทรโดยอัตโนมัติ ตรวจเฉพาะสิ่งที่คุณเลือกส่งเท่านั้น
                </span>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-6 h-6 text-light-inverse-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-body text-base text-light-on-primary leading-relaxed">
                  เชื่อมต่อบัญชีผู้สูงอายุและครอบครัวด้วยรหัสเชิญ 6 หลัก พร้อมสิทธิ์ควบคุมความเป็นส่วนตัว
                </span>
              </div>
              <div className="flex items-start gap-3">
                <Volume2 className="w-6 h-6 text-light-inverse-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-body text-base text-light-on-primary leading-relaxed">
                  รองรับสั่งงานและอ่านออกเสียงภาษาไทย ช้า ชัดเจน
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Link
                href={isReadySignedIn ? '/home' : '/auth'}
                className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-md hover:bg-light-tertiary transition-colors whitespace-nowrap"
              >
                <span>
                  {isReadySignedIn ? 'เข้าสู่หน้าหลักของคุณ' : 'เข้าสู่ระบบ / เริ่มต้นใช้งาน'}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </main>

        <footer className="pt-4 text-center lg:text-left">
          <p className="font-body text-xs text-light-on-primary-container/80">
            Smart Elderly Network Threat Intelligence · สายด่วนตำรวจไซเบอร์ 1441
          </p>
        </footer>
      </div>
    </div>
  );
}
