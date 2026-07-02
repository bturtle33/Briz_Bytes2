"use client";

import { useState } from "react";
import { PushPin } from "@/components/ui/Atoms";
import { daysBetween } from "@/lib/utils";

export function LoveCounter({ loveDate, onSetDate }: { loveDate: string | null; onSetDate: (d: string) => void }) {
  const [editing, setEditing] = useState(false);
  const days = daysBetween(loveDate);

  return (
    <div className="relative bg-[#FFF3EF] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam text-center -rotate-[1.2deg]">
      <PushPin className="absolute -top-1.5 left-1/2 -ml-2" />
      {editing ? (
        <input
          type="date"
          autoFocus
          value={loveDate || ""}
          onChange={(e) => onSetDate(e.target.value)}
          onBlur={() => setEditing(false)}
          className="text-sm font-body border border-black/15 rounded px-1 py-0.5"
        />
      ) : (
        <>
          <div className="font-hand font-bold text-4xl text-rose leading-none">{days !== null ? days.toLocaleString() : "—"}</div>
          <div className="text-xs opacity-70 mb-1">days of us</div>
          <button className="text-[11px] underline opacity-60 font-body" onClick={() => setEditing(true)}>
            {loveDate ? "edit date" : "set our date"}
          </button>
        </>
      )}
    </div>
  );
}
