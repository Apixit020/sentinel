import type { Metadata } from 'next';
import { Prompt, Sarabun, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';
import { SentinelProvider } from '@/components/SentinelProvider';

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-prompt',
  display: 'swap',
});

const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sarabun',
  display: 'swap',
});

const splineMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-spline-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SENTINEL — ผู้ช่วยดูแลความปลอดภัยออนไลน์สำหรับผู้สูงอายุ',
  description:
    'ช่วยตรวจจับข้อความและลิงก์น่าสงสัย เก็บหลักฐานอย่างเป็นระบบ และเชื่อมต่อครอบครัวพร้อมตำรวจไซเบอร์ได้ง่าย',
  openGraph: {
    title: 'SENTINEL — Smart Elderly Network Threat Intelligence',
    description:
      'ผู้ช่วยดูแลความปลอดภัยออนไลน์สำหรับผู้สูงอายุ ตรวจจับภัยไซเบอร์ เก็บหลักฐาน และเชื่อมต่อครอบครัวพร้อมสายด่วน 1441',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SENTINEL — Smart Elderly Network Threat Intelligence',
    description:
      'ผู้ช่วยดูแลความปลอดภัยออนไลน์สำหรับผู้สูงอายุ ตรวจจับภัยไซเบอร์ เก็บหลักฐาน และเชื่อมต่อครอบครัวพร้อมสายด่วน 1441',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="th"
      className={`${prompt.variable} ${sarabun.variable} ${splineMono.variable}`}
    >
      <body suppressHydrationWarning className="bg-light-background text-light-on-background font-body antialiased">
        <SentinelProvider>{children}</SentinelProvider>
      </body>
    </html>
  );
}
