export type UserRole = 'elderly' | 'family' | 'admin';

export type RiskLevel = 'danger' | 'caution' | 'safe';

export type ScanInputType = 'sms' | 'link' | 'phone' | 'image';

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
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  phone: string;
  isPrimary: boolean;
  autoAlertHighRisk: boolean;
  autoAlertEmergency: boolean;
  avatarKey: 'daughter' | 'son' | 'custom';
}

export interface UserSettings {
  micOnlyOnPress: boolean;
  speechSpeed: 'slow' | 'normal';
  alwaysShowCaptions: boolean;
}

export interface UserProfile {
  name: string;
  phone: string;
  role: UserRole;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  elderly: 'ผู้สูงอายุ',
  family: 'ครอบครัว',
  admin: 'ผู้ดูแลระบบ',
};

export const INITIAL_EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'EV-2569-1207-01',
    shortCode: 'EV-1207-01',
    title: 'SMS แอบอ้างธนาคารขอ OTP',
    summaryLine: 'ลิงก์: ktb-verify-th.info/otp',
    level: 'danger',
    dateLabel: '07 ธ.ค. 2569',
    timeLabel: '13:45 น.',
    originalText:
      'บัญชีธนาคารของท่านถูกระงับชั่วคราว กรุณายืนยันตัวตนและกรอกรหัส OTP ภายใน 15 นาที ที่ https://ktb-verify-th.info/otp',
    senderOrSource: 'KTB-Alert (02-098-XXXX)',
    detectedLink: 'https://ktb-verify-th.info/otp',
    scanType: 'sms',
    headline: 'ควรหยุดตรวจสอบก่อนโอนเงินหรือกรอกรหัสใด ๆ',
    note: 'ระบบพบจุดน่าสงสัยหลายข้อตามหลักฐานด้านล่าง จึงแนะนำให้หยุดดำเนินการและสอบถามครอบครัวก่อนครับ/ค่ะ',
    reasons: [
      'ลิงก์ ktb-verify-th.info ไม่ใช่เว็บไซต์ทางการของธนาคาร',
      'ใช้ถ้อยคำเร่งรัดให้ทำภายใน 15 นาที เพื่อสร้างความตกใจ',
      'ขอให้กรอกรหัส OTP ซึ่งธนาคารไม่มีนโยบายขอผ่านลิงก์ SMS',
    ],
  },
  {
    id: 'EV-2569-1206-02',
    shortCode: 'EV-1206-02',
    title: 'สายโทรเข้าอ้างพัสดุตกค้าง',
    summaryLine: 'เบอร์โทร: 02-098-4412',
    level: 'caution',
    dateLabel: '06 ธ.ค. 2569',
    timeLabel: '10:18 น.',
    originalText:
      'โทรจากเบอร์ 02-098-4412 แจ้งว่ามีพัสดุตกค้าง ให้แอดไลน์เพื่อยืนยันค่าธรรมเนียม 35 บาท',
    senderOrSource: '02-098-4412',
    scanType: 'phone',
    headline: 'พบข้อมูลที่ยังไม่ชัดเจน ควรเช็กกับแหล่งทางการก่อน',
    note: 'ยังไม่พบลิงก์อันตรายโดยตรง แต่มีรูปแบบการติดต่อที่ควรสอบถามลูกหลานหรือโทรกลับเบอร์ทางการ',
    reasons: [
      'หมายเลขผู้ส่งไม่ได้อยู่ในรายชื่อผู้ติดต่อที่บันทึกไว้',
      'มีการขอให้เพิ่มเพื่อนทางแชตเพื่อชำระค่าธรรมเนียม',
      'ควรตรวจสอบเลขพัสดุผ่านแอปขนส่งทางการโดยตรง',
    ],
  },
  {
    id: 'EV-2569-1204-03',
    shortCode: 'EV-1204-03',
    title: 'ภาพสลิปปลอมชวนลงทุน',
    summaryLine: 'ภาพหน้าจอแชต (OCR)',
    level: 'danger',
    dateLabel: '04 ธ.ค. 2569',
    timeLabel: '16:05 น.',
    originalText:
      'เชิญร่วมลงทุนกองทุนพิเศษ รับปันผลรายวัน 15% การันตีกำไรแน่นอน โอนขั้นต่ำ 5,000 บาท ผ่านบัญชีส่วนบุคคล',
    senderOrSource: 'บัญชี LINE ไม่ทราบชื่อ',
    scanType: 'image',
    headline: 'ควรหยุดตรวจสอบก่อนโอนเงินหรือกรอกรหัสใด ๆ',
    note: 'เนื้อหามีลักษณะชักชวนลงทุนผลตอบแทนสูงผิดปกติและให้โอนเข้าบัญชีบุคคลธรรมดา',
    reasons: [
      'อ้างผลตอบแทนสูงถึง 15% ต่อวัน ซึ่งเกินจริงตามกฎหมายการเงิน',
      'ให้โอนเงินเข้าบัญชีบุคคลธรรมดาแทนบัญชีบริษัทที่ได้รับอนุญาต',
      'ควรปรึกษาลูกหลานหรือตรวจสอบกับ ก.ล.ต. ก่อนตัดสินใจ',
    ],
  },
];

export const INITIAL_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'fam-1',
    name: 'น.ส. ปิยะดา ใจดี',
    relation: 'ลูกสาว',
    phone: '089-776-5432',
    isPrimary: true,
    autoAlertHighRisk: true,
    autoAlertEmergency: true,
    avatarKey: 'daughter',
  },
  {
    id: 'fam-2',
    name: 'นาย ธนากร ใจดี',
    relation: 'ลูกชาย',
    phone: '081-998-1122',
    isPrimary: false,
    autoAlertHighRisk: false,
    autoAlertEmergency: true,
    avatarKey: 'son',
  },
];

export const RISK_PRESETS: Record<RiskLevel, Omit<AnalysisResult, 'analyzedText' | 'scanType' | 'analyzedAtDate' | 'analyzedAtTime'>> = {
  danger: {
    level: 'danger',
    title: 'SMS แอบอ้างธนาคารขอ OTP',
    headline: 'ควรหยุดตรวจสอบก่อนโอนเงินหรือกรอกรหัสใด ๆ',
    note: 'ระบบพบจุดน่าสงสัยหลายข้อตามหลักฐานด้านล่าง จึงแนะนำให้หยุดดำเนินการและสอบถามครอบครัวก่อนครับ/ค่ะ',
    reasons: [
      'ลิงก์ ktb-verify-th.info ไม่ใช่เว็บไซต์ทางการของธนาคาร',
      'ใช้ถ้อยคำเร่งรัดให้ทำภายใน 15 นาที เพื่อสร้างความตกใจ',
      'ขอให้กรอกรหัส OTP ซึ่งธนาคารไม่มีนโยบายขอผ่านลิงก์ SMS',
    ],
    senderOrSource: 'KTB-Alert',
    detectedLink: 'https://ktb-verify-th.info/otp',
  },
  caution: {
    level: 'caution',
    title: 'สายโทรเข้าอ้างพัสดุตกค้าง',
    headline: 'พบข้อมูลที่ยังไม่ชัดเจน ควรเช็กกับแหล่งทางการก่อน',
    note: 'ยังไม่พบลิงก์อันตรายโดยตรง แต่มีรูปแบบการติดต่อที่ควรสอบถามลูกหลานหรือโทรกลับเบอร์ทางการ',
    reasons: [
      'หมายเลขผู้ส่งไม่ได้อยู่ในรายชื่อผู้ติดต่อที่บันทึกไว้',
      'มีการขอให้เพิ่มเพื่อนทางแชตเพื่อชำระค่าธรรมเนียม',
      'ควรตรวจสอบเลขพัสดุผ่านแอปขนส่งทางการโดยตรง',
    ],
    senderOrSource: '02-098-4412',
  },
  safe: {
    level: 'safe',
    title: 'ข้อความแจ้งเตือนนัดตรวจสุขภาพ',
    headline: 'ข้อความนี้ดูปกติ แต่ควรระมัดระวังเสมอ',
    note: 'ไม่พบลิงก์น่าสงสัยหรือการขอรหัสผ่าน แต่หากยังรู้สึกไม่มั่นใจ สามารถโทรสอบถามหน่วยงานโดยตรงได้ครับ/ค่ะ',
    reasons: [
      'ไม่พบลิงก์เว็บไซต์ภายนอกหรือคำขอให้โอนเงิน',
      'ไม่มีการเร่งรัดให้เปิดเผยรหัส OTP หรือข้อมูลบัตรประชาชน',
      'เนื้อหาสอดคล้องกับข้อความแจ้งเตือนนัดหมายทั่วไป',
    ],
    senderOrSource: 'โรงพยาบาลรามาธิบดี',
  },
};
