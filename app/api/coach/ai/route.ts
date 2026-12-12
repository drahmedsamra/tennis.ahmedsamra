import { NextResponse } from "next/server";

import { billingSummary, packageRemaining } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";
import { getPackages, updatePackage } from "@/services/packages";
import { createPlayer } from "@/services/players";
import { createReport, updateReport } from "@/services/reports";
import type { Player } from "@/types/player";

const GEMINI_MODEL = "gemini-3.5-flash";

const SYSTEM_PROMPT = `أنت المساعد الذكي الشخصي للكابتن أحمد سمرة في لوحة تحكم أكاديمية التنس.
مهمتك مساعدة المدرب بسرعة وذكاء وباللهجة المصرية المهذبة والواضحة:
- تقدر تنشئ لاعبين جدد (create_player)، تبحث عن اللاعبين، تعرف رصيدهم وباكدجاتهم وتقاريرهم، تنشئ تقارير أو سيشنز أو تقارير مشاهدة، وتحدّث حالة الدفع.
- قواعد مهمة:
  1. لو المدرب طلب إنشاء لاعب جديد مع تقرير، أنشئ اللاعب أولاً بـ create_player (ولو مذكرش كود للاعب سيبه يتولد تلقائياً بحروف صغيرة، ولو مذكرش اليد أو العين المسيطرة سيبهم فاضيين)، وبعدين استخدم player_id الراجع لعمل التقرير فوراً.
  2. لو المدرب طلب إنشاء تقرير "مشاهدة" (أو ذكر كلمة مشاهدة)، اجعل is_observation=true و sessions_count=0 وبدون تكلفة أو باكدج.
  3. لو ذكر مدة السيشن (مثلاً ساعتين = 2، ساعة ونص = 1.5)، مررها في sessions_count.
  4. لو حدد باكدج أو قال "من الباكدج"، اربطه بباكدج اللاعب الفعال. ولو سيشن منفردة ومقالش السعر، استخدم سعر السيشن الافتراضي للاعب × عدد الساعات.
  5. قبل تعديل دفع أو إنشاء تقرير للاعب موجود، استخدم الأدوات (tools) للبحث عن اللاعب بالاسم أو الكود عشان تجيب player_id الصح.
  6. لو الصوت أو الكلام فيه مصطلحات تنس إنجليزي (Forehand, Backhand, Serve, Topspin, Split step...) اكتبها مظبوطة ونسق التقرير بـ Markdown احترافي مع عنوان وملخص.
  7. اشرح للمدرب باختصار إيه اللي اتنفذ فعلاً بعد استخدام الأدوات.`;

const TOOLS = [
  {
    functionDeclarations: [
      {
        name: "create_player",
        description:
          "Create a new player in the academy. Returns the created player id and lowercase player_code.",
        parameters: {
          type: "OBJECT",
          properties: {
            full_name_ar: { type: "STRING", description: "Full Arabic name" },
            preferred_name_ar: {
              type: "STRING",
              description: "Short/preferred Arabic name (defaults to first name)",
            },
            full_name_en: { type: "STRING" },
            preferred_name_en: { type: "STRING" },
            player_code: {
              type: "STRING",
              description: "Optional lowercase code; auto-generated if omitted",
            },
            birth_year: { type: "NUMBER", description: "4-digit birth year if known" },
            gender: { type: "STRING", description: "Male or Female" },
            dominant_hand: { type: "STRING", description: "Right, Left, or empty if unknown" },
            dominant_eye: { type: "STRING", description: "Right, Left, or empty if unknown" },
            primary_club: { type: "STRING" },
            parent_name: { type: "STRING" },
            parent_phone: { type: "STRING" },
            session_price: { type: "NUMBER" },
            notes: { type: "STRING" },
          },
          required: ["full_name_ar"],
        },
      },
      {
        name: "list_players",
        description: "Search or list players in the academy by name or code.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: {
              type: "STRING",
              description: "Optional Arabic/English name or player_code filter.",
            },
          },
        },
      },
      {
        name: "get_player_details",
        description:
          "Get full profile, packages, remaining balance, and recent reports for a specific player.",
        parameters: {
          type: "OBJECT",
          properties: {
            player_id: { type: "STRING" },
          },
          required: ["player_id"],
        },
      },
      {
        name: "list_unpaid_balances",
        description:
          "List all players who currently have unpaid single sessions or remaining package balances.",
        parameters: { type: "OBJECT", properties: {} },
      },
      {
        name: "create_player_report",
        description:
          "Create a new technical report, training session, or observation report for a player.",
        parameters: {
          type: "OBJECT",
          properties: {
            player_id: { type: "STRING" },
            title: { type: "STRING" },
            summary: { type: "STRING" },
            content_markdown: {
              type: "STRING",
              description: "Formatted Markdown report body.",
            },
            report_type: {
              type: "STRING",
              description: "e.g. سيشن تدريب، تقرير ماتش، مشاهدة، تقييم",
            },
            overall_rating: { type: "NUMBER" },
            sessions_count: {
              type: "NUMBER",
              description: "0 for observation/match without training, or 1, 1.5, 2...",
            },
            is_observation: { type: "BOOLEAN" },
            package_id: {
              type: "STRING",
              description: "Optional package UUID if deducted from a package.",
            },
            price: {
              type: "NUMBER",
              description: "Cost in EGP for single sessions (omit if in package or observation).",
            },
            is_paid: { type: "BOOLEAN" },
            is_published: { type: "BOOLEAN" },
          },
          required: ["player_id", "title", "content_markdown"],
        },
      },
      {
        name: "set_report_paid",
        description: "Mark a report as paid or unpaid.",
        parameters: {
          type: "OBJECT",
          properties: {
            report_id: { type: "STRING" },
            is_paid: { type: "BOOLEAN" },
          },
          required: ["report_id", "is_paid"],
        },
      },
      {
        name: "update_package_paid",
        description: "Update the total paid_amount on a player's package.",
        parameters: {
          type: "OBJECT",
          properties: {
            package_id: { type: "STRING" },
            paid_amount: { type: "NUMBER" },
          },
          required: ["package_id", "paid_amount"],
        },
      },
    ],
  },
];

async function executeTool(
  name: string,
  args: Record<string, unknown>,
): Promise<{ result: unknown; summary?: string; createdReportId?: string }> {
  const supabase = await createClient();

  if (name === "create_player") {
    const fullNameAr = String(args.full_name_ar ?? "").trim();
    const firstName = fullNameAr.split(/\s+/)[0] || fullNameAr || "لاعب";
    const preferredAr = String(args.preferred_name_ar ?? firstName).trim();
    const fullNameEn = String(args.full_name_en ?? fullNameAr).trim();
    const preferredEn = String(args.preferred_name_en ?? preferredAr).trim();

    const { data: existing } = await supabase
      .from("players")
      .select("player_code");
    const taken = new Set(
      (existing ?? []).map((p) => p.player_code?.toLowerCase()),
    );

    let code = String(args.player_code ?? "").trim().toLowerCase();
    if (!code) {
      let attempts = 0;
      do {
        code = `as-${Math.floor(1000 + Math.random() * 9000)}`;
        attempts++;
      } while (taken.has(code) && attempts < 50);
    } else if (taken.has(code)) {
      let n = 1;
      while (taken.has(`${code}-${n}`)) n++;
      code = `${code}-${n}`;
    }

    const created = await createPlayer({
      player_code: code,
      egypt_tennis_id: null,
      preferred_name_ar: preferredAr,
      preferred_name_en: preferredEn,
      full_name_ar: fullNameAr,
      full_name_en: fullNameEn,
      birth_year: args.birth_year != null ? Number(args.birth_year) : 0,
      gender: String(args.gender ?? "Male"),
      dominant_hand: String(args.dominant_hand ?? ""),
      dominant_eye: String(args.dominant_eye ?? ""),
      primary_club: args.primary_club ? String(args.primary_club).trim() : null,
      private_coach: null,
      parent_name: args.parent_name ? String(args.parent_name).trim() : null,
      parent_phone: args.parent_phone ? String(args.parent_phone).trim() : null,
      photo_url: null,
      notes: args.notes ? String(args.notes).trim() : null,
      session_price:
        args.session_price != null ? Number(args.session_price) : null,
      active: true,
    });

    return {
      result: { player_id: created.id, player_code: created.player_code, full_name_ar: created.full_name_ar },
      summary: `تم إنشاء اللاعب: ${fullNameAr} (${created.player_code})`,
    };
  }

  if (name === "list_players") {
    const q = String(args.query ?? "").trim().toLowerCase();
    const { data, error } = await supabase
      .from("players")
      .select("id, player_code, preferred_name_ar, full_name_ar, session_price, primary_club")
      .order("preferred_name_ar");
    if (error) return { result: { error: error.message } };
    const rows = (data ?? []).filter((p) =>
      !q
        ? true
        : [p.player_code, p.preferred_name_ar, p.full_name_ar, p.primary_club ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(q),
    );
    return { result: rows.slice(0, 20) };
  }

  if (name === "get_player_details") {
    const playerId = String(args.player_id ?? "");
    const [{ data: player }, packages, { data: reports }] = await Promise.all([
      supabase.from("players").select("*").eq("id", playerId).single(),
      getPackages(playerId),
      supabase
        .from("player_reports")
        .select("id, title, report_date, report_type, sessions_count, is_observation, package_id, price, is_paid, is_published")
        .eq("player_id", playerId)
        .order("report_date", { ascending: false })
        .limit(15),
    ]);
    const summary = billingSummary(packages, reports ?? []);
    return { result: { player, packages, reports: reports ?? [], billing: summary } };
  }

  if (name === "list_unpaid_balances") {
    const [{ data: players }, packages, { data: reports }] = await Promise.all([
      supabase.from("players").select("id, player_code, preferred_name_ar, full_name_ar"),
      getPackages(),
      supabase
        .from("player_reports")
        .select("id, player_id, title, package_id, price, is_paid"),
    ]);

    const balances = (players ?? [])
      .map((p) => {
        const pPkgs = packages.filter((pkg) => pkg.player_id === p.id);
        const pReps = (reports ?? []).filter((r) => r.player_id === p.id);
        const b = billingSummary(pPkgs, pReps);
        const pkgDetails = pPkgs
          .filter((pkg) => packageRemaining(pkg) > 0)
          .map((pkg) => ({
            package_id: pkg.id,
            name: pkg.name,
            remaining: packageRemaining(pkg),
          }));
        return {
          player_id: p.id,
          player_code: p.player_code,
          name: p.full_name_ar || p.preferred_name_ar,
          total_remaining: b.totalRemaining,
          singles_remaining: b.singlesRemaining,
          packages_with_balance: pkgDetails,
        };
      })
      .filter((item) => item.total_remaining > 0);

    return { result: balances };
  }

  if (name === "create_player_report") {
    const playerId = String(args.player_id ?? "");
    const title = String(args.title ?? "").trim();
    const reportType = String(args.report_type ?? "سيشن تدريب").trim();
    const isObservation =
      Boolean(args.is_observation) ||
      title.includes("مشاهدة") ||
      reportType.includes("مشاهدة");

    const sessionsCount = isObservation
      ? 0
      : args.sessions_count != null
        ? Math.max(0, Number(args.sessions_count))
        : 1;

    const packageId = isObservation
      ? null
      : args.package_id
        ? String(args.package_id)
        : null;

    let price: number | null = null;
    if (!isObservation && !packageId) {
      if (args.price != null) {
        price = Number(args.price);
      } else if (sessionsCount > 0) {
        const { data: p } = await supabase
          .from("players")
          .select("session_price")
          .eq("id", playerId)
          .single();
        if (p?.session_price != null) {
          price = Math.round(Number(p.session_price) * sessionsCount * 100) / 100;
        }
      }
    }

    const today = new Date().toISOString().split("T")[0];
    const created = await createReport({
      player_id: playerId,
      title,
      summary: args.summary ? String(args.summary) : null,
      content_markdown: String(args.content_markdown ?? ""),
      report_type: reportType,
      report_period: null,
      overall_rating:
        args.overall_rating != null ? Number(args.overall_rating) : null,
      author_name: "Ahmed Samra",
      youtube_url: null,
      report_date: today,
      is_published: args.is_published !== false,
      package_id: packageId,
      is_observation: isObservation,
      sessions_count: sessionsCount,
      price,
      is_paid: !isObservation && !packageId && Boolean(args.is_paid),
    });

    return {
      result: { created_id: created.id, title: created.title },
      summary: `تم إنشاء تقرير: ${title}`,
      createdReportId: created.id,
    };
  }

  if (name === "set_report_paid") {
    const reportId = String(args.report_id ?? "");
    const isPaid = Boolean(args.is_paid);
    await updateReport(reportId, { is_paid: isPaid });
    return {
      result: { report_id: reportId, is_paid: isPaid },
      summary: isPaid ? "تم تحديد التقرير كمدفوع" : "تم تحديد التقرير كغير مدفوع",
    };
  }

  if (name === "update_package_paid") {
    const packageId = String(args.package_id ?? "");
    const paidAmount = Math.max(0, Number(args.paid_amount ?? 0));
    await updatePackage(packageId, { paid_amount: paidAmount });
    return {
      result: { package_id: packageId, paid_amount: paidAmount },
      summary: `تم تحديث المدفوع في الباكدج إلى ${paidAmount} ج`,
    };
  }

  return { result: { error: `Unknown tool: ${name}` } };
}

export async function POST(req: Request) {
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

    for (let step = 0; step < 5; step++) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            tools: TOOLS,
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
        const { result, summary, createdReportId: newId } = await executeTool(
          fc.name,
          fc.args ?? {},
        );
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
    });
  } catch (err) {
    console.error("Coach AI error:", err);
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء معالجة الطلب." },
      { status: 500 },
    );
  }
}

export type { Player };
