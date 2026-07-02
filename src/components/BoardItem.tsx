"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BoardItem as BoardItemType } from "@/lib/types";
import { clamp } from "@/lib/utils";
import { HeartButton, MetaBadges } from "@/components/ui/Atoms";
import { ItemToolbar, ItemAction } from "@/components/ItemToolbar";
import { NoteSettings } from "@/components/popovers/NoteSettings";
import { MetaEditor } from "@/components/popovers/MetaEditor";
import { PolaroidPhoto } from "@/components/items/PolaroidPhoto";
import { VideoCard } from "@/components/items/VideoCard";
import { StickyNote } from "@/components/items/StickyNote";
import { DrawingCard, AudioCard, FileCard, DecorationCard } from "@/components/items/DecorationCard";
import { TimeCapsuleLock } from "@/components/items/TimeCapsuleLock";

interface Props {
  item: BoardItemType;
  boardRef: React.RefObject<HTMLDivElement>;
  selected: boolean;
  dimmed: boolean;
  spotlight: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  onChange: (patch: Partial<BoardItemType>, opts?: { immediate?: boolean }) => void;
  onAction: (a: ItemAction | "heart") => void;
  onOpenLightbox: () => void;
  onCheckpoint: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

export function BoardItem({
  item,
  boardRef,
  selected,
  dimmed,
  spotlight,
  onSelect,
  onDeselect,
  onChange,
  onAction,
  onOpenLightbox,
  onCheckpoint,
}: Props) {
  const dragState = useRef<{ startX: number; startY: number; origX: number; origY: number; boardW: number; boardH: number } | null>(null);
  const resizeState = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [noteSettingsOpen, setNoteSettingsOpen] = useState(false);
  const [metaOpen, setMetaOpen] = useState(false);

  const isLockedCapsule = !!item.reveal_date && item.reveal_date > today();

  const startDrag = (e: React.PointerEvent) => {
    if (item.locked) return;
    onSelect();
    onCheckpoint();
    const rect = boardRef.current!.getBoundingClientRect();
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      boardW: rect.width,
      boardH: rect.height,
    };
    setDragging(true);
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", stopDrag);
  };

  const onDragMove = (e: PointerEvent) => {
    if (!dragState.current) return;
    const { startX, startY, origX, origY, boardW, boardH } = dragState.current;
    const dxPct = ((e.clientX - startX) / boardW) * 100;
    const dyPct = ((e.clientY - startY) / boardH) * 100;
    onChange({ x: clamp(origX + dxPct, 0, 96), y: clamp(origY + dyPct, 0, 96) });
  };

  const stopDrag = () => {
    dragState.current = null;
    setDragging(false);
    window.removeEventListener("pointermove", onDragMove);
    window.removeEventListener("pointerup", stopDrag);
    onChange({}, { immediate: true });
  };

  const startResize = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (item.locked) return;
    onCheckpoint();
    resizeState.current = { startX: e.clientX, startY: e.clientY, origW: item.w, origH: item.h };
    window.addEventListener("pointermove", onResizeMove);
    window.addEventListener("pointerup", stopResize);
  };

  const onResizeMove = (e: PointerEvent) => {
    if (!resizeState.current) return;
    const { startX, startY, origW, origH } = resizeState.current;
    onChange({
      w: clamp(origW + (e.clientX - startX), 90, 520),
      h: clamp(origH + (e.clientY - startY), 90, 520),
    });
  };

  const stopResize = () => {
    resizeState.current = null;
    window.removeEventListener("pointermove", onResizeMove);
    window.removeEventListener("pointerup", stopResize);
    onChange({}, { immediate: true });
  };

  useEffect(
    () => () => {
      window.removeEventListener("pointermove", onDragMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointermove", onResizeMove);
      window.removeEventListener("pointerup", stopResize);
    },
    []
  );

  const handleAction = (a: ItemAction) => {
    if (a === "delete" || a === "duplicate" || a === "lock") onCheckpoint();
    onAction(a);
  };

  const resizable = item.type !== "decoration" || item.deco === "emoji";
  const showCaptionField = selected && !isLockedCapsule && (item.type === "photo" || item.type === "video" || item.type === "audio");
  const showDetailsButton = selected && !isLockedCapsule && ["photo", "note", "video", "drawing", "audio", "file"].includes(item.type);

  return (
    <div
      id={`item-${item.id}`}
      className={`absolute select-none ${dragging ? "cursor-grabbing" : "cursor-grab"} ${spotlight ? "animate-spotlight" : ""}`}
      style={{
        left: `${item.x}%`,
        top: `${item.y}%`,
        width: item.w,
        zIndex: selected ? 999 : item.z,
        opacity: dimmed ? 0.28 : 1,
        transform: `rotate(${item.rotation}deg)`,
        touchAction: "none",
        filter: dragging ? "drop-shadow(0 18px 14px rgba(0,0,0,0.35))" : undefined,
      }}
      onPointerDown={startDrag}
    >
      <div style={{ position: "relative", width: item.w, height: item.h }}>
        {isLockedCapsule ? (
          <TimeCapsuleLock revealDate={item.reveal_date!} />
        ) : (
          <>
            {item.type === "photo" && <PolaroidPhoto item={item} onDoubleClick={onOpenLightbox} />}
            {item.type === "video" && <VideoCard item={item} />}
            {item.type === "note" && <StickyNote item={item} onEdit={(p) => onChange(p)} />}
            {item.type === "drawing" && <DrawingCard item={item} />}
            {item.type === "audio" && <AudioCard item={item} />}
            {item.type === "file" && <FileCard item={item} />}
            {item.type === "decoration" && <DecorationCard item={item} />}
          </>
        )}

        {!item.locked && !isLockedCapsule && <HeartButton count={item.hearts} onReact={() => onAction("heart")} />}
        {!isLockedCapsule && <MetaBadges item={item} />}

        {resizable && selected && !item.locked && (
          <div
            className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-white border-2 border-rose shadow-sm"
            style={{ cursor: "nwse-resize" }}
            onPointerDown={startResize}
          />
        )}

        {showCaptionField && (
          <div className="absolute -bottom-9 left-0 right-0" onPointerDown={(e) => e.stopPropagation()}>
            <input
              type="text"
              placeholder="Add a caption..."
              value={item.caption || ""}
              onChange={(e) => onChange({ caption: e.target.value })}
              onBlur={() => onChange({}, { immediate: true })}
              className="w-full text-xs px-2 py-1 rounded-lg border border-black/15"
            />
          </div>
        )}

        {selected && item.type === "note" && !isLockedCapsule && (
          <div className="absolute top-1 right-1" onPointerDown={(e) => e.stopPropagation()}>
            <button
              className="text-[10px] underline bg-white/90 px-1.5 py-0.5 rounded"
              onClick={() => setNoteSettingsOpen((v) => !v)}
            >
              style
            </button>
            {noteSettingsOpen && <NoteSettings item={item} onEdit={(p) => onChange(p)} />}
          </div>
        )}

        {showDetailsButton && (
          <div className="absolute top-1 left-1" onPointerDown={(e) => e.stopPropagation()}>
            <button
              className="text-[10px] underline bg-white/90 px-1.5 py-0.5 rounded"
              onClick={() => setMetaOpen((v) => !v)}
            >
              details
            </button>
            <AnimatePresence>
              {metaOpen && <MetaEditor item={item} onEdit={(p) => onChange(p, { immediate: true })} onClose={() => setMetaOpen(false)} />}
            </AnimatePresence>
          </div>
        )}

        <AnimatePresence>
          {selected && (
            <div className="absolute left-1/2 -top-2" style={{ transform: "translate(-50%, -100%)" }}>
              <ItemToolbar item={item} onAction={handleAction} onClose={onDeselect} />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
