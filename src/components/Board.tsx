"use client";

import { RefObject } from "react";
import { BoardItem as BoardItemType } from "@/lib/types";
import { BoardItem } from "@/components/BoardItem";
import { ItemAction } from "@/components/ItemToolbar";
import { BOARD_HEIGHT } from "@/lib/constants";

interface Props {
  items: BoardItemType[];
  boardRef: RefObject<HTMLDivElement>;
  selectedId: string | null;
  spotlightId: string | null;
  search: string;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<BoardItemType>, opts?: { immediate?: boolean }) => void;
  onAction: (item: BoardItemType, action: ItemAction | "heart") => void;
  onOpenLightbox: (item: BoardItemType) => void;
  onCheckpoint: () => void;
}

function matchesSearch(item: BoardItemType, query: string) {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    (item.text && item.text.toLowerCase().includes(q)) ||
    (item.caption && item.caption.toLowerCase().includes(q)) ||
    (item.description && item.description.toLowerCase().includes(q)) ||
    (item.location && item.location.toLowerCase().includes(q)) ||
    false
  );
}

export function Board({
  items,
  boardRef,
  selectedId,
  spotlightId,
  search,
  onSelect,
  onChange,
  onAction,
  onOpenLightbox,
  onCheckpoint,
}: Props) {
  return (
    <div className="relative overflow-x-hidden" onPointerDown={() => onSelect(null)}>
      <div
        ref={boardRef}
        className="corkboard-texture relative w-full border-[14px] border-[#7a5638]"
        style={{ height: BOARD_HEIGHT }}
      >
        {items.map((item) => (
          <BoardItem
            key={item.id}
            item={item}
            boardRef={boardRef}
            selected={selectedId === item.id}
            dimmed={!matchesSearch(item, search) && search.trim().length > 0}
            spotlight={spotlightId === item.id}
            onSelect={() => onSelect(item.id)}
            onDeselect={() => onSelect(null)}
            onChange={(patch, opts) => onChange(item.id, patch, opts)}
            onAction={(a) => onAction(item, a)}
            onOpenLightbox={() => onOpenLightbox(item)}
            onCheckpoint={onCheckpoint}
          />
        ))}
      </div>
    </div>
  );
}
