"use client";

import { useRef, useState } from "react";
import { X, Mic, Square, Check, Loader2 } from "lucide-react";
import { ModalBackdrop } from "./ModalBackdrop";

export function AudioRecorderModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (blob: Blob) => void;
}) {
  const [status, setStatus] = useState<"idle" | "recording" | "recorded" | "error">("idle");
  const [seconds, setSeconds] = useState(0);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunks.current = [];
      recorder.ondataavailable = (e) => chunks.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        setRecordedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorder.current = recorder;
      setStatus("recording");
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setStatus("error");
    }
  };

  const stop = () => {
    mediaRecorder.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setStatus("recorded");
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="bg-paper rounded-2xl p-6 w-[min(360px,90vw)] shadow-floaty text-center">
        <div className="flex justify-between items-center font-hand text-2xl mb-4">
          <span>Voice memo</span>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {status === "error" && (
          <p className="text-rose text-sm mb-3">Couldn&apos;t access your microphone. Check browser permissions.</p>
        )}

        {status !== "recorded" ? (
          <button
            onClick={status === "recording" ? stop : start}
            className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white shadow-floaty transition-transform ${
              status === "recording" ? "bg-rose scale-110 animate-pulse" : "bg-sage"
            }`}
          >
            {status === "recording" ? <Square size={24} fill="white" /> : <Mic size={26} />}
          </button>
        ) : (
          <audio src={previewUrl ?? undefined} controls className="w-full mb-3" />
        )}

        {status === "recording" && <p className="mt-3 text-sm text-ink/60">{seconds}s — tap to stop</p>}

        {status === "recorded" && recordedBlob && (
          <div className="flex gap-2 justify-center mt-2">
            <button
              className="px-3 py-1.5 rounded-full text-sm bg-white border border-black/15"
              onClick={() => {
                setStatus("idle");
                setRecordedBlob(null);
              }}
            >
              Re-record
            </button>
            <button
              className="px-3 py-1.5 rounded-full text-sm bg-rose text-white font-semibold flex items-center gap-1.5"
              onClick={() => onSave(recordedBlob)}
            >
              <Check size={14} /> Pin to board
            </button>
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
}
