"use client";

import { FileText, Music2, Download } from "lucide-react";
import { BoardItem } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

export function DrawingCard({ item }: { item: BoardItem }) {
  return (
    <div
      className="w-full h-full bg-[#FFFDF7] p-1.5 rounded-sm shadow-item"
      style={{ clipPath: "polygon(1% 2%, 98% 0.5%, 100% 97%, 2% 99%)" }}
    >
      {item.src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.src} alt="drawing" className="w-full h-full object-contain" draggable={false} />
      )}
    </div>
  );
}

export function AudioCard({ item }: { item: BoardItem }) {
  return (
    <div className="w-full h-full bg-[#FFF3EF] p-3 rounded-lg shadow-item flex flex-col justify-center gap-2">
      <div className="flex items-center gap-2 text-rose">
        <Music2 size={18} />
        <span className="font-kalam text-sm truncate">{item.caption || "Voice memo"}</span>
      </div>
      <audio src={item.src ?? undefined} controls className="w-full" style={{ height: 32 }} />
    </div>
  );
}

export function FileCard({ item }: { item: BoardItem }) {
  return (
    <a
      href={item.src ?? undefined}
      target="_blank"
      rel="noreferrer"
      download
      onPointerDown={(e) => e.stopPropagation()}
      className="w-full h-full bg-white p-3 rounded-lg shadow-item flex flex-col items-center justify-center gap-2 text-center border border-black/10"
    >
      <FileText size={26} className="text-ink/60" />
      <span className="text-xs font-semibold truncate w-full px-1">{item.file_name || "file"}</span>
      <span className="text-[10px] text-ink/40 flex items-center gap-1">
        <Download size={10} /> download
      </span>
    </a>
  );
}

export function DecorationCard({ item }: { item: BoardItem }) {
  if (item.deco === "tape") {
    return (
      <div
        className="w-full mt-5 shadow-sm rounded-[1px] opacity-90"
        style={{ height: 30, background: item.tape_color ?? "#E8C4A0cc", transform: "skewX(-6deg)" }}
      />
    );
  }
  return (
    <div className="w-full h-full flex items-center justify-center drop-shadow-lg leading-none" style={{ fontSize: item.w * 0.7 }}>
      {item.emoji}
    </div>
  );
}
