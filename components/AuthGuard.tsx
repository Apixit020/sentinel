'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useSentinel } from '@/components/SentinelProvider';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { firebaseUser, authLoading, profileLoading, needsOnboarding, user } = useSentinel();

  useEffect(() => {
    if (authLoading || profileLoading) return;
    if (!firebaseUser || needsOnboarding) {
      router.replace('/auth');
    }
  }, [firebaseUser, authLoading, profileLoading, needsOnboarding, router]);

  if (authLoading || profileLoading || !firebaseUser || needsOnboarding || !user) {
    return (
      <div className="min-h-screen bg-light-background text-light-on-background flex flex-col items-center justify-center p-6 gap-4">
        <div className="w-16 h-16 rounded-2xl bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
          <ShieldCheck className="w-9 h-9" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-light-primary">
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          <span className="font-title text-lg font-semibold">กำลังตรวจสอบบัญชีผู้ใช้...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
