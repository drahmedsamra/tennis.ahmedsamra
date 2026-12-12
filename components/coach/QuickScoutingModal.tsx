"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mic, Send, Sparkles, Square, X } from "lucide-react";

type TargetPlayer = {
  id: string;
  name: string;
  code: string;
};

export default function QuickScoutingModal({
  player,
  onClose,
}: {
  player: TargetPlayer;
  onClose: () => void;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const submitToAi = async (opts: { text?: string; audioBlob?: Blob }) => {
    setError(null);
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("targetPlayerId", player.id);
      formData.append("targetPlayerName", player.name);
      formData.append("draftOnly", "true");
      if (opts.text?.trim()) formData.append("message", opts.text.trim());
      if (opts.audioBlob) {
        const ext = opts.audioBlob.type.includes("mp4") ? "mp4" : "webm";
        formData.append("audio", opts.audioBlob, `scouting.${ext}`);
      }

      const res = await fetch("/api/coach/ai", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "تعذر إنشاء التقرير.");
        setIsLoading(false);
        return;
      }

      if (data.createdReportId) {
        onClose();
        router.push(`/coach/reports/${data.createdReportId}/edit`);
        return;
      }

      setError(data.reply || "لم يتم إنشاء التقرير، حاول مرة أخرى بتفاصيل أوضح.");
      setIsLoading(false);
    } catch {
      setError("حدث خطأ في الاتصال بالسيرفر.");
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 0) {
          void submitToAi({ text: notes, audioBlob: blob });
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("لم يتم السماح بالوصول للميكروفون من المتصفح.");
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setIsRecording(false);
    recorderRef.current?.stop();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={() => !isLoading && !isRecording && onClose()}
      dir="rtl"
    >
      <div
        className="w-full max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Scouting Report سريع
              </h3>
              <p className="text-xs text-slate-500">
                {player.name} · <span className="font-mono">{player.code}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading || isRecording}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          سجل صوتك أو اكتب ملاحظاتك السريعة. هيتجهز التقرير كـ <b>مسودة</b> ويفتحلك مباشرة بكل التفاصيل عشان تراجعه وتقرر نشره.
        </p>

        <div className="flex justify-center py-2">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isLoading}
            className={`inline-flex items-center gap-2 rounded-2xl px-6 py-4 text-sm font-bold shadow-sm transition disabled:opacity-50 ${
              isRecording
                ? "animate-pulse bg-red-600 text-white"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {isRecording ? (
              <>
                <Square className="h-4 w-4" />
                <span>إيقاف وتجهيز التقرير ({seconds}ث)</span>
              </>
            ) : (
              <>
                <Mic className="h-5 w-5" />
                <span>اضغط للتسجيل الصوتي</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-2">
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isLoading || isRecording}
            placeholder="أو اكتب ملاحظاتك هنا... (مثال: شوفته بيلعب ماتش النهارده، الفورهاند قوي بس السيرف التاني محتاج شغل)"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void submitToAi({ text: notes })}
            disabled={isLoading || isRecording || !notes.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جاري تجهيز التقرير وفتحه للمراجعة...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>تجهيز التقرير بالكتابة</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
