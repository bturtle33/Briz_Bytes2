"use client";

import { Search, Shuffle, Undo2, Redo2, LogOut, Loader2, Clock3, Map as MapIcon } from "lucide-react";
import { AddMenu } from "@/components/AddMenu";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  saving: boolean;
  onRandomMemory: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  addMenuProps: React.ComponentProps<typeof AddMenu>;
  onLogout: () => void;
  presenceLabel: string | null;
  onOpenTimeline: () => void;
  onOpenMap: () => void;
}

export function Header({
  search,
  onSearchChange,
  saving,
  onRandomMemory,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  addMenuProps,
  onLogout,
  presenceLabel,
  onOpenTimeline,
  onOpenMap,
}: Props) {
  return (
    <header className="sticky top-0 z-[2000] flex items-center gap-2.5 flex-wrap px-4 py-2.5 backdrop-blur-md bg-[rgba(251,243,227,0.9)] border-b border-cork-dark/25 shadow-[0_4px_14px_rgba(60,40,10,0.12)]">
      <div className="font-hand font-bold text-3xl text-[#5C3A21] mr-1.5 whitespace-nowrap">
        Our <span className="text-rose">Corkboard</span>
      </div>

      {presenceLabel && (
        <span className="text-[11px] bg-sage/20 text-[#3f5a2c] px-2.5 py-1 rounded-full font-semibold whitespace-nowrap">
          💕 {presenceLabel}
        </span>
      )}

      <div className="flex items-center gap-1.5 bg-white rounded-full px-3 py-1.5 flex-1 min-w-[140px] max-w-[320px] border border-black/10">
        <Search size={14} className="opacity-50 shrink-0" />
        <input
          placeholder="Search notes & captions..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="border-none outline-none flex-1 text-sm bg-transparent min-w-0"
        />
      </div>

      <div className="flex items-center gap-1.5 ml-auto flex-wrap">
        <span className="text-[11px] opacity-55 flex items-center gap-1 text-[#5C3A21]">
          {saving ? (
            <>
              <Loader2 size={12} className="animate-spin" /> saving
            </>
          ) : (
            "saved"
          )}
        </span>

        <button
          disabled={!canUndo}
          onClick={onUndo}
          title="Undo"
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-black/10 disabled:opacity-30"
        >
          <Undo2 size={14} />
        </button>
        <button
          disabled={!canRedo}
          onClick={onRedo}
          title="Redo"
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-black/10 disabled:opacity-30"
        >
          <Redo2 size={14} />
        </button>

        <button
          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold bg-white border border-black/15"
          onClick={onRandomMemory}
        >
          <Shuffle size={13} /> Surprise me
        </button>

        <button
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-black/10"
          title="Memory timeline"
          onClick={onOpenTimeline}
        >
          <Clock3 size={14} />
        </button>
        <button
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-black/10"
          title="Our map"
          onClick={onOpenMap}
        >
          <MapIcon size={14} />
        </button>

        <AddMenu {...addMenuProps} />

        <button
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-black/10"
          title="Log out"
          onClick={onLogout}
        >
          <LogOut size={14} />
        </button>
      </div>
    </header>
  );
}
