import { billingSummary, packageRemaining } from "@/lib/billing";
import { canManageReport } from "@/lib/coach-auth";
import { createClient } from "@/lib/supabase/server";
import type { CoachProfile } from "@/types/coaches";
import {
  deleteGalleryImage,
  getAllGalleryImages,
  updateGalleryImage,
} from "@/services/gallery";
import {
  createPackage,
  deletePackage,
  getPackages,
  updatePackage,
} from "@/services/packages";
import {
  createPaymentMethod,
  deletePaymentMethod,
  getPaymentMethods,
  updatePaymentMethod,
} from "@/services/payment-methods";
import {
  createPlayer,
  deletePlayer,
  updatePlayer,
} from "@/services/players";
import {
  getRegistrationRequestById,
  getRegistrationRequests,
  updateRegistrationRequestStatus,
} from "@/services/registration-requests";
import {
  createReport,
  deleteReport,
  getReportById,
  updateReport,
} from "@/services/reports";
import { createVideo } from "@/services/videos";

export const COACH_AI_SYSTEM_PROMPT = `أنت المساعد الذكي الشخصي الكامل للكابتن أحمد سمرة في لوحة تحكم أكاديمية التنس.
لديك صلاحيات كاملة لإدارة الأكاديمية بالصوت أو الكتابة (اللاعبين، التقارير والسيشنز والمشاهدات، الباكدجات، الدفع، طرق الدفع، الفيديوهات، طلبات التسجيل، المعرض، والإحصائيات).

قواعد مهمة:
1. أي إنشاء أو تعديل أو استعلام نفّذه فوراً باستخدام الأدوات المتاحة.
2. الأمان في الحذف: أي حذف نهائي (delete_player, delete_report, delete_package, delete_payment_method, delete_gallery_image) لا تنفّذه أبداً إلا إذا أكد المدرب صراحةً بعد ما تسأله! أول ما يطلب حذف، اعرض عليه اسم/عنوان العنصر واسأله "هل أنت متأكد؟"، ولما يوافق استدعِ أداة الحذف مع confirmed=true.
3. لو طلب إنشاء لاعب وتقرير معاً، أنشئ اللاعب أولاً بـ create_player (بكود small letters تلقائي لو مذكرش كود، وسيب اليد والعين فاضيين لو مذكرتهمش)، ثم أنشئ التقرير فوراً بالـ player_id.
4. تقارير "المشاهدة" (أو لو ذكر كلمة مشاهدة): اجعل is_observation=true و sessions_count=0 وبدون تكلفة أو باكدج.
5. لو ذكر مدة السيشن (مثلاً ساعتين = 2، ساعة ونص = 1.5)، مررها في sessions_count.
6. لو الصوت أو الكلام فيه مصطلحات تنس إنجليزي (Forehand, Backhand, Serve, Topspin, Split step...) اكتبها مظبوطة ونسق التقرير بـ Markdown احترافي مع عنوان وملخص.
7. رد باختصار ووضوح وباللهجة المصرية المهذبة واشرح إيه اللي اتنفذ فعلاً.`;

export const COACH_AI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: "list_players",
        description: "Search or list players by name, code, club, or phone.",
        parameters: {
          type: "OBJECT",
          properties: { query: { type: "STRING" } },
        },
      },
      {
        name: "get_player_details",
        description: "Get full profile, packages, billing, and recent reports for a player.",
        parameters: {
          type: "OBJECT",
          properties: { player_id: { type: "STRING" } },
          required: ["player_id"],
        },
      },
      {
        name: "create_player",
        description: "Create a new player (code is lowercased or auto-generated).",
        parameters: {
          type: "OBJECT",
          properties: {
            full_name_ar: { type: "STRING" },
            preferred_name_ar: { type: "STRING" },
            full_name_en: { type: "STRING" },
            preferred_name_en: { type: "STRING" },
            player_code: { type: "STRING" },
            birth_year: { type: "NUMBER" },
            gender: { type: "STRING" },
            dominant_hand: { type: "STRING" },
            dominant_eye: { type: "STRING" },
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
        name: "update_player",
        description: "Update any fields on an existing player.",
        parameters: {
          type: "OBJECT",
          properties: {
            player_id: { type: "STRING" },
            full_name_ar: { type: "STRING" },
            preferred_name_ar: { type: "STRING" },
            player_code: { type: "STRING" },
            birth_year: { type: "NUMBER" },
            gender: { type: "STRING" },
            dominant_hand: { type: "STRING" },
            dominant_eye: { type: "STRING" },
            primary_club: { type: "STRING" },
            private_coach: { type: "STRING" },
            parent_name: { type: "STRING" },
            parent_phone: { type: "STRING" },
            session_price: { type: "NUMBER" },
            notes: { type: "STRING" },
            active: { type: "BOOLEAN" },
          },
          required: ["player_id"],
        },
      },
      {
        name: "delete_player",
        description: "Permanently delete a player and all their reports/packages. Requires confirmed=true.",
        parameters: {
          type: "OBJECT",
          properties: {
            player_id: { type: "STRING" },
            confirmed: { type: "BOOLEAN" },
          },
          required: ["player_id", "confirmed"],
        },
      },
      {
        name: "create_player_report",
        description: "Create a report, session, or observation report for a player.",
        parameters: {
          type: "OBJECT",
          properties: {
            player_id: { type: "STRING" },
            title: { type: "STRING" },
            summary: { type: "STRING" },
            content_markdown: { type: "STRING" },
            report_type: { type: "STRING" },
            overall_rating: { type: "NUMBER" },
            sessions_count: { type: "NUMBER" },
            is_observation: { type: "BOOLEAN" },
            package_id: { type: "STRING" },
            price: { type: "NUMBER" },
            is_paid: { type: "BOOLEAN" },
            is_published: { type: "BOOLEAN" },
            youtube_url: { type: "STRING" },
          },
          required: ["player_id", "title", "content_markdown"],
        },
      },
      {
        name: "update_report",
        description: "Update an existing report (publish/unpublish, edit text, hours, cost, paid, package).",
        parameters: {
          type: "OBJECT",
          properties: {
            report_id: { type: "STRING" },
            title: { type: "STRING" },
            summary: { type: "STRING" },
            content_markdown: { type: "STRING" },
            report_type: { type: "STRING" },
            overall_rating: { type: "NUMBER" },
            sessions_count: { type: "NUMBER" },
            is_observation: { type: "BOOLEAN" },
            package_id: { type: "STRING" },
            price: { type: "NUMBER" },
            is_paid: { type: "BOOLEAN" },
            is_published: { type: "BOOLEAN" },
          },
          required: ["report_id"],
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
        name: "delete_report",
        description: "Permanently delete a report. Requires confirmed=true.",
        parameters: {
          type: "OBJECT",
          properties: {
            report_id: { type: "STRING" },
            confirmed: { type: "BOOLEAN" },
          },
          required: ["report_id", "confirmed"],
        },
      },
      {
        name: "add_video_to_report",
        description: "Attach a YouTube video to an existing report.",
        parameters: {
          type: "OBJECT",
          properties: {
            report_id: { type: "STRING" },
            title: { type: "STRING" },
            youtube_url: { type: "STRING" },
            description: { type: "STRING" },
          },
          required: ["report_id", "title", "youtube_url"],
        },
      },
      {
        name: "create_package",
        description: "Create a training package for a player.",
        parameters: {
          type: "OBJECT",
          properties: {
            player_id: { type: "STRING" },
            name: { type: "STRING" },
            sessions_count: { type: "NUMBER" },
            price: { type: "NUMBER" },
            original_price: { type: "NUMBER" },
            paid_amount: { type: "NUMBER" },
            notes: { type: "STRING" },
          },
          required: ["player_id", "name", "sessions_count", "price"],
        },
      },
      {
        name: "update_package",
        description: "Update package details or paid_amount.",
        parameters: {
          type: "OBJECT",
          properties: {
            package_id: { type: "STRING" },
            name: { type: "STRING" },
            sessions_count: { type: "NUMBER" },
            price: { type: "NUMBER" },
            paid_amount: { type: "NUMBER" },
            notes: { type: "STRING" },
          },
          required: ["package_id"],
        },
      },
      {
        name: "delete_package",
        description: "Delete a package (does not delete linked reports). Requires confirmed=true.",
        parameters: {
          type: "OBJECT",
          properties: {
            package_id: { type: "STRING" },
            confirmed: { type: "BOOLEAN" },
          },
          required: ["package_id", "confirmed"],
        },
      },
      {
        name: "list_unpaid_balances",
        description: "List all players with remaining unpaid balances.",
        parameters: { type: "OBJECT", properties: {} },
      },
      {
        name: "academy_summary",
        description: "Get overall academy stats: players, reports, total hours, collected vs remaining revenue, pending registrations.",
        parameters: { type: "OBJECT", properties: {} },
      },
      {
        name: "list_payment_methods",
        description: "List configured payment methods.",
        parameters: { type: "OBJECT", properties: {} },
      },
      {
        name: "create_payment_method",
        description: "Add a new payment method for players.",
        parameters: {
          type: "OBJECT",
          properties: {
            title: { type: "STRING" },
            account_info: { type: "STRING" },
            notes: { type: "STRING" },
            is_active: { type: "BOOLEAN" },
          },
          required: ["title", "account_info"],
        },
      },
      {
        name: "update_payment_method",
        description: "Edit or show/hide a payment method.",
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING" },
            title: { type: "STRING" },
            account_info: { type: "STRING" },
            notes: { type: "STRING" },
            is_active: { type: "BOOLEAN" },
          },
          required: ["id"],
        },
      },
      {
        name: "delete_payment_method",
        description: "Delete a payment method. Requires confirmed=true.",
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING" },
            confirmed: { type: "BOOLEAN" },
          },
          required: ["id", "confirmed"],
        },
      },
      {
        name: "list_registrations",
        description: "List player registration requests (optionally filtered by status: pending, approved, rejected).",
        parameters: {
          type: "OBJECT",
          properties: { status: { type: "STRING" } },
        },
      },
      {
        name: "approve_registration",
        description: "Approve a pending registration request, create the player, and return player code & WhatsApp welcome text.",
        parameters: {
          type: "OBJECT",
          properties: {
            request_id: { type: "STRING" },
            custom_code: { type: "STRING" },
          },
          required: ["request_id"],
        },
      },
      {
        name: "update_registration_status",
        description: "Change a registration request status (pending, approved, rejected).",
        parameters: {
          type: "OBJECT",
          properties: {
            request_id: { type: "STRING" },
            status: { type: "STRING" },
          },
          required: ["request_id", "status"],
        },
      },
      {
        name: "list_gallery_images",
        description: "List gallery images.",
        parameters: { type: "OBJECT", properties: {} },
      },
      {
        name: "update_gallery_image",
        description: "Update a gallery image title, order, or visibility (is_active).",
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING" },
            title_ar: { type: "STRING" },
            display_order: { type: "NUMBER" },
            is_active: { type: "BOOLEAN" },
          },
          required: ["id"],
        },
      },
      {
        name: "delete_gallery_image",
        description: "Delete a gallery image. Requires confirmed=true.",
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING" },
            confirmed: { type: "BOOLEAN" },
          },
          required: ["id", "confirmed"],
        },
      },
    ],
  },
];

function confirmGuard(confirmed: unknown) {
  if (confirmed !== true) {
    return {
      result: {
        requires_confirmation: true,
        message: "Ask the coach for explicit confirmation before calling this delete tool with confirmed=true.",
      },
    };
  }
  return null;
}

async function generateUniqueCode(
  supabase: Awaited<ReturnType<typeof createClient>>,
  requested?: string,
) {
  const { data: existing } = await supabase.from("players").select("player_code");
  const taken = new Set((existing ?? []).map((p) => p.player_code?.toLowerCase()));
  let code = (requested ?? "").trim().toLowerCase();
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
  return code;
}

export async function executeCoachAiTool(
  name: string,
  args: Record<string, unknown>,
  coach: CoachProfile,
): Promise<{ result: unknown; summary?: string; createdReportId?: string }> {
  const supabase = await createClient();

  switch (name) {
    case "list_players": {
      const q = String(args.query ?? "").trim().toLowerCase();
      const { data, error } = await supabase
        .from("players")
        .select("id, player_code, preferred_name_ar, full_name_ar, session_price, primary_club, parent_phone")
        .order("preferred_name_ar");
      if (error) return { result: { error: error.message } };
      const rows = (data ?? []).filter((p) =>
        !q
          ? true
          : [p.player_code, p.preferred_name_ar, p.full_name_ar, p.primary_club ?? "", p.parent_phone ?? ""]
              .join(" ")
              .toLowerCase()
              .includes(q),
      );
      return { result: rows.slice(0, 25) };
    }

    case "get_player_details": {
      const playerId = String(args.player_id ?? "");
      const [{ data: player }, packages, { data: reports }] = await Promise.all([
        supabase.from("players").select("*").eq("id", playerId).single(),
        getPackages(playerId),
        supabase
          .from("player_reports")
          .select("id, title, report_date, report_type, sessions_count, is_observation, package_id, price, is_paid, is_published, overall_rating")
          .eq("player_id", playerId)
          .order("report_date", { ascending: false })
          .limit(20),
      ]);
      return {
        result: {
          player,
          packages,
          reports: reports ?? [],
          billing: billingSummary(packages, reports ?? []),
        },
      };
    }

    case "create_player": {
      const fullNameAr = String(args.full_name_ar ?? "").trim();
      const firstName = fullNameAr.split(/\s+/)[0] || fullNameAr || "لاعب";
      const preferredAr = String(args.preferred_name_ar ?? firstName).trim();
      const fullNameEn = String(args.full_name_en ?? fullNameAr).trim();
      const preferredEn = String(args.preferred_name_en ?? preferredAr).trim();
      const code = await generateUniqueCode(supabase, args.player_code ? String(args.player_code) : undefined);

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
        session_price: args.session_price != null ? Number(args.session_price) : null,
        active: true,
      });

      return {
        result: { player_id: created.id, player_code: created.player_code, full_name_ar: created.full_name_ar },
        summary: `تم إنشاء اللاعب: ${fullNameAr} (${created.player_code})`,
      };
    }

    case "update_player": {
      const { player_id, ...rest } = args;
      const id = String(player_id ?? "");
      const patch: Record<string, unknown> = { ...rest };
      if (typeof patch.player_code === "string") {
        patch.player_code = patch.player_code.trim().toLowerCase();
      }
      await updatePlayer(id, patch);
      return { result: { updated: id }, summary: "تم تحديث بيانات اللاعب" };
    }

    case "delete_player": {
      if (coach.role !== "admin") {
        return { result: { error: "غير مصرح: حذف اللاعبين متاح للأدمن فقط." } };
      }
      const guard = confirmGuard(args.confirmed);
      if (guard) return guard;
      await deletePlayer(String(args.player_id ?? ""));
      return { result: { deleted: true }, summary: "تم حذف اللاعب نهائياً" };
    }

    case "create_player_report": {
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
        overall_rating: args.overall_rating != null ? Number(args.overall_rating) : null,
        author_name: coach.display_name,
        author_username: coach.username,
        youtube_url: args.youtube_url ? String(args.youtube_url).trim() : null,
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
        summary: `تم إنشاء التقرير: ${title}`,
        createdReportId: created.id,
      };
    }

    case "update_report": {
      const { report_id, ...rest } = args;
      const id = String(report_id ?? "");
      const existing = await getReportById(id);
      if (!canManageReport(coach, existing?.author_username)) {
        return { result: { error: "غير مصرح: هذا التقرير كتبه مدرب آخر ولا يمكنك تعديله." } };
      }
      await updateReport(id, rest);
      return { result: { updated: id }, summary: "تم تحديث التقرير" };
    }

    case "set_report_paid": {
      const reportId = String(args.report_id ?? "");
      const existing = await getReportById(reportId);
      if (!canManageReport(coach, existing?.author_username)) {
        return { result: { error: "غير مصرح: هذا التقرير كتبه مدرب آخر ولا يمكنك تعديل حالة دفعه." } };
      }
      const isPaid = Boolean(args.is_paid);
      await updateReport(reportId, { is_paid: isPaid });
      return {
        result: { report_id: reportId, is_paid: isPaid },
        summary: isPaid ? "تم تحديد التقرير كمدفوع" : "تم تحديد التقرير كغير مدفوع",
      };
    }

    case "delete_report": {
      const reportId = String(args.report_id ?? "");
      const existing = await getReportById(reportId);
      if (!canManageReport(coach, existing?.author_username)) {
        return { result: { error: "غير مصرح: هذا التقرير كتبه مدرب آخر ولا يمكنك حذفه." } };
      }
      const guard = confirmGuard(args.confirmed);
      if (guard) return guard;
      await deleteReport(reportId);
      return { result: { deleted: true }, summary: "تم حذف التقرير نهائياً" };
    }

    case "add_video_to_report": {
      const v = await createVideo({
        report_id: String(args.report_id ?? ""),
        title: String(args.title ?? "").trim(),
        youtube_url: String(args.youtube_url ?? "").trim(),
        description: args.description ? String(args.description).trim() : null,
        sort_order: 1,
      });
      return { result: { video_id: v.id }, summary: `تم إضافة فيديو: ${v.title}` };
    }

    case "create_package": {
      await createPackage({
        player_id: String(args.player_id ?? ""),
        name: String(args.name ?? "باكدج"),
        sessions_count: Math.max(1, Math.floor(Number(args.sessions_count ?? 1))),
        original_price: args.original_price != null ? Number(args.original_price) : null,
        price: Math.max(0, Number(args.price ?? 0)),
        paid_amount: Math.max(0, Number(args.paid_amount ?? 0)),
        notes: args.notes ? String(args.notes) : null,
      });
      return { result: { created: true }, summary: `تم إنشاء باكدج: ${args.name}` };
    }

    case "update_package": {
      const { package_id, ...rest } = args;
      await updatePackage(String(package_id ?? ""), rest);
      return { result: { updated: package_id }, summary: "تم تحديث الباكدج" };
    }

    case "delete_package": {
      if (coach.role !== "admin") {
        return { result: { error: "غير مصرح: حذف الباكدجات متاح للأدمن فقط." } };
      }
      const guard = confirmGuard(args.confirmed);
      if (guard) return guard;
      await deletePackage(String(args.package_id ?? ""));
      return { result: { deleted: true }, summary: "تم حذف الباكدج" };
    }

    case "list_unpaid_balances": {
      const [{ data: players }, packages, { data: reports }] = await Promise.all([
        supabase.from("players").select("id, player_code, preferred_name_ar, full_name_ar"),
        getPackages(),
        supabase.from("player_reports").select("id, player_id, title, package_id, price, is_paid"),
      ]);
      const balances = (players ?? [])
        .map((p) => {
          const pPkgs = packages.filter((pkg) => pkg.player_id === p.id);
          const pReps = (reports ?? []).filter((r) => r.player_id === p.id);
          const b = billingSummary(pPkgs, pReps);
          return {
            player_id: p.id,
            player_code: p.player_code,
            name: p.full_name_ar || p.preferred_name_ar,
            total_remaining: b.totalRemaining,
            singles_remaining: b.singlesRemaining,
            packages_with_balance: pPkgs
              .filter((pkg) => packageRemaining(pkg) > 0)
              .map((pkg) => ({ package_id: pkg.id, name: pkg.name, remaining: packageRemaining(pkg) })),
          };
        })
        .filter((item) => item.total_remaining > 0);
      return { result: balances };
    }

    case "academy_summary": {
      const [{ data: players }, { data: reports }, packages, { data: regs }] = await Promise.all([
        supabase.from("players").select("id, active"),
        supabase.from("player_reports").select("id, sessions_count, price, is_paid, package_id, is_published"),
        getPackages(),
        supabase.from("player_registration_requests").select("id, status"),
      ]);
      const totalHours = (reports ?? []).reduce(
        (s, r) => s + (r.sessions_count != null ? Number(r.sessions_count) : 0),
        0,
      );
      const singlesPaid = (reports ?? [])
        .filter((r) => !r.package_id && r.price && r.is_paid)
        .reduce((s, r) => s + Number(r.price), 0);
      const packagesPaid = packages.reduce((s, p) => s + Number(p.paid_amount || 0), 0);
      const billing = billingSummary(packages, reports ?? []);
      return {
        result: {
          players_count: players?.length ?? 0,
          reports_count: reports?.length ?? 0,
          total_hours: Math.round(totalHours * 10) / 10,
          collected_total: singlesPaid + packagesPaid,
          remaining_total: billing.totalRemaining,
          pending_registrations: (regs ?? []).filter((r) => r.status === "pending").length,
        },
      };
    }

    case "list_payment_methods":
      return { result: await getPaymentMethods(false) };

    case "create_payment_method": {
      await createPaymentMethod({
        title: String(args.title ?? ""),
        account_info: String(args.account_info ?? ""),
        notes: args.notes ? String(args.notes) : null,
        is_active: args.is_active !== false,
        sort_order: 0,
      });
      return { result: { created: true }, summary: `تمت إضافة طريقة دفع: ${args.title}` };
    }

    case "update_payment_method": {
      const { id, ...rest } = args;
      await updatePaymentMethod(String(id ?? ""), rest);
      return { result: { updated: id }, summary: "تم تحديث طريقة الدفع" };
    }

    case "delete_payment_method": {
      if (coach.role !== "admin") {
        return { result: { error: "غير مصرح: حذف طرق الدفع متاح للأدمن فقط." } };
      }
      const guard = confirmGuard(args.confirmed);
      if (guard) return guard;
      await deletePaymentMethod(String(args.id ?? ""));
      return { result: { deleted: true }, summary: "تم حذف طريقة الدفع" };
    }

    case "list_registrations": {
      const status = args.status
        ? (String(args.status) as "pending" | "approved" | "rejected")
        : undefined;
      return {
        result: await getRegistrationRequests(status ? { status } : undefined),
      };
    }

    case "approve_registration": {
      const reqId = String(args.request_id ?? "");
      const request = await getRegistrationRequestById(reqId);
      if (!request) return { result: { error: "طلب التسجيل غير موجود." } };
      const code = await generateUniqueCode(
        supabase,
        args.custom_code
          ? String(args.custom_code)
          : request.preferred_player_code ?? undefined,
      );
      const firstName = (request.player_name || "").trim().split(/\s+/)[0] || "لاعب";
      const birthYear = request.date_of_birth
        ? new Date(request.date_of_birth).getFullYear()
        : new Date().getFullYear() - (request.age || 10);

      const created = await createPlayer({
        player_code: code,
        egypt_tennis_id: request.egypt_tennis_id
          ? Number(String(request.egypt_tennis_id).replace(/\D/g, "")) || null
          : null,
        preferred_name_ar: firstName,
        preferred_name_en: firstName,
        full_name_ar: request.player_name,
        full_name_en: request.player_name,
        birth_year: birthYear,
        gender: request.gender === "Female" || request.gender === "أنثى" ? "Female" : "Male",
        dominant_hand: "",
        dominant_eye: "",
        primary_club: request.current_club || null,
        private_coach: request.previous_coach || null,
        parent_name: request.parent_name || null,
        parent_phone: request.mobile_number || null,
        photo_url: null,
        notes: request.additional_notes || null,
        session_price: null,
        active: true,
      });
      await updateRegistrationRequestStatus(reqId, "approved");
      return {
        result: { player_id: created.id, player_code: created.player_code, portal_url: `https://tennis.ahmedsamra.com/?player=${created.player_code}` },
        summary: `تم قبول تسجيل ${request.player_name} (${created.player_code})`,
      };
    }

    case "update_registration_status": {
      const reqId = String(args.request_id ?? "");
      const status = String(args.status ?? "pending") as "pending" | "approved" | "rejected";
      await updateRegistrationRequestStatus(reqId, status);
      return { result: { updated: reqId, status }, summary: `تم تغيير حالة الطلب إلى ${status}` };
    }

    case "list_gallery_images":
      return { result: await getAllGalleryImages() };

    case "update_gallery_image": {
      const { id, ...rest } = args;
      await updateGalleryImage(String(id ?? ""), rest);
      return { result: { updated: id }, summary: "تم تحديث صورة المعرض" };
    }

    case "delete_gallery_image": {
      const guard = confirmGuard(args.confirmed);
      if (guard) return guard;
      await deleteGalleryImage(String(args.id ?? ""));
      return { result: { deleted: true }, summary: "تم حذف الصورة من المعرض" };
    }

    default:
      return { result: { error: `Unknown tool: ${name}` } };
  }
}
