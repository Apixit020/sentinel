'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb, isFirebaseConfigured } from '@/lib/firebase/client';
import { formatThaiDateTime } from '@/lib/date-th';
import {
  AnalysisResult,
  DEFAULT_USER_SETTINGS,
  EvidenceItem,
  FamilyAlert,
  FamilyLink,
  FeedbackRating,
  RiskLevel,
  UserProfile,
  UserRole,
  UserSettings,
} from '@/lib/sentinel-types';

interface OnboardingInput {
  name: string;
  phone: string;
  role: UserRole;
  inviteCodeToJoin?: string;
  relation?: string;
}

interface SentinelContextValue {
  firebaseUser: User | null;
  authLoading: boolean;
  profileLoading: boolean;
  needsOnboarding: boolean;
  user: UserProfile | null;
  completeOnboarding: (input: OnboardingInput) => Promise<void>;
  setUserProfile: (patch: Partial<Pick<UserProfile, 'name' | 'phone' | 'role'>>) => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;

  evidenceList: EvidenceItem[];
  saveAnalysisToVault: (
    analysis: AnalysisResult,
    shareWithFamily?: boolean
  ) => Promise<EvidenceItem>;
  toggleEvidenceShare: (evidenceId: string, shared: boolean) => Promise<void>;
  getEvidenceById: (id: string) => EvidenceItem | undefined;

  currentAnalysis: AnalysisResult | null;
  setCurrentAnalysis: (result: AnalysisResult | null) => void;

  familyLinks: FamilyLink[];
  familyAlerts: FamilyAlert[];
  unreadAlertCount: number;
  joinFamilyByInviteCode: (code: string, relation: string) => Promise<void>;
  toggleFamilyAlert: (
    linkId: string,
    field: 'autoAlertHighRisk' | 'autoAlertEmergency'
  ) => Promise<void>;
  sendManualFamilyAlert: (
    familyUid: string,
    summary?: string,
    evidenceId?: string
  ) => Promise<void>;
  sendEmergencyAlertToFamily: () => Promise<number>;
  markAlertRead: (alertId: string) => Promise<void>;
  submitFeedback: (
    rating: FeedbackRating,
    comment: string,
    analysisTitle: string,
    level: RiskLevel
  ) => Promise<void>;
}

const SESSION_ANALYSIS_KEY = 'sentinel_current_analysis_v2';

const SentinelContext = createContext<SentinelContextValue | null>(null);

function generateInviteCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function SentinelProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(() => isFirebaseConfigured());
  const [loadedProfileUid, setLoadedProfileUid] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([]);
  const [familyLinks, setFamilyLinks] = useState<FamilyLink[]>([]);
  const [familyAlerts, setFamilyAlerts] = useState<FamilyAlert[]>([]);
  const [currentAnalysis, setCurrentAnalysisState] = useState<AnalysisResult | null>(null);

  const profileLoading = Boolean(firebaseUser) && loadedProfileUid !== firebaseUser?.uid;

  // Restore currentAnalysis from sessionStorage asynchronously to avoid hydration mismatch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem(SESSION_ANALYSIS_KEY);
        if (saved) {
          setCurrentAnalysisState(JSON.parse(saved));
        }
      } catch {
        // Ignore sessionStorage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setCurrentAnalysis = useCallback((result: AnalysisResult | null) => {
    setCurrentAnalysisState(result);
    try {
      if (result) {
        sessionStorage.setItem(SESSION_ANALYSIS_KEY, JSON.stringify(result));
      } else {
        sessionStorage.removeItem(SESSION_ANALYSIS_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }

    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthLoading(false);
      if (!fbUser) {
        setUser(null);
        setLoadedProfileUid(null);
        setNeedsOnboarding(false);
        setEvidenceList([]);
        setFamilyLinks([]);
        setFamilyAlerts([]);
      }
    });
    return () => unsub();
  }, []);

  // Listen to user profile doc in Firestore
  useEffect(() => {
    if (!firebaseUser || !isFirebaseConfigured()) return;

    const db = getFirebaseDb();
    const userRef = doc(db, 'users', firebaseUser.uid);

    const unsub = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUser({
            uid: firebaseUser.uid,
            name: String(data.name || firebaseUser.displayName || 'ผู้ใช้งาน SENTINEL'),
            email: String(data.email || firebaseUser.email || ''),
            phone: String(data.phone || firebaseUser.phoneNumber || ''),
            role: data.role === 'family' ? 'family' : 'elderly',
            inviteCode: String(data.inviteCode || ''),
            settings: {
              ...DEFAULT_USER_SETTINGS,
              ...(data.settings || {}),
            },
            onboardingCompleted: true,
          });
          setNeedsOnboarding(false);
        } else {
          setUser(null);
          setNeedsOnboarding(true);
        }
        setLoadedProfileUid(firebaseUser.uid);
      },
      (err) => {
        console.error('Failed to subscribe to user profile:', err);
        setLoadedProfileUid(firebaseUser.uid);
      }
    );

    return () => unsub();
  }, [firebaseUser]);

  // Listen to family_links for current user
  useEffect(() => {
    if (!firebaseUser || !user || !isFirebaseConfigured()) return;

    const db = getFirebaseDb();
    const field = user.role === 'elderly' ? 'elderlyUid' : 'familyUid';
    const q = query(
      collection(db, 'family_links'),
      where(field, '==', firebaseUser.uid),
      where('status', '==', 'active')
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const links: FamilyLink[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            linkId: d.id,
            elderlyUid: String(data.elderlyUid || ''),
            elderlyName: String(data.elderlyName || 'ผู้สูงอายุ'),
            elderlyPhone: String(data.elderlyPhone || ''),
            familyUid: String(data.familyUid || ''),
            familyName: String(data.familyName || 'สมาชิกครอบครัว'),
            familyPhone: String(data.familyPhone || ''),
            relation: String(data.relation || 'ครอบครัว'),
            autoAlertHighRisk: Boolean(data.autoAlertHighRisk),
            autoAlertEmergency: Boolean(data.autoAlertEmergency),
            status: data.status === 'revoked' ? 'revoked' : 'active',
          };
        });
        setFamilyLinks(links);
      },
      (err) => {
        console.error('Failed to subscribe to family_links:', err);
      }
    );

    return () => unsub();
  }, [firebaseUser, user]);

  // Listen to evidence items (for elderly: own evidence; for family: shared evidence from linked elderly)
  useEffect(() => {
    if (!firebaseUser || !user || !isFirebaseConfigured()) return;

    const db = getFirebaseDb();
    const unsubs: Unsubscribe[] = [];

    const mapEvidenceDoc = (d: { id: string; data: () => Record<string, unknown> }): EvidenceItem => {
      const data = d.data();
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: d.id,
        shortCode: String(data.shortCode || d.id.slice(0, 10)),
        ownerUid: String(data.ownerUid || ''),
        ownerName: String(data.ownerName || ''),
        title: String(data.title || 'หลักฐาน'),
        summaryLine: String(data.summaryLine || ''),
        level:
          data.level === 'danger' || data.level === 'caution' || data.level === 'safe'
            ? data.level
            : 'caution',
        dateLabel: String(data.dateLabel || ''),
        timeLabel: String(data.timeLabel || ''),
        originalText: String(data.originalText || ''),
        senderOrSource: String(data.senderOrSource || 'ไม่ระบุผู้ส่ง'),
        detectedLink: data.detectedLink ? String(data.detectedLink) : undefined,
        scanType:
          data.scanType === 'sms' ||
          data.scanType === 'link' ||
          data.scanType === 'phone' ||
          data.scanType === 'image'
            ? data.scanType
            : 'sms',
        headline: String(data.headline || ''),
        note: String(data.note || ''),
        reasons: Array.isArray(data.reasons) ? data.reasons.map(String) : [],
        sharedWithFamily: Boolean(data.sharedWithFamily),
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    };

    if (user.role === 'elderly') {
      const q = query(
        collection(db, 'evidence'),
        where('ownerUid', '==', firebaseUser.uid),
        orderBy('createdAt', 'desc')
      );
      unsubs.push(
        onSnapshot(
          q,
          (snap) => {
            setEvidenceList(snap.docs.map(mapEvidenceDoc));
          },
          (err) => {
            console.error('Failed to subscribe to elderly evidence:', err);
          }
        )
      );
    } else if (familyLinks.length > 0) {
      const itemsByElderly = new Map<string, EvidenceItem[]>();
      familyLinks.forEach((link) => {
        const q = query(
          collection(db, 'evidence'),
          where('ownerUid', '==', link.elderlyUid),
          where('sharedWithFamily', '==', true),
          orderBy('createdAt', 'desc')
        );
        unsubs.push(
          onSnapshot(
            q,
            (snap) => {
              itemsByElderly.set(link.elderlyUid, snap.docs.map(mapEvidenceDoc));
              const merged = Array.from(itemsByElderly.values())
                .flat()
                .sort((a, b) => b.createdAtMs - a.createdAtMs);
              setEvidenceList(merged);
            },
            (err) => {
              console.error('Failed to subscribe to shared family evidence:', err);
            }
          )
        );
      });
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [firebaseUser, user, familyLinks]);

  // Listen to family_alerts
  useEffect(() => {
    if (!firebaseUser || !user || user.role !== 'family' || !isFirebaseConfigured()) return;

    const db = getFirebaseDb();

    const q = query(
      collection(db, 'family_alerts'),
      where('familyUid', '==', firebaseUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const alerts: FamilyAlert[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            elderlyUid: String(data.elderlyUid || ''),
            elderlyName: String(data.elderlyName || 'ผู้สูงอายุ'),
            familyUid: String(data.familyUid || ''),
            type:
              data.type === 'emergency' || data.type === 'high_risk' || data.type === 'manual_share'
                ? data.type
                : 'manual_share',
            evidenceId: String(data.evidenceId || ''),
            title: String(data.title || 'การแจ้งเตือนจากผู้สูงอายุ'),
            summary: String(data.summary || ''),
            level:
              data.level === 'danger' || data.level === 'caution' || data.level === 'safe'
                ? data.level
                : 'caution',
            read: Boolean(data.read),
            createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
          };
        });
        setFamilyAlerts(alerts);
      },
      (err) => {
        console.error('Failed to subscribe to family_alerts:', err);
      }
    );

    return () => unsub();
  }, [firebaseUser, user]);

  const joinFamilyByInviteCodeWithProfile = async (
    codeRaw: string,
    relation: string,
    familyProfile: { uid: string; name: string; phone: string }
  ) => {
    const db = getFirebaseDb();
    const cleanCode = codeRaw.trim().toUpperCase();
    if (cleanCode.length !== 6) {
      throw new Error('กรุณากรอกรหัสเชิญครอบครัว 6 หลักให้ถูกต้อง');
    }

    const inviteRef = doc(db, 'invite_codes', cleanCode);
    const inviteSnap = await getDoc(inviteRef);
    if (!inviteSnap.exists()) {
      throw new Error('ไม่พบรหัสเชิญครอบครัวนี้ กรุณาตรวจสอบรหัสจากเครื่องของผู้สูงอายุ');
    }

    const inviteData = inviteSnap.data();
    const elderlyUid = String(inviteData.elderlyUid || '');
    const elderlyName = String(inviteData.elderlyName || 'ผู้สูงอายุ');
    const elderlyPhone = '';

    if (!elderlyUid || elderlyUid === familyProfile.uid) {
      throw new Error('ไม่สามารถเชื่อมบัญชีกับตัวเองได้');
    }

    const linkId = `${elderlyUid}_${familyProfile.uid}`;
    await setDoc(doc(db, 'family_links', linkId), {
      linkId,
      elderlyUid,
      elderlyName,
      elderlyPhone,
      familyUid: familyProfile.uid,
      familyName: familyProfile.name,
      familyPhone: familyProfile.phone,
      relation: relation.trim() || 'ลูกหลาน',
      autoAlertHighRisk: true,
      autoAlertEmergency: true,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const completeOnboarding = async (input: OnboardingInput) => {
    if (!firebaseUser) throw new Error('ยังไม่ได้เข้าสู่ระบบ');
    const db = getFirebaseDb();
    const cleanName = input.name.trim() || firebaseUser.displayName || 'ผู้ใช้งาน SENTINEL';
    const cleanPhone = input.phone.trim() || firebaseUser.phoneNumber || '';
    const inviteCode = input.role === 'elderly' ? generateInviteCode() : '';

    await setDoc(doc(db, 'users', firebaseUser.uid), {
      uid: firebaseUser.uid,
      name: cleanName,
      email: firebaseUser.email || '',
      phone: cleanPhone,
      role: input.role,
      inviteCode,
      settings: DEFAULT_USER_SETTINGS,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.role === 'elderly' && inviteCode) {
      await setDoc(doc(db, 'invite_codes', inviteCode), {
        code: inviteCode,
        elderlyUid: firebaseUser.uid,
        elderlyName: cleanName,
        createdAt: serverTimestamp(),
      });
    }

    if (input.role === 'family' && input.inviteCodeToJoin?.trim()) {
      await joinFamilyByInviteCodeWithProfile(
        input.inviteCodeToJoin,
        input.relation || 'ลูกหลาน',
        { uid: firebaseUser.uid, name: cleanName, phone: cleanPhone }
      );
    }
  };

  const joinFamilyByInviteCode = async (code: string, relation: string) => {
    if (!firebaseUser || !user) throw new Error('กรุณาเข้าสู่ระบบก่อน');
    await joinFamilyByInviteCodeWithProfile(code, relation, {
      uid: firebaseUser.uid,
      name: user.name,
      phone: user.phone,
    });
  };

  const setUserProfile = async (
    patch: Partial<Pick<UserProfile, 'name' | 'phone' | 'role'>>
  ) => {
    if (!firebaseUser) return;
    const db = getFirebaseDb();
    await updateDoc(doc(db, 'users', firebaseUser.uid), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  };

  const updateSettings = async (patch: Partial<UserSettings>) => {
    if (!firebaseUser || !user) return;
    const db = getFirebaseDb();
    const nextSettings: UserSettings = { ...user.settings, ...patch };
    await updateDoc(doc(db, 'users', firebaseUser.uid), {
      settings: nextSettings,
      updatedAt: serverTimestamp(),
    });
  };

  const signOutUser = async () => {
    if (!isFirebaseConfigured()) return;
    await signOut(getFirebaseAuth());
    setCurrentAnalysis(null);
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!firebaseUser) return null;
    return firebaseUser.getIdToken();
  };

  const saveAnalysisToVault = async (
    analysis: AnalysisResult,
    shareWithFamily = false
  ): Promise<EvidenceItem> => {
    if (!firebaseUser || !user) {
      throw new Error('กรุณาเข้าสู่ระบบก่อนบันทึกหลักฐาน');
    }
    const db = getFirebaseDb();
    const { dateLabel, timeLabel, codeSuffix } = formatThaiDateTime();
    const seq = String(evidenceList.length + 1).padStart(2, '0');
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    const id = `EV-${codeSuffix}-${seq}-${rand}`;
    const shortCode = `EV-${codeSuffix.slice(-4)}-${seq}`;

    const summaryLine = analysis.detectedLink
      ? `ลิงก์: ${analysis.detectedLink.replace(/^https?:\/\//, '')}`
      : analysis.senderOrSource
        ? `แหล่งที่มา: ${analysis.senderOrSource}`
        : 'ข้อความที่ตรวจสอบ';

    const payload = {
      id,
      shortCode,
      ownerUid: firebaseUser.uid,
      ownerName: user.name,
      title: analysis.title,
      summaryLine,
      level: analysis.level,
      dateLabel: analysis.analyzedAtDate || dateLabel,
      timeLabel: analysis.analyzedAtTime || timeLabel,
      originalText: analysis.analyzedText,
      senderOrSource: analysis.senderOrSource || 'ไม่ระบุผู้ส่ง',
      detectedLink: analysis.detectedLink || '',
      scanType: analysis.scanType,
      headline: analysis.headline,
      note: analysis.note,
      reasons: analysis.reasons,
      sharedWithFamily: shareWithFamily || (user.role === 'elderly' && analysis.level === 'danger' && familyLinks.some((l) => l.autoAlertHighRisk)),
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'evidence', id), payload);

    // Auto-notify family members who have autoAlertHighRisk enabled when saving danger evidence
    if (user.role === 'elderly' && analysis.level === 'danger') {
      const targets = familyLinks.filter((l) => l.autoAlertHighRisk);
      await Promise.all(
        targets.map((target) => {
          const alertId = `ALT-${Date.now()}-${target.familyUid.slice(0, 6)}`;
          return setDoc(doc(db, 'family_alerts', alertId), {
            id: alertId,
            elderlyUid: firebaseUser.uid,
            elderlyName: user.name,
            familyUid: target.familyUid,
            type: 'high_risk',
            evidenceId: id,
            title: `พบความเสี่ยงสูง: ${analysis.title}`,
            summary: `${user.name} ตรวจพบข้อความเสี่ยงสูง (${analysis.headline})`,
            level: 'danger',
            read: false,
            createdAt: serverTimestamp(),
          });
        })
      );
    }

    return {
      ...payload,
      detectedLink: payload.detectedLink || undefined,
      createdAtMs: Date.now(),
    };
  };

  const toggleEvidenceShare = async (evidenceId: string, shared: boolean) => {
    if (!firebaseUser) return;
    const db = getFirebaseDb();
    await updateDoc(doc(db, 'evidence', evidenceId), {
      sharedWithFamily: shared,
    });
  };

  const getEvidenceById = (id: string) => {
    return evidenceList.find((item) => item.id === id || item.shortCode === id);
  };

  const toggleFamilyAlert = async (
    linkId: string,
    field: 'autoAlertHighRisk' | 'autoAlertEmergency'
  ) => {
    const link = familyLinks.find((l) => l.linkId === linkId);
    if (!link) return;
    const db = getFirebaseDb();
    await updateDoc(doc(db, 'family_links', linkId), {
      [field]: !link[field],
      updatedAt: serverTimestamp(),
    });
  };

  const sendManualFamilyAlert = async (
    familyUid: string,
    summary?: string,
    evidenceId = ''
  ) => {
    if (!firebaseUser || !user) throw new Error('กรุณาเข้าสู่ระบบก่อน');
    const db = getFirebaseDb();
    const latest = currentAnalysis || evidenceList[0];
    const alertId = `ALT-${Date.now()}-${familyUid.slice(0, 6)}`;
    const level: RiskLevel = latest?.level || 'caution';
    const title = latest?.title || 'สรุปเหตุการณ์จากผู้สูงอายุ';
    const alertSummary =
      summary ||
      (latest
        ? `${user.name} ส่งข้อมูลให้ช่วยตรวจสอบ: "${latest.title}" — ${latest.headline}`
        : `${user.name} ต้องการให้ครอบครัวช่วยตรวจสอบข้อความน่าสงสัย`);

    await setDoc(doc(db, 'family_alerts', alertId), {
      id: alertId,
      elderlyUid: firebaseUser.uid,
      elderlyName: user.name,
      familyUid,
      type: 'manual_share',
      evidenceId,
      title,
      summary: alertSummary,
      level,
      read: false,
      createdAt: serverTimestamp(),
    });
  };

  const sendEmergencyAlertToFamily = async (): Promise<number> => {
    if (!firebaseUser || !user) throw new Error('กรุณาเข้าสู่ระบบก่อน');
    const db = getFirebaseDb();
    const targets = familyLinks.filter((l) => l.autoAlertEmergency);
    if (targets.length === 0) return 0;

    await Promise.all(
      targets.map((target) => {
        const alertId = `EMG-${Date.now()}-${target.familyUid.slice(0, 6)}`;
        return setDoc(doc(db, 'family_alerts', alertId), {
          id: alertId,
          elderlyUid: firebaseUser.uid,
          elderlyName: user.name,
          familyUid: target.familyUid,
          type: 'emergency',
          evidenceId: '',
          title: 'แจ้งเตือนฉุกเฉินจากผู้สูงอายุ',
          summary: `${user.name} กดปุ่มขอความช่วยเหลือฉุกเฉิน กรุณาติดต่อกลับทันที`,
          level: 'danger',
          read: false,
          createdAt: serverTimestamp(),
        });
      })
    );

    return targets.length;
  };

  const markAlertRead = async (alertId: string) => {
    const db = getFirebaseDb();
    await updateDoc(doc(db, 'family_alerts', alertId), {
      read: true,
    });
  };

  const submitFeedback = async (
    rating: FeedbackRating,
    comment: string,
    analysisTitle: string,
    level: RiskLevel
  ) => {
    if (!firebaseUser) throw new Error('กรุณาเข้าสู่ระบบก่อน');
    const db = getFirebaseDb();
    const feedbackId = `FB-${Date.now()}-${firebaseUser.uid.slice(0, 6)}`;
    await setDoc(doc(db, 'feedback', feedbackId), {
      uid: firebaseUser.uid,
      analysisTitle: analysisTitle.slice(0, 200),
      level,
      rating,
      comment: comment.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  };

  const effectiveEvidenceList =
    user?.role === 'family' && familyLinks.length === 0 ? [] : evidenceList;
  const effectiveFamilyAlerts = user?.role === 'family' ? familyAlerts : [];
  const unreadAlertCount = effectiveFamilyAlerts.filter((a) => !a.read).length;

  return (
    <SentinelContext.Provider
      value={{
        firebaseUser,
        authLoading,
        profileLoading,
        needsOnboarding,
        user,
        completeOnboarding,
        setUserProfile,
        updateSettings,
        signOutUser,
        getIdToken,
        evidenceList: effectiveEvidenceList,
        saveAnalysisToVault,
        toggleEvidenceShare,
        getEvidenceById,
        currentAnalysis,
        setCurrentAnalysis,
        familyLinks,
        familyAlerts: effectiveFamilyAlerts,
        unreadAlertCount,
        joinFamilyByInviteCode,
        toggleFamilyAlert,
        sendManualFamilyAlert,
        sendEmergencyAlertToFamily,
        markAlertRead,
        submitFeedback,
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
