'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { useSentinel } from '@/components/SentinelProvider';

export default function SplashPage() {
  const { firebaseUser, user, authLoading } = useSentinel();
  const isReadySignedIn = !authLoading && Boolean(firebaseUser && user);

  return (
    <div className="min-h-screen bg-light-primary text-light-on-primary flex flex-col">
      <div className="w-full max-w-[430px] lg:max-w-4xl mx-auto px-6 py-8 flex-1 flex flex-col justify-between">
        <header className="flex items-center justify-between">
          <span className="font-headline text-lg font-bold text-light-inverse-primary">
            SENTINEL
          </span>
          <span className="font-body text-sm text-light-on-primary-container">
            สายด่วน 1441
          </span>
        </header>

        <main className="my-auto py-8 flex flex-col items-center text-center gap-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <div className="w-24 h-24 rounded-3xl bg-light-secondary flex items-center justify-center shadow-lg border-2 border-light-inverse-primary">
              <Lock className="w-12 h-12 text-light-on-secondary" strokeWidth={2.2} aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-2.5 max-w-md">
              <h1 className="font-display text-[36px] lg:text-[44px] font-bold leading-tight text-light-on-primary">
                SENTINEL
              </h1>
              <p className="font-title text-xl lg:text-2xl font-semibold text-light-inverse-primary text-balance">
                ช่วยตรวจข้อความและลิงก์หลอกลวง
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-light-primary-container text-light-on-primary">
              <ShieldCheck className="w-5 h-5 text-light-inverse-primary shrink-0" aria-hidden="true" />
              <span className="font-body text-base">
                ไม่อ่านแชตอัตโนมัติ · ปลอดภัย
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-sm pt-2"
          >
            <Link
              href={isReadySignedIn ? '/home' : '/auth'}
              className="min-h-[64px] w-full px-6 py-4 rounded-2xl bg-light-secondary text-light-on-secondary font-label text-xl font-semibold inline-flex items-center justify-center gap-2.5 shadow-md hover:bg-light-tertiary transition-colors whitespace-nowrap"
            >
              <span>{isReadySignedIn ? 'เข้าหน้าหลัก' : 'เริ่มใช้งาน'}</span>
              <ArrowRight className="w-6 h-6" aria-hidden="true" />
            </Link>
          </motion.div>
        </main>

        <footer className="text-center">
          <p className="font-body text-sm text-light-on-primary-container/80">
            ผู้ช่วยดูแลความปลอดภัยสำหรับผู้สูงอายุและครอบครัว
          </p>
        </footer>
      </div>
    </div>
  );
}
