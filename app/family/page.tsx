'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Settings,
  ShieldCheck,
  AlertTriangle,
  UserPlus,
  Phone,
  Send,
  Copy,
  Check,
  Share2,
  X,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';
import { FamilyLink } from '@/lib/sentinel-types';

export default function FamilyConnectPage() {
  const {
    user,
    familyLinks,
    toggleFamilyAlert,
    joinFamilyByInviteCode,
    sendManualFamilyAlert,
    currentAnalysis,
    evidenceList,
  } = useSentinel();

  const isFamily = user?.role === 'family';

  const [copiedCode, setCopiedCode] = useState(false);

  // Send alert modal state (for elderly)
  const [notifyTarget, setNotifyTarget] = useState<FamilyLink | null>(null);
  const [sendingAlert, setSendingAlert] = useState(false);
  const [notifySent, setNotifySent] = useState(false);
  const [notifyError, setNotifyError] = useState('');

  // Join by invite code modal/form state (for family)
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [relationInput, setRelationInput] = useState('ลูกสาว');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  const handleCopyInviteCode = async () => {
    if (!user?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(user.inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShareInviteCode = async () => {
    if (!user?.inviteCode) return;
    const msg = `รหัสเชื่อมต่อครอบครัว SENTINEL ของ ${user.name} คือ: ${user.inviteCode}\nเข้าสู่ระบบแล้วเลือกบทบาท "ครอบครัว" เพื่อกรอกรหัสนี้ได้เลย`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'รหัสเชื่อมต่อครอบครัว SENTINEL',
          text: msg,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyInviteCode();
  };

  const handleConfirmSendAlert = async () => {
    if (!notifyTarget) return;
    setSendingAlert(true);
    setNotifyError('');
    try {
      const latestEvidence = evidenceList[0];
      await sendManualFamilyAlert(
        notifyTarget.familyUid,
        undefined,
        latestEvidence?.id || ''
      );
      setNotifySent(true);
    } catch (err) {
      setNotifyError(err instanceof Error ? err.message : 'ไม่สามารถส่งแจ้งเตือนได้');
    } finally {
      setSendingAlert(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');
    setJoining(true);
    try {
      await joinFamilyByInviteCode(inviteCodeInput, relationInput);
      setInviteCodeInput('');
      setJoinModalOpen(false);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อได้');
    } finally {
      setJoining(false);
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Users className="w-7 h-7 text-light-inverse-primary" aria-hidden="true" />
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            {isFamily ? 'จัดการเชื่อมบัญชีผู้สูงอายุ' : 'เชื่อมต่อครอบครัว'}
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
        {/* Consent Notice */}
        <div className="rounded-2xl bg-light-secondary-container text-light-on-secondary-container p-4 flex items-start gap-3 border border-light-outline-variant">
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-base">
            {isFamily
              ? 'คุณจะเห็นการแจ้งเตือนและหลักฐานเฉพาะเมื่อผู้สูงอายุเปิดสิทธิ์หรือกดส่งมาให้เท่านั้น'
              : 'ครอบครัวจะเห็นการแจ้งเตือนหรือสรุปเหตุการณ์เฉพาะเมื่อคุณเปิดสิทธิ์หรือกดยินยอมส่งเท่านั้น'}
          </p>
        </div>

        {/* Invite Code Card for Elderly, OR Connect Form CTA for Family */}
        {!isFamily ? (
          <section className="bg-light-surface rounded-3xl p-5 border border-light-outline-variant shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 text-light-primary">
              <KeyRound className="w-5 h-5 text-light-secondary" aria-hidden="true" />
              <h2 className="font-headline text-lg font-bold">
                รหัสเชิญครอบครัวของคุณ (6 หลัก)
              </h2>
            </div>
            <p className="font-body text-base text-light-on-surface-variant">
              ให้ลูกหลานสมัครบัญชีบทบาท &ldquo;ครอบครัว&rdquo; แล้วกรอกรหัสนี้เพื่อเชื่อมบัญชีกัน
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-light-surface-container-low p-4 border border-light-outline-variant">
              <span className="font-mono text-3xl font-bold tracking-[0.25em] text-light-primary">
                {user?.inviteCode || '------'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyInviteCode}
                  className="min-h-[44px] px-3.5 rounded-xl bg-light-surface border border-light-outline font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-4 h-4 text-safe" aria-hidden="true" />
                      <span>คัดลอกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>คัดลอก</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleShareInviteCode}
                  className="min-h-[44px] px-3.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>ส่งให้ลูกหลาน</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          <button
            type="button"
            onClick={() => setJoinModalOpen(true)}
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-light-primary-container cursor-pointer"
          >
            <UserPlus className="w-5 h-5" aria-hidden="true" />
            <span>เชื่อมบัญชีผู้สูงอายุด้วยรหัส 6 หลัก</span>
          </button>
        )}

        {/* Emergency Help Shortcut */}
        {!isFamily && (
          <Link
            href="/emergency"
            className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-danger text-on-danger font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 whitespace-nowrap"
          >
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            <span>ขอความช่วยเหลือฉุกเฉินทันที</span>
          </Link>
        )}

        {/* Linked Family Members */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-xl font-semibold text-light-primary">
              {isFamily ? 'ผู้สูงอายุที่เชื่อมต่อแล้ว' : 'บุคคลที่ไว้ใจ'} (
              <span className="tabular-nums">{familyLinks.length}</span> คน)
            </h2>
          </div>

          {familyLinks.length === 0 ? (
            <div className="bg-light-surface rounded-2xl p-6 border border-light-outline-variant text-center flex flex-col gap-2">
              <p className="font-title text-base font-semibold text-light-primary">
                {isFamily
                  ? 'ยังไม่มีผู้สูงอายุที่เชื่อมต่อ'
                  : 'ยังไม่มีสมาชิกครอบครัวที่เชื่อมต่อ'}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant">
                {isFamily
                  ? 'กดปุ่มด้านบนเพื่อกรอกรหัส 6 หลักจากเครื่องของผู้สูงอายุ'
                  : 'ส่งรหัสเชิญ 6 หลักด้านบนให้ลูกหลานเพื่อเชื่อมต่อบัญชีกัน'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {familyLinks.map((link) => {
                const displayName = isFamily ? link.elderlyName : link.familyName;
                const displayPhone = isFamily ? link.elderlyPhone : link.familyPhone;

                return (
                  <article
                    key={link.linkId}
                    className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <AvatarImage
                        variant={isFamily ? 'elderly' : 'daughter'}
                        alt={displayName}
                        className="w-14 h-14 rounded-full border border-light-outline-variant"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-title text-lg font-semibold text-light-on-surface truncate">
                          {displayName}
                        </h3>
                        <p className="font-body text-base text-light-on-surface-variant">
                          {link.relation}
                          {displayPhone ? (
                            <>
                              {' '}
                              · <span className="font-mono text-sm tabular-nums">{displayPhone}</span>
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    {!isFamily && (
                      <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant/60">
                        <label className="flex items-center justify-between gap-3 cursor-pointer">
                          <span className="font-body text-base text-light-on-surface">
                            แจ้งเตือนอัตโนมัติเมื่อบันทึกความเสี่ยงสูง
                          </span>
                          <input
                            type="checkbox"
                            checked={link.autoAlertHighRisk}
                            onChange={() => toggleFamilyAlert(link.linkId, 'autoAlertHighRisk')}
                            className="w-6 h-6 rounded text-light-secondary focus:ring-light-secondary shrink-0"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-3 cursor-pointer">
                          <span className="font-body text-base text-light-on-surface">
                            แจ้งเตือนเมื่อกดขอความช่วยเหลือฉุกเฉิน
                          </span>
                          <input
                            type="checkbox"
                            checked={link.autoAlertEmergency}
                            onChange={() => toggleFamilyAlert(link.linkId, 'autoAlertEmergency')}
                            className="w-6 h-6 rounded text-light-secondary focus:ring-light-secondary shrink-0"
                          />
                        </label>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      {displayPhone ? (
                        <a
                          href={`tel:${displayPhone.replace(/[^0-9+]/g, '')}`}
                          className="min-h-[48px] rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-light-primary-container whitespace-nowrap"
                        >
                          <Phone className="w-4 h-4" aria-hidden="true" />
                          <span>โทรหา</span>
                        </a>
                      ) : (
                        <span className="min-h-[48px] rounded-xl bg-light-surface-container text-light-outline font-label text-xs inline-flex items-center justify-center">
                          ไม่มีเบอร์โทร
                        </span>
                      )}

                      {!isFamily ? (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifyTarget(link);
                            setNotifySent(false);
                            setNotifyError('');
                          }}
                          className="min-h-[48px] rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>ส่งสรุปเหตุ</span>
                        </button>
                      ) : (
                        <Link
                          href="/evidence"
                          className="min-h-[48px] rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 whitespace-nowrap"
                        >
                          <span>ดูหลักฐาน</span>
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Notify Confirmation Modal (Real Firestore Alert) */}
      {notifyTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notify-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[380px] bg-light-surface rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
            <h3 id="notify-modal-title" className="font-headline text-xl font-bold text-light-primary">
              ยืนยันส่งสรุปเหตุการณ์
            </h3>
            <p className="font-body text-base text-light-on-surface-variant leading-relaxed">
              ต้องการส่งสรุปเหตุการณ์ล่าสุด ({currentAnalysis?.title || evidenceList[0]?.title || 'ขอให้ช่วยตรวจสอบข้อความ'}) ให้{' '}
              <strong>{notifyTarget.familyName}</strong> หรือไม่?
            </p>
            {notifyError && (
              <p className="rounded-xl bg-danger-container text-on-danger-container p-3 text-sm">
                {notifyError}
              </p>
            )}
            {notifySent && (
              <div className="rounded-xl bg-safe-container text-on-safe-container p-3.5 font-body text-base">
                ส่งแจ้งเตือนไปยังแดชบอร์ดของ {notifyTarget.familyName} เรียบร้อยแล้ว
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setNotifyTarget(null)}
                className="min-h-[48px] rounded-2xl bg-light-surface border border-light-outline font-label text-base font-semibold cursor-pointer"
              >
                ปิด
              </button>
              <button
                type="button"
                disabled={sendingAlert || notifySent}
                onClick={handleConfirmSendAlert}
                className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {sendingAlert && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{notifySent ? 'ส่งแล้ว' : 'ยินยอมและส่ง'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join Family by 6-digit Code Modal */}
      {joinModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-family-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleJoinSubmit}
            className="w-full max-w-[390px] bg-light-surface rounded-3xl p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 id="join-family-title" className="font-headline text-xl font-bold text-light-primary">
                เชื่อมบัญชีผู้สูงอายุ
              </h3>
              <button
                type="button"
                onClick={() => setJoinModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-sm font-semibold">รหัสเชิญ 6 หลัก (จากเครื่องผู้สูงอายุ)</span>
              <input
                type="text"
                maxLength={6}
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                placeholder="เช่น A7K9M2"
                className="min-h-[48px] px-3.5 rounded-xl border border-light-outline font-mono text-lg uppercase tracking-widest"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-sm font-semibold">ความสัมพันธ์ของคุณกับผู้สูงอายุ</span>
              <input
                type="text"
                value={relationInput}
                onChange={(e) => setRelationInput(e.target.value)}
                placeholder="เช่น ลูกสาว / ลูกชาย / หลาน"
                className="min-h-[48px] px-3.5 rounded-xl border border-light-outline font-body text-base"
              />
            </label>

            {joinError && <p className="text-sm text-danger font-medium">{joinError}</p>}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setJoinModalOpen(false)}
                className="min-h-[48px] rounded-2xl bg-light-surface border border-light-outline font-label text-base font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={joining}
                className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {joining && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>เชื่อมต่อ</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
