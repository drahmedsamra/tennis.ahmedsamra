import { NextResponse } from "next/server";

import {
  COACH_AI_SYSTEM_PROMPT,
  COACH_AI_TOOLS,
  executeCoachAiTool,
} from "@/lib/coach-ai-tools";
import { createClient } from "@/lib/supabase/server";

const GEMINI_MODEL = "gemini-3.5-flash";

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "غير مصرح. يرجى تسجيل الدخول كمدرب أولاً." },
      { status: 401 },
    );
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "مفتاح الذكاء الاصطناعي (GEMINI_API_KEY) غير مضاف بعد. أضفه في إعدادات البيئة على Vercel و .env.local لتشغيل المساعد الصوتي والنصي.",
        missingKey: true,
      },
      { status: 400 },
    );
  }

  try {
    const formData = await req.formData();
    const message = formData.get("message")?.toString().trim() ?? "";
    const historyRaw = formData.get("history")?.toString();
    const audioFile = formData.get("audio") as File | null;
    const targetPlayerId = formData.get("targetPlayerId")?.toString().trim() || "";
    const targetPlayerName =
      formData.get("targetPlayerName")?.toString().trim() || "";
    const draftOnly = formData.get("draftOnly") === "true";

    const parts: Record<string, unknown>[] = [];
    if (audioFile && audioFile.size > 0) {
      const buf = Buffer.from(await audioFile.arrayBuffer());
      parts.push({
        inlineData: {
          mimeType: audioFile.type || "audio/webm",
          data: buf.toString("base64"),
        },
      });
    }
    if (targetPlayerId) {
      parts.push({
        text: `سياق إضافي: المدرب يطلب إنشاء تقرير سريع (Scouting / تقييم) للاعب "${targetPlayerName}" (player_id: "${targetPlayerId}"). أنشئ التقرير فوراً لهذا اللاعب باستخدام create_player_report واجعل is_published=${draftOnly ? "false" : "true"} (واجعل is_observation=true و sessions_count=0 و report_type="Scouting Report" ما لم يذكر المدرب ساعات تدريب أو نوعاً آخر).`,
      });
    }
    if (message) {
      parts.push({ text: message });
    } else if (audioFile) {
      parts.push({
        text: "اسمع الرسالة الصوتية دي من الكابتن أحمد سمرة، ونفذ المطلوب أو رد عليه بإيجاز.",
      });
    }

    if (parts.length === 0) {
      return NextResponse.json(
        { error: "اكتب رسالة أو سجل صوتاً أولاً." },
        { status: 400 },
      );
    }

    const contents: Record<string, unknown>[] = [];
    if (historyRaw) {
      try {
        const parsed = JSON.parse(historyRaw) as {
          role: "user" | "assistant";
          text: string;
        }[];
        for (const item of parsed.slice(-8)) {
          contents.push({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.text }],
          });
        }
      } catch {
        // ignore invalid history
      }
    }
    contents.push({ role: "user", parts });

    const actionsTaken: string[] = [];
    let createdReportId: string | undefined;

    for (let step = 0; step < 6; step++) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: COACH_AI_SYSTEM_PROMPT }] },
            contents,
            tools: COACH_AI_TOOLS,
          }),
        },
      );

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { error: `خطأ من خدمة الذكاء الاصطناعي: ${errText.slice(0, 200)}` },
          { status: 502 },
        );
      }

      const json = await res.json();
      const candidateParts: Record<string, unknown>[] =
        json?.candidates?.[0]?.content?.parts ?? [];

      const functionCalls = candidateParts.filter((p) => p.functionCall);
      if (functionCalls.length === 0) {
        const replyText = candidateParts
          .map((p) => (typeof p.text === "string" ? p.text : ""))
          .join("\n")
          .trim();

        return NextResponse.json({
          reply: replyText || "تم.",
          actionsTaken,
          createdReportId,
        });
      }

      contents.push({ role: "model", parts: candidateParts });

      const responseParts: Record<string, unknown>[] = [];
      for (const part of functionCalls) {
        const fc = part.functionCall as {
          name: string;
          args?: Record<string, unknown>;
        };
        const {
          result,
          summary,
          createdReportId: newId,
        } = await executeCoachAiTool(fc.name, fc.args ?? {});
        if (summary) actionsTaken.push(summary);
        if (newId) createdReportId = newId;
        responseParts.push({
          functionResponse: {
            name: fc.name,
            response: { result },
          },
        });
      }

      contents.push({ role: "user", parts: responseParts });
    }

    return NextResponse.json({
      reply: "تم تنفيذ الخطوات، لو محتاج حاجة تانية قولّي.",
      actionsTaken,
      createdReportId,
    });
  } catch (err) {
    console.error("Coach AI error:", err);
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء معالجة الطلب." },
      { status: 500 },
    );
  }
}
