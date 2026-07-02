"use client";

import { useState } from "react";
import { FONTS, NOTE_COLORS } from "@/lib/constants";
import { mdToHtml } from "@/lib/utils";
import { BoardItem } from "@/lib/types";

export function StickyNote({ item, onEdit }: { item: BoardItem; onEdit: (patch: Partial<BoardItem>) => void }) {
  const [editing, setEditing] = useState(false);
  const font = FONTS.find((f) => f.id === item.font) || FONTS[0];

  return (
    <div
      className="w-full h-full p-4 rounded-sm shadow-item overflow-hidden"
      style={{
        background: item.color || NOTE_COLORS[0],
        clipPath: "polygon(0.5% 1%, 99% 0%, 100% 99%, 1% 100%)",
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
    >
      {editing ? (
        <textarea
          autoFocus
          className="w-full h-full resize-none border-none outline-none bg-transparent leading-tight"
          style={{ fontFamily: font.family, fontSize: item.font_size || 20 }}
          value={item.text || ""}
          onChange={(e) => onEdit({ text: e.target.value })}
          onBlur={() => setEditing(false)}
          onPointerDown={(e) => e.stopPropagation()}
        />
      ) : (
        <div
          className="w-full h-full overflow-auto leading-tight break-words"
          style={{ fontFamily: font.family, fontSize: item.font_size || 20 }}
          dangerouslySetInnerHTML={{ __html: mdToHtml(item.text || "Double-click to write...") }}
        />
      )}
    </div>
  );
}
