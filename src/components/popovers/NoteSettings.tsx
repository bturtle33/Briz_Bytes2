"use client";

import { FONTS, NOTE_COLORS } from "@/lib/constants";
import { BoardItem } from "@/lib/types";

export function NoteSettings({ item, onEdit }: { item: BoardItem; onEdit: (patch: Partial<BoardItem>) => void }) {
  return (
    <div
      className="absolute top-full left-0 mt-6 bg-white rounded-xl p-2.5 shadow-floaty w-[210px] z-40 flex flex-col gap-2"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex gap-1.5">
        {NOTE_COLORS.map((c) => (
          <button
            key={c}
            className="w-5 h-5 rounded-full shadow-sm shrink-0"
            style={{ background: c, outline: item.color === c ? "2px solid #4A3F35" : "none" }}
            onClick={() => onEdit({ color: c })}
          />
        ))}
      </div>
      <div className="flex gap-1.5">
        {FONTS.map((f) => (
          <button
            key={f.id}
            className={`px-2 py-1 rounded-lg text-xs border ${item.font === f.id ? "bg-rose text-white border-rose" : "bg-white border-black/15"}`}
            style={{ fontFamily: f.family }}
            onClick={() => onEdit({ font: f.id })}
          >
            Aa
          </button>
        ))}
      </div>
      <input
        type="range"
        min={12}
        max={34}
        value={item.font_size || 20}
        onChange={(e) => onEdit({ font_size: Number(e.target.value) })}
      />
    </div>
  );
}
