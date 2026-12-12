"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canManageReport, requireCoach } from "@/lib/coach-auth";
import {
  createReport,
  deleteReport as deleteReportService,
  getReportById,
  updateReport as updateReportService,
} from "@/services/reports";
import { syncReportVideos, type SyncVideoInput } from "@/services/videos";
import type { NewReport } from "@/types/reports";

function parseVideos(formData: FormData): SyncVideoInput[] {
  const raw = formData.get("videos_json")?.toString();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item, idx) => ({
        title: item.title ? String(item.title).trim() : "",
        youtube_url: item.youtube_url ? String(item.youtube_url).trim() : "",
        description: item.description ? String(item.description).trim() : null,
        sort_order: Number(item.sort_order) || idx + 1,
      }));
    }
  } catch (err) {
    console.error("Error parsing videos_json:", err);
  }
  return [];
}

function buildReport(
  formData: FormData,
  fallbackAuthorName: string,
  authorUsername: string,
): NewReport {
  const title = formData.get("title")?.toString().trim() ?? "";
  const reportType = formData.get("report_type")?.toString().trim() ?? "";
  const isObservation =
    formData.get("is_observation") === "on" ||
    title.includes("مشاهدة") ||
    reportType.includes("مشاهدة");

  return {
    player_id: formData.get("player_id")?.toString() ?? "",
    title,
    summary: formData.get("summary")?.toString().trim() || null,
    content_markdown: formData.get("content_markdown")?.toString().trim() ?? "",
    report_type: reportType,
    report_period: formData.get("report_period")?.toString().trim() || null,
    overall_rating: formData.get("overall_rating")
      ? Number(formData.get("overall_rating"))
      : null,
    author_name:
      formData.get("author_name")?.toString().trim() || fallbackAuthorName,
    author_username: authorUsername,
    youtube_url: formData.get("youtube_url")?.toString().trim() || null,
    report_date: formData.get("report_date")?.toString() ?? "",
    is_published: formData.get("is_published") === "on",
    package_id: isObservation
      ? null
      : formData.get("package_id")?.toString() || null,
    is_observation: isObservation,
    sessions_count: isObservation
      ? 0
      : (() => {
          const raw = formData.get("sessions_count")?.toString().trim();
          return raw !== undefined && raw !== "" ? Math.max(0, Number(raw)) : 0;
        })(),
    // Cost / paid status only apply to non-observation single sessions
    price:
      !isObservation &&
      !formData.get("package_id") &&
      formData.get("price")?.toString().trim()
        ? Number(formData.get("price"))
        : null,
    is_paid:
      !isObservation &&
      !formData.get("package_id") &&
      formData.get("is_paid") === "on",
  };
}

export async function saveReport(formData: FormData) {
  const coach = await requireCoach();
  const report = buildReport(formData, coach.display_name, coach.username);
  const videos = parseVideos(formData);

  // If videos were provided, ensure the primary youtube_url is filled
  if (videos.length > 0 && videos[0].youtube_url) {
    report.youtube_url = videos[0].youtube_url;
  }

  const created = await createReport(report);

  if (created?.id && videos.length > 0) {
    await syncReportVideos(created.id, videos);
  }

  revalidatePath("/coach/reports");
  revalidatePath("/coach/videos");
  revalidatePath("/coach");

  redirect(created?.id ? `/coach/reports/${created.id}` : "/coach/reports");
}

export async function updateReport(id: string, formData: FormData) {
  const coach = await requireCoach();
  const existing = await getReportById(id);
  if (!canManageReport(coach, existing?.author_username)) {
    throw new Error("غير مصرح بتعديل تقرير مدرب آخر.");
  }

  const report = buildReport(
    formData,
    existing?.author_name ?? coach.display_name,
    existing?.author_username ?? coach.username,
  );
  const videos = parseVideos(formData);

  if (videos.length > 0 && videos[0].youtube_url) {
    report.youtube_url = videos[0].youtube_url;
  }

  await updateReportService(id, report);
  await syncReportVideos(id, videos);

  revalidatePath("/coach/reports");
  revalidatePath(`/coach/reports/${id}`);
  revalidatePath("/coach/videos");
  revalidatePath("/coach");

  redirect(`/coach/reports/${id}`);
}

export async function toggleReportPaid(
  reportId: string,
  nextPaid: boolean,
  playerId?: string,
) {
  const coach = await requireCoach();
  const existing = await getReportById(reportId);
  if (!canManageReport(coach, existing?.author_username)) {
    throw new Error("غير مصرح بتعديل تقرير مدرب آخر.");
  }

  await updateReportService(reportId, { is_paid: nextPaid });

  revalidatePath("/coach/reports");
  revalidatePath(`/coach/reports/${reportId}`);
  revalidatePath("/coach");
  if (playerId) {
    revalidatePath(`/coach/players/${playerId}`);
  }
  revalidatePath("/");
  revalidatePath("/anas");
}

export async function removeReport(
  reportId: string,
  playerId?: string,
  redirectTo?: string,
) {
  const coach = await requireCoach();
  const existing = await getReportById(reportId);
  if (!canManageReport(coach, existing?.author_username)) {
    throw new Error("غير مصرح بحذف تقرير مدرب آخر.");
  }

  await deleteReportService(reportId);

  revalidatePath("/coach/reports");
  revalidatePath("/coach/videos");
  revalidatePath("/coach");
  if (playerId) {
    revalidatePath(`/coach/players/${playerId}`);
  }
  revalidatePath("/");
  revalidatePath("/anas");

  if (redirectTo) {
    redirect(redirectTo);
  }
}
