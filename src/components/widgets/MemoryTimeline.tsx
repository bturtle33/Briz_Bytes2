"use client";

import { X, Clock3 } from "lucide-react";
import { ModalBackdrop } from "@/components/modals/ModalBackdrop";
import { BoardItem } from "@/lib/types";

export function MemoryTimeline({ items, onClose }: { items: BoardItem[]; onClose: () => void }) {
  const sorted = [...items]
    .filter((i) => ["photo", "video", "note", "drawing", "audio"].includes(i.type))
    .sort((a, b) => (a.memory_date || a.created_at).localeCompare(b.memory_date || b.created_at));

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="bg-paper rounded-2xl p-5 w-[min(520px,92vw)] max-h-[85vh] overflow-y-auto shadow-floaty">
        <div className="flex justify-between items-center font-hand text-2xl mb-3 sticky top-0 bg-paper">
          <span className="flex items-center gap-2">
            <Clock3 size={20} /> Memory timeline
          </span>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {sorted.length === 0 && <p className="text-sm text-ink/50">No dated memories yet — add a date to an item's details.</p>}
        <div className="flex flex-col gap-3">
          {sorted.map((item) => (
            <div key={item.id} className="flex gap-3 items-start border-b border-black/10 pb-3">
              <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden bg-gray-100 flex items-center justify-center text-2xl">
                {item.type === "photo" && item.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.src} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span>{item.mood || (item.type === "note" ? "📝" : item.type === "video" ? "🎬" : "🎨")}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-ink/50 font-body">
                  {item.memory_date || new Date(item.created_at).toLocaleDateString()}
                  {item.location && <span> · {item.location}</span>}
                </div>
                <div className="font-kalam text-lg truncate">{item.caption || item.text || item.description || "a memory"}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ModalBackdrop>
  );
}
