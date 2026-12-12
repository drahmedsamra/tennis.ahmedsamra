"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Mic,
  Send,
  Sparkles,
  Square,
} from "lucide-react";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  actionsTaken?: string[];
  isError?: boolean;
};

const QUICK_PROMPTS = [
  "إجمالي الإحصائيات والدخل والأرصدة المتبقية",
  "مين قدم طلب تسجيل جديد؟",
  "مين اللاعبين اللي عليهم رصيد متبقي؟",
  "أنشئ لاعب جديد واعمل له تقرير مشاهدة",
];

export default function CoachAiAssistant({
  isConfigured,
}: {
  isConfigured: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "أهلاً كابتن أحمد! ابعتلي رسالة صوتية أو اكتبلي أي طلب — زي إنشاء تقرير، تسجيل سيشن أو مشاهدة، معرفة الرصيد المتبقي، أو تعديل الدفع.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendRequest = async (opts: { text?: string; audioBlob?: Blob }) => {
    const userLabel =
      opts.text?.trim() || (opts.audioBlob ? "🎙️ رسالة صوتية" : "");
    if (!userLabel) return;

    const history = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", text: userLabel },
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const formData = new FormData();
      if (opts.text) formData.append("message", opts.text);
      if (opts.audioBlob) {
        const ext = opts.audioBlob.type.includes("mp4") ? "mp4" : "webm";
        formData.append("audio", opts.audioBlob, `voice.${ext}`);
      }
      formData.append("history", JSON.stringify(history));

      const res = await fetch("/api/coach/ai", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-e`,
            role: "assistant",
            text: data.error || "تعذر تنفيذ الطلب.",
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-a`,
            role: "assistant",
            text: data.reply,
            actionsTaken: data.actionsTaken,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-e`,
          role: "assistant",
          text: "حدث خطأ في الاتصال بالسيرفر.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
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
          void sendRequest({ audioBlob: blob });
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-mic`,
          role: "assistant",
          text: "لم يتم السماح بالوصول للميكروفون. فعّل إذن الميكروفون من المتصفح ثم حاول مرة أخرى.",
          isError: true,
        },
      ]);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setIsRecording(false);
    mediaRecorderRef.current?.stop();
  };

  return (
    <div className="flex flex-col gap-4">
      {!isConfigured && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">⚠️ مطلوب تفعيل مفتاح Gemini API</p>
          <p className="mt-1 text-xs leading-relaxed">
            أضف متغير البيئة <code className="font-mono font-bold">GEMINI_API_KEY</code> في
            إعدادات Vercel و <code className="font-mono">.env.local</code> عشان المساعد الصوتي والنصي يشتغل.
          </p>
        </div>
      )}

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => setInput(q)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-emerald-300 hover:text-emerald-700"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat box */}
      <div className="flex h-[55vh] min-h-[360px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-start" : "justify-end"
              }`}
            >
              <div
                className={`max-w-[85%] space-y-2 rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-emerald-600 text-white"
                    : msg.isError
                      ? "border border-red-200 bg-red-50 text-red-700"
                      : "bg-slate-100 text-slate-800"
                }`}
              >
                <p>{msg.text}</p>
                {msg.actionsTaken && msg.actionsTaken.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2">
                    {msg.actionsTaken.map((act, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {act}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-xs font-semibold text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                جاري التنفيذ...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLoading && input.trim()) {
              void sendRequest({ text: input });
            }
          }}
          className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/80 p-3"
        >
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isLoading}
            title={isRecording ? "إيقاف وإرسال الصوت" : "تسجيل أمر صوتي"}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold transition disabled:opacity-50 ${
              isRecording
                ? "animate-pulse bg-red-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
            }`}
          >
            {isRecording ? (
              <>
                <Square className="h-4 w-4" />
                <span>إيقاف ({recordingSeconds}ث)</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4 text-emerald-600" />
                <span className="hidden sm:inline">صوت</span>
              </>
            )}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading || isRecording}
            placeholder="اطلب من المساعد أي شيء... أو اضغط زر الصوت واتكلم"
            className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isLoading || isRecording || !input.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">إرسال</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export { Sparkles };
