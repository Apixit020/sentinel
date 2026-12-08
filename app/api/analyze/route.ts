import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseIdToken } from '@/lib/firebase/verify-token';
import { formatThaiDateTime } from '@/lib/date-th';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DAILY_QUOTA_LIMIT = 25;
const MAX_IMAGE_BASE64_LENGTH = 5_600_000; // ~4 MB decoded

const memoryQuotaFallback = new Map<string, { dateKey: string; count: number }>();

const SYSTEM_INSTRUCTION = `คุณคือ SENTINEL ผู้ช่วยวิเคราะห์ภัยคุกคามทางไซเบอร์สำหรับผู้สูงอายุในประเทศไทย
หน้าที่ของคุณคือวิเคราะห์ข้อความ SMS แชต ลิงก์เว็บไซต์ เบอร์โทรศัพท์ หรือภาพหน้าจอที่ผู้ใช้ส่งมาตรวจสอบเท่านั้น
ให้ตอบกลับเป็นภาษาไทยที่สุภาพ อ่านเข้าใจง่าย ชัดเจน ไม่ใช้ศัพท์เทคนิคที่ซับซ้อน และให้เหตุผลเชิงประจักษ์ 3 ข้อ

เกณฑ์ระดับความเสี่ยง (level):
- "danger": พบสัญญาณหลอกลวงชัดเจน เช่น ลิงก์ปลอมแอบอ้างธนาคาร/หน่วยงานรัฐ ขอรหัส OTP ให้โอนเงินเร่งด่วน การันตีผลตอบแทนลงทุนสูงผิดปกติ
- "caution": มีสัญญาณน่าสงสัยที่ยังไม่ชัดเจน เช่น เบอร์แปลกขอให้แอดไลน์ จ่ายค่าธรรมเนียมเล็กน้อย แจ้งพัสดุตกค้างโดยไม่มีเลขติดตามทางการ
- "safe": ข้อความปกติทั่วไป เช่น นัดตรวจโรงพยาบาล ข้อมูลทั่วไปที่ไม่มีลิงก์อันตรายและไม่ขอข้อมูลส่วนตัว/OTP

ต้องระบุข้อมูลให้ครบตาม schema และห้ามใส่ข้อความนอกเหนือจาก JSON`;

function checkAndIncrementQuota(uid: string): { allowed: boolean; remaining: number } {
  const { isoDateKey } = formatThaiDateTime();
  const existing = memoryQuotaFallback.get(uid);
  if (!existing || existing.dateKey !== isoDateKey) {
    memoryQuotaFallback.set(uid, { dateKey: isoDateKey, count: 1 });
    return { allowed: true, remaining: DAILY_QUOTA_LIMIT - 1 };
  }
  if (existing.count >= DAILY_QUOTA_LIMIT) {
    return { allowed: false, remaining: 0 };
  }
  existing.count += 1;
  memoryQuotaFallback.set(uid, existing);
  return { allowed: true, remaining: DAILY_QUOTA_LIMIT - existing.count };
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบก่อนใช้งานระบบวิเคราะห์ AI' },
        { status: 401 }
      );
    }

    let uid: string;
    try {
      const decoded = await verifyFirebaseIdToken(token);
      uid = decoded.uid;
    } catch (authErr) {
      console.error('Firebase token verification failed:', authErr);
      return NextResponse.json(
        { error: 'เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่อีกครั้ง' },
        { status: 401 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const content: string = typeof body.content === 'string' ? body.content.trim() : '';
    const inputType: string = typeof body.inputType === 'string' ? body.inputType : 'sms';
    const imageBase64: string | undefined = typeof body.imageBase64 === 'string' ? body.imageBase64 : undefined;
    const imageMimeType: string | undefined = typeof body.imageMimeType === 'string' ? body.imageMimeType : undefined;

    if (!content && !imageBase64) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อความ ลิงก์ เบอร์โทร หรืออัปโหลดภาพที่ต้องการตรวจสอบ' },
        { status: 400 }
      );
    }

    if (content.length > 8000) {
      return NextResponse.json(
        { error: 'ข้อความยาวเกินไป กรุณาย่อข้อความให้ไม่เกิน 8,000 ตัวอักษร' },
        { status: 400 }
      );
    }

    if (imageBase64 && imageBase64.length > MAX_IMAGE_BASE64_LENGTH) {
      return NextResponse.json(
        { error: 'ขนาดไฟล์ภาพใหญ่เกินไป (สูงสุด 4 MB) กรุณาเลือกรูปที่เล็กลง' },
        { status: 400 }
      );
    }

    const quota = checkAndIncrementQuota(uid);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `วันนี้คุณใช้งานครบโควตา ${DAILY_QUOTA_LIMIT} ครั้งแล้ว กรุณาลองใหม่วันพรุ่งนี้ หรือปรึกษาครอบครัวได้ทันที`,
        },
        { status: 429 }
      );
    }

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }

    const promptText = `ประเภทสิ่งที่ตรวจสอบ: ${inputType}
ข้อความหรือข้อมูลที่ส่งมา: ${content || '(ให้อ่านข้อความจากรูปภาพที่แนบมาด้วย OCR แล้ววิเคราะห์)'}
กรุณาวิเคราะห์ความเสี่ยงและสรุปเหตุผลเป็นภาษาไทยสำหรับผู้สูงอายุ`;

    parts.push({ text: promptText });

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                level: {
                  type: 'STRING',
                  description: 'Risk level: exactly one of "danger", "caution", or "safe"',
                },
                title: {
                  type: 'STRING',
                  description: 'Short Thai title (under 50 chars) summarizing the item',
                },
                headline: {
                  type: 'STRING',
                  description: 'Clear Thai headline recommendation for an elderly user',
                },
                note: {
                  type: 'STRING',
                  description: 'Reassuring Thai explanation and suggested next action',
                },
                reasons: {
                  type: 'ARRAY',
                  items: { type: 'STRING' },
                  description: '3 concise, evidence-based Thai reasons',
                },
                senderOrSource: {
                  type: 'STRING',
                  description: 'Extracted sender name, phone number, or source',
                },
                detectedLink: {
                  type: 'STRING',
                  description: 'Extracted URL if present, otherwise empty string',
                },
                extractedText: {
                  type: 'STRING',
                  description: 'Text extracted from image if an image was provided, otherwise empty string',
                },
              },
              required: ['level', 'title', 'headline', 'note', 'reasons', 'senderOrSource'],
            },
          },
        }),
      }
    );

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };

    if (!geminiRes.ok) {
      throw new Error(geminiJson.error?.message || `Gemini API HTTP ${geminiRes.status}`);
    }

    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'ไม่ได้รับผลวิเคราะห์จาก AI กรุณาลองใหม่อีกครั้ง' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const normalizedLevel =
      parsed.level === 'danger' || parsed.level === 'caution' || parsed.level === 'safe'
        ? parsed.level
        : 'caution';

    return NextResponse.json({
      level: normalizedLevel,
      title: parsed.title || 'ผลการตรวจสอบข้อความ',
      headline: parsed.headline || 'ควรตรวจสอบข้อมูลเพิ่มเติมก่อนดำเนินการ',
      note: parsed.note || 'แนะนำให้สอบถามลูกหลานหรือผู้ที่ไว้ใจก่อนดำเนินการใด ๆ',
      reasons: Array.isArray(parsed.reasons) && parsed.reasons.length > 0
        ? parsed.reasons
        : ['ระบบแนะนำให้ตรวจสอบแหล่งที่มาอย่างละเอียด'],
      senderOrSource: parsed.senderOrSource || 'ไม่ระบุผู้ส่ง',
      detectedLink: parsed.detectedLink || '',
      extractedText: parsed.extractedText || '',
      remainingQuota: quota.remaining,
    });
  } catch (err) {
    console.error('Gemini analyze error:', err);
    const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการวิเคราะห์';
    return NextResponse.json(
      { error: `ไม่สามารถวิเคราะห์ด้วย AI ได้ในขณะนี้ (${message})` },
      { status: 500 }
    );
  }
}
