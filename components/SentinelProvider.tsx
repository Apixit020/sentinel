'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AnalysisResult,
  EvidenceItem,
  FamilyMember,
  INITIAL_EVIDENCE_ITEMS,
  INITIAL_FAMILY_MEMBERS,
  RISK_PRESETS,
  RiskLevel,
  ScanInputType,
  UserProfile,
  UserRole,
  UserSettings,
} from '@/lib/sentinel-types';

interface SentinelContextValue {
  user: UserProfile;
  setUserProfile: (patch: Partial<UserProfile>) => void;
  setUserRole: (role: UserRole) => void;
  evidenceList: EvidenceItem[];
  saveAnalysisToVault: (analysis: AnalysisResult) => EvidenceItem;
  getEvidenceById: (id: string) => EvidenceItem | undefined;
  currentAnalysis: AnalysisResult;
  setCurrentAnalysis: (result: AnalysisResult) => void;
  setPresetAnalysis: (level: RiskLevel, customText?: string, scanType?: ScanInputType) => void;
  familyMembers: FamilyMember[];
  toggleFamilyAlert: (id: string, field: 'autoAlertHighRisk' | 'autoAlertEmergency') => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'isPrimary' | 'avatarKey'>) => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

const DEFAULT_USER: UserProfile = {
  name: 'คุณสมศรี ใจดี',
  phone: '081-234-5678',
  role: 'elderly',
};

const DEFAULT_SETTINGS: UserSettings = {
  micOnlyOnPress: true,
  speechSpeed: 'slow',
  alwaysShowCaptions: true,
};

const DEFAULT_ANALYSIS: AnalysisResult = {
  ...RISK_PRESETS.danger,
  analyzedText:
    'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp',
  scanType: 'sms',
  analyzedAtDate: '07 ธ.ค. 2569',
  analyzedAtTime: '13:45 น.',
};

const STORAGE_KEY = 'sentinel_app_state_v1';

const SentinelContext = createContext<SentinelContextValue | null>(null);

export function SentinelProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>(INITIAL_EVIDENCE_ITEMS);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult>(DEFAULT_ANALYSIS);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(INITIAL_FAMILY_MEMBERS);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.user) setUser(parsed.user);
          if (Array.isArray(parsed.evidenceList) && parsed.evidenceList.length > 0) {
            setEvidenceList(parsed.evidenceList);
          }
          if (parsed.currentAnalysis) setCurrentAnalysis(parsed.currentAnalysis);
          if (Array.isArray(parsed.familyMembers) && parsed.familyMembers.length > 0) {
            setFamilyMembers(parsed.familyMembers);
          }
          if (parsed.settings) setSettings(parsed.settings);
        }
      } catch {
        // Ignore corrupted local storage
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, evidenceList, currentAnalysis, familyMembers, settings })
      );
    } catch {
      // Ignore quota errors
    }
  }, [user, evidenceList, currentAnalysis, familyMembers, settings, hydrated]);

  const setUserProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  };

  const setUserRole = (role: UserRole) => {
    setUser((prev) => ({ ...prev, role }));
  };

  const setPresetAnalysis = (
    level: RiskLevel,
    customText?: string,
    scanType: ScanInputType = 'sms'
  ) => {
    const preset = RISK_PRESETS[level];
    const defaultText =
      level === 'danger'
        ? 'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp'
        : level === 'caution'
          ? 'โทรจากเบอร์ 02-098-4412 แจ้งว่ามีพัสดุตกค้าง ให้แอดไลน์เพื่อยืนยันค่าธรรมเนียม 35 บาท'
          : 'โรงพยาบาลรามาธิบดี: แจ้งเตือนนัดตรวจสุขภาพคุณสมศรี ใจดี วันที่ 12 ธ.ค. 2569 เวลา 09:00 น. อาคาร 1 ชั้น 2';

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    setCurrentAnalysis({
      ...preset,
      analyzedText: customText?.trim() ? customText : defaultText,
      scanType,
      analyzedAtDate: '07 ธ.ค. 2569',
      analyzedAtTime: `${hh}:${mm} น.`,
    });
  };

  const saveAnalysisToVault = (analysis: AnalysisResult): EvidenceItem => {
    const num = String(evidenceList.length + 1).padStart(2, '0');
    const id = `EV-2569-1207-${num}`;
    const shortCode = `EV-1207-${num}`;

    const summaryLine = analysis.detectedLink
      ? `ลิงก์: ${analysis.detectedLink.replace(/^https?:\/\//, '')}`
      : analysis.senderOrSource
        ? `แหล่งที่มา: ${analysis.senderOrSource}`
        : 'ข้อความที่ตรวจสอบ';

    const newItem: EvidenceItem = {
      id,
      shortCode,
      title: analysis.title,
      summaryLine,
      level: analysis.level,
      dateLabel: analysis.analyzedAtDate,
      timeLabel: analysis.analyzedAtTime,
      originalText: analysis.analyzedText,
      senderOrSource: analysis.senderOrSource,
      detectedLink: analysis.detectedLink,
      scanType: analysis.scanType,
      headline: analysis.headline,
      note: analysis.note,
      reasons: analysis.reasons,
    };

    setEvidenceList((prev) => [newItem, ...prev]);
    return newItem;
  };

  const getEvidenceById = (id: string) => {
    return evidenceList.find((item) => item.id === id || item.shortCode === id);
  };

  const toggleFamilyAlert = (id: string, field: 'autoAlertHighRisk' | 'autoAlertEmergency') => {
    setFamilyMembers((prev) =>
      prev.map((member) =>
        member.id === id ? { ...member, [field]: !member[field] } : member
      )
    );
  };

  const addFamilyMember = (member: Omit<FamilyMember, 'id' | 'isPrimary' | 'avatarKey'>) => {
    const newMember: FamilyMember = {
      ...member,
      id: `fam-${Date.now()}`,
      isPrimary: false,
      avatarKey: 'custom',
    };
    setFamilyMembers((prev) => [...prev, newMember]);
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <SentinelContext.Provider
      value={{
        user,
        setUserProfile,
        setUserRole,
        evidenceList,
        saveAnalysisToVault,
        getEvidenceById,
        currentAnalysis,
        setCurrentAnalysis,
        setPresetAnalysis,
        familyMembers,
        toggleFamilyAlert,
        addFamilyMember,
        settings,
        updateSettings,
      }}
    >
      {children}
    </SentinelContext.Provider>
  );
}

export function useSentinel() {
  const ctx = useContext(SentinelContext);
  if (!ctx) {
    throw new Error('useSentinel must be used inside SentinelProvider');
  }
  return ctx;
}
