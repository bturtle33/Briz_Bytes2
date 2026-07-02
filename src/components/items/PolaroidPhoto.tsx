"use client";

import { BoardItem } from "@/lib/types";

export function PolaroidPhoto({ item, onDoubleClick }: { item: BoardItem; onDoubleClick: () => void }) {
  return (
    <div
      className="w-full h-full bg-[#fdfdfb] p-2 pb-0 rounded-sm shadow-item flex flex-col"
      onDoubleClick={onDoubleClick}
    >
      <div
        className="flex-1 bg-gray-200 rounded-[1px] bg-cover bg-center"
        style={{ backgroundImage: item.src ? `url(${item.src})` : undefined }}
      />
      <div className="font-kalam text-sm text-center py-1.5 px-0.5 min-h-[20px] text-gray-800">
        {item.caption || "\u00A0"}
      </div>
    </div>
  );
}
