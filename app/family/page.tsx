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
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarImage } from '@/components/SentinelMedia';
import { useSentinel } from '@/components/SentinelProvider';

export default function FamilyConnectPage() {
  const { familyMembers, toggleFamilyAlert, addFamilyMember } = useSentinel();

  const [notifyTarget, setNotifyTarget] = useState<string | null>(null);
  const [notifySent, setNotifySent] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('หลาน');
  const [newPhone, setNewPhone] = useState('');
  const [addError, setAddError] = useState('');

  const openNotifyModal = (name: string) => {
    setNotifyTarget(name);
    setNotifySent(false);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      setAddError('กรุณากรอกชื่อและเบอร์โทรศัพท์ให้ครบถ้วน');
      return;
    }
    setAddError('');
    addFamilyMember({
      name: newName.trim(),
      relation: newRelation.trim() || 'ญาติ',
      phone: newPhone.trim(),
      autoAlertHighRisk: true,
      autoAlertEmergency: true,
    });
    setNewName('');
    setNewPhone('');
    setAddModalOpen(false);
  };

  return (
    <AppShell>
      {/* Header */}
      <header className="bg-light-primary text-light-on-primary px-4 lg:px-6 py-4 lg:rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Users className="w-7 h-7 text-light-inverse-primary" aria-hidden="true" />
          <h1 className="font-headline text-xl font-bold text-light-on-primary">
            เชื่อมต่อครอบครัว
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
            ครอบครัวจะเห็นการแจ้งเตือนหรือสรุปเหตุการณ์เฉพาะเมื่อคุณเปิดสิทธิ์หรือกดยินยอมส่งเท่านั้น
          </p>
        </div>

        {/* Emergency Help Shortcut */}
        <Link
          href="/emergency"
          className="min-h-[56px] w-full px-6 py-3.5 rounded-2xl bg-danger text-on-danger font-label text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 whitespace-nowrap"
        >
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          <span>ขอความช่วยเหลือฉุกเฉินทันที</span>
        </Link>

        {/* Trusted Family Members */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-xl font-semibold text-light-primary">
              บุคคลที่ไว้ใจ (<span className="tabular-nums">{familyMembers.length}</span> คน)
            </h2>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="min-h-[44px] px-3.5 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>เพิ่มรายชื่อ</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {familyMembers.map((member, index) => {
              const toggleField = index === 0 ? 'autoAlertHighRisk' : 'autoAlertEmergency';
              const isChecked =
                toggleField === 'autoAlertHighRisk'
                  ? member.autoAlertHighRisk
                  : member.autoAlertEmergency;

              return (
                <article
                  key={member.id}
                  className="bg-light-surface rounded-2xl p-4 border border-light-outline-variant shadow-sm flex flex-col gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <AvatarImage
                      variant={member.avatarKey}
                      alt={member.name}
                      className="w-14 h-14 rounded-full border border-light-outline-variant"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-title text-lg font-semibold text-light-on-surface truncate">
                          {member.name}
                        </h3>
                        {member.isPrimary && (
                          <span className="px-2 py-0.5 rounded-lg bg-safe-container text-on-safe-container font-label text-xs font-semibold whitespace-nowrap">
                            ผู้ดูแลหลัก
                          </span>
                        )}
                      </div>
                      <p className="font-body text-base text-light-on-surface-variant">
                        {member.relation} ·{' '}
                        <span className="font-mono text-sm tabular-nums">{member.phone}</span>
                      </p>
                    </div>
                  </div>

                  <label className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant/60 cursor-pointer">
                    <span className="font-body text-base text-light-on-surface">
                      {index === 0
                        ? 'แจ้งเตือนอัตโนมัติเมื่อพบความเสี่ยงสูง'
                        : 'แจ้งเตือนเมื่อกดขอความช่วยเหลือฉุกเฉิน'}
                    </span>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleFamilyAlert(member.id, toggleField)}
                      aria-label={`เปิดแจ้งเตือนให้ ${member.name}`}
                      className="w-6 h-6 rounded text-light-secondary focus:ring-light-secondary shrink-0"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={`tel:${member.phone.replace(/[^0-9]/g, '')}`}
                      className="min-h-[48px] rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-light-primary-container whitespace-nowrap"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span>โทรหา</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => openNotifyModal(member.name)}
                      className="min-h-[48px] rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>ส่งสรุปเหตุ</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Notify Confirmation Modal */}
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
              ต้องการส่งสรุปเหตุการณ์ความเสี่ยงล่าสุดให้ {notifyTarget} หรือไม่?
            </p>
            {notifySent && (
              <div className="rounded-xl bg-safe-container text-on-safe-container p-3.5 font-body text-base">
                จำลองการส่งแจ้งเตือนให้ {notifyTarget} เรียบร้อยแล้ว (โหมดสาธิต)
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
                onClick={() => setNotifySent(true)}
                className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold cursor-pointer"
              >
                ยินยอมและส่ง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Family Member Modal */}
      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-family-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddMember}
            className="w-full max-w-[390px] bg-light-surface rounded-3xl p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 id="add-family-title" className="font-headline text-xl font-bold text-light-primary">
                เพิ่มบุคคลที่ไว้ใจ
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-sm font-semibold">ชื่อ-นามสกุล</span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="เช่น น.ส. มานี ใจดี"
                className="min-h-[48px] px-3.5 rounded-xl border border-light-outline font-body text-base"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-sm font-semibold">ความสัมพันธ์</span>
              <input
                type="text"
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value)}
                placeholder="เช่น หลานสาว / น้องชาย"
                className="min-h-[48px] px-3.5 rounded-xl border border-light-outline font-body text-base"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-sm font-semibold">หมายเลขโทรศัพท์</span>
              <input
                type="tel"
                inputMode="numeric"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="min-h-[48px] px-3.5 rounded-xl border border-light-outline font-mono text-base tabular-nums"
              />
            </label>

            {addError && (
              <p className="text-sm text-danger font-medium">{addError}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="min-h-[48px] rounded-2xl bg-light-surface border border-light-outline font-label text-base font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="min-h-[48px] rounded-2xl bg-light-primary text-light-on-primary font-label text-base font-semibold cursor-pointer"
              >
                บันทึกรายชื่อ
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
