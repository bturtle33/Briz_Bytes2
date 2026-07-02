"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Image as ImageIcon, Video as VideoIcon, StickyNote as NoteIcon, PenTool, Mic, Paperclip, Plus, LucideIcon } from "lucide-react";
import { DECORATIONS, TAPE_COLORS } from "@/lib/constants";

interface Props {
  onAddPhoto: (file: File) => void;
  onAddVideo: (file: File) => void;
  onAddFile: (file: File) => void;
  onAddNote: () => void;
  onOpenDrawing: () => void;
  onOpenAudioRecorder: () => void;
  onAddDecoration: (emoji: string) => void;
  onAddTape: (color: string) => void;
}

export function AddMenu({
  onAddPhoto,
  onAddVideo,
  onAddFile,
  onAddNote,
  onOpenDrawing,
  onOpenAudioRecorder,
  onAddDecoration,
  onAddTape,
}: Props) {
  const [open, setOpen] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      <button
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold bg-rose text-white shadow-[0_3px_10px_rgba(217,83,79,0.4)]"
        onClick={() => setOpen((v) => !v)}
      >
        <Plus size={15} /> Add
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute top-11 right-0 bg-white rounded-2xl shadow-floaty p-2 flex flex-col gap-0.5 min-w-[190px] z-[3000]"
          >
            <MenuBtn icon={ImageIcon} label="Photo" onClick={() => photoRef.current?.click()} />
            <MenuBtn icon={VideoIcon} label="Video" onClick={() => videoRef.current?.click()} />
            <MenuBtn
              icon={NoteIcon}
              label="Sticky note"
              onClick={() => {
                onAddNote();
                setOpen(false);
              }}
            />
            <MenuBtn
              icon={PenTool}
              label="Doodle"
              onClick={() => {
                onOpenDrawing();
                setOpen(false);
              }}
            />
            <MenuBtn
              icon={Mic}
              label="Voice memo"
              onClick={() => {
                onOpenAudioRecorder();
                setOpen(false);
              }}
            />
            <MenuBtn icon={Paperclip} label="File" onClick={() => fileRef.current?.click()} />
            <hr className="my-1 border-black/10" />
            <div className="text-[11px] font-bold opacity-50 uppercase px-1.5">decorations</div>
            <div className="grid grid-cols-5 gap-1 px-1.5 py-1">
              {DECORATIONS.map((d) => (
                <button
                  key={d.emoji}
                  title={d.label}
                  className="text-xl py-1.5 rounded-lg hover:bg-[#F6EEDC]"
                  onClick={() => {
                    onAddDecoration(d.emoji);
                    setOpen(false);
                  }}
                >
                  {d.emoji}
                </button>
              ))}
            </div>
            <div className="text-[11px] font-bold opacity-50 uppercase px-1.5 pt-1">washi tape</div>
            <div className="flex gap-1.5 px-1.5 py-1.5">
              {TAPE_COLORS.map((c) => (
                <button
                  key={c}
                  className="w-6 h-4 rounded-sm"
                  style={{ background: c }}
                  onClick={() => {
                    onAddTape(c);
                    setOpen(false);
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <input
        ref={photoRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onAddPhoto(f);
          e.target.value = "";
          setOpen(false);
        }}
      />
      <input
        ref={videoRef}
        type="file"
        accept="video/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onAddVideo(f);
          e.target.value = "";
          setOpen(false);
        }}
      />
      <input
        ref={fileRef}
        type="file"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onAddFile(f);
          e.target.value = "";
          setOpen(false);
        }}
      />
    </div>
  );
}

function MenuBtn({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium hover:bg-[#F6EEDC] text-left" onClick={onClick}>
      <Icon size={15} /> {label}
    </button>
  );
}
