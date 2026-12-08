export type UserRole = 'elderly' | 'family';

export type RiskLevel = 'danger' | 'caution' | 'safe';

export type ScanInputType = 'sms' | 'link' | 'phone' | 'image';

export type FeedbackRating = 'helpful' | 'inaccurate' | 'confusing';

export interface UserSettings {
  micOnlyOnPress: boolean;
  speechSpeed: 'slow' | 'normal';
  alwaysShowCaptions: boolean;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  inviteCode: string;
  settings: UserSettings;
  onboardingCompleted?: boolean;
}

export interface AnalysisResult {
  level: RiskLevel;
  title: string;
  headline: string;
  note: string;
  reasons: string[];
  senderOrSource: string;
  detectedLink?: string;
  extractedText?: string;
  analyzedText: string;
  scanType: ScanInputType;
  analyzedAtDate: string;
  analyzedAtTime: string;
}

export interface EvidenceItem {
  id: string;
  shortCode: string;
  ownerUid: string;
  ownerName: string;
  title: string;
  summaryLine: string;
  level: RiskLevel;
  dateLabel: string;
  timeLabel: string;
  originalText: string;
  senderOrSource: string;
  detectedLink?: string;
  scanType: ScanInputType;
  headline: string;
  note: string;
  reasons: string[];
  sharedWithFamily: boolean;
  createdAtMs: number;
}

export interface FamilyLink {
  linkId: string;
  elderlyUid: string;
  elderlyName: string;
  elderlyPhone: string;
  familyUid: string;
  familyName: string;
  familyPhone: string;
  relation: string;
  autoAlertHighRisk: boolean;
  autoAlertEmergency: boolean;
  status: 'active' | 'revoked';
}

export interface FamilyAlert {
  id: string;
  elderlyUid: string;
  elderlyName: string;
  familyUid: string;
  type: 'high_risk' | 'emergency' | 'manual_share';
  evidenceId: string;
  title: string;
  summary: string;
  level: RiskLevel;
  read: boolean;
  createdAtMs: number;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  elderly: 'ผู้สูงอายุ',
  family: 'ครอบครัว',
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  micOnlyOnPress: true,
  speechSpeed: 'slow',
  alwaysShowCaptions: true,
};

export const SCAN_SAMPLE_MESSAGES: Record<
  RiskLevel,
  { label: string; scanType: ScanInputType; text: string }
> = {
  danger: {
    label: 'ตัวอย่าง SMS หลอกขอ OTP',
    scanType: 'sms',
    text: 'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp',
  },
  caution: {
    label: 'ตัวอย่างเบอร์แปลกอ้างพัสดุ',
    scanType: 'phone',
    text: 'โทรจากเบอร์ 02-098-4412 แจ้งว่ามีพัสดุตกค้าง ให้แอดไลน์เพื่อยืนยันค่าธรรมเนียม 35 บาท',
  },
  safe: {
    label: 'ตัวอย่างข้อความนัดตรวจหมอ',
    scanType: 'sms',
    text: 'โรงพยาบาลรามาธิบดี: แจ้งเตือนนัดตรวจสุขภาพ วันที่ 12 เดือนหน้า เวลา 09:00 น. อาคาร 1 ชั้น 2',
  },
};
