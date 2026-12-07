import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `คุณคือ SENTINEL ผู้ช่วยวิเคราะห์ภัยคุกคามทางไซเบอร์สำหรับผู้สูงอายุในประเทศไทย
หน้าที่ของคุณคือวิเคราะห์ข้อความ SMS แชต ลิงก์เว็บไซต์ เบอร์โทรศัพท์ หรือภาพหน้าจอที่ผู้ใช้ส่งมาตรวจสอบเท่านั้น
ให้ตอบกลับเป็นภาษาไทยที่สุภาพ อ่านเข้าใจง่าย ชัดเจน ไม่ใช้ศัพท์เทคนิคที่ซับซ้อน และให้เหตุผลเชิงประจักษ์ 3 ข้อ

เกณฑ์ระดับความเสี่ยง (level):
- "danger": พบสัญญาณหลอกลวงชัดเจน เช่น ลิงก์ปลอมแอบอ้างธนาคาร/หน่วยงานรัฐ ขอรหัส OTP ให้โอนเงินเร่งด่วน การันตีผลตอบแทนลงทุนสูงผิดปกติ
- "caution": มีสัญญาณน่าสงสัยที่ยังไม่ชัดเจน เช่น เบอร์แปลกขอให้แอดไลน์ จ่ายค่าธรรมเนียมเล็กน้อย แจ้งพัสดุตกค้างโดยไม่มีเลขติดตามทางการ
- "safe": ข้อความปกติทั่วไป เช่น นัดตรวจโรงพยาบาล ข้อมูลทั่วไปที่ไม่มีลิงก์อันตรายและไม่ขอข้อมูลส่วนตัว/OTP

ต้องระบุข้อมูลให้ครบตาม schema และห้ามใส่ข้อความนอกเหนือจาก JSON`;

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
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

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            level: {
              type: Type.STRING,
              description: 'Risk level: exactly one of "danger", "caution", or "safe"',
            },
            title: {
              type: Type.STRING,
              description: 'Short Thai title (under 50 chars) summarizing the item',
            },
            headline: {
              type: Type.STRING,
              description: 'Clear Thai headline recommendation for an elderly user',
            },
            note: {
              type: Type.STRING,
              description: 'Reassuring Thai explanation and suggested next action',
            },
            reasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 concise, evidence-based Thai reasons',
            },
            senderOrSource: {
              type: Type.STRING,
              description: 'Extracted sender name, phone number, or source',
            },
            detectedLink: {
              type: Type.STRING,
              description: 'Extracted URL if present, otherwise empty string',
            },
            extractedText: {
              type: Type.STRING,
              description: 'Text extracted from image if an image was provided, otherwise empty string',
            },
          },
          required: ['level', 'title', 'headline', 'note', 'reasons', 'senderOrSource'],
        },
      },
    });

    const rawText = response.text?.trim();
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
