"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, MapPin, Heart, LucideIcon } from "lucide-react";
import { BoardItem } from "@/lib/types";
import { uid, rand } from "@/lib/utils";

export function PushPin({ color = "#D9534F", size = 16, className = "" }: { color?: string; size?: number; className?: string }) {
  return (
    <div
      className={`rounded-full shadow-pin border border-black/15 ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 30%, #fff8, ${color} 60%, #0003)`,
      }}
    />
  );
}

export function IconBtn({
  icon: Icon,
  label,
  onClick,
  active,
  danger,
  size = 15,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  size?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`w-7 h-7 flex items-center justify-center rounded-lg text-white transition-colors
        ${active ? "bg-white/30" : "hover:bg-white/20"}
        ${danger ? "hover:bg-rose/70" : ""}`}
    >
      <Icon size={size} strokeWidth={2.2} />
    </button>
  );
}

export function MetaBadges({ item }: { item: BoardItem }) {
  if (!item.memory_date && !item.location && !item.mood) return null;
  return (
    <div className="absolute -bottom-5 left-0.5 flex gap-1.5 text-[10px] bg-white/90 px-1.5 py-0.5 rounded-lg text-gray-600 shadow-sm whitespace-nowrap">
      {item.mood && <span>{item.mood}</span>}
      {item.memory_date && (
        <span className="flex items-center gap-0.5">
          <Calendar size={9} /> {item.memory_date}
        </span>
      )}
      {item.location && (
        <span className="flex items-center gap-0.5">
          <MapPin size={9} /> {item.location}
        </span>
      )}
    </div>
  );
}

export function HeartButton({ count, onReact }: { count: number; onReact: () => void }) {
  const [pops, setPops] = useState<string[]>([]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const id = uid();
    setPops((p) => [...p, id]);
    setTimeout(() => setPops((p) => p.filter((x) => x !== id)), 900);
    onReact();
  };

  return (
    <button
      className="absolute bottom-1.5 right-1.5 flex items-center gap-1 bg-white/85 px-1.5 py-1 rounded-full text-[11px] font-semibold shadow-sm"
      onClick={handleClick}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <Heart size={13} fill={count > 0 ? "#D9534F" : "none"} color="#D9534F" strokeWidth={2.2} />
      {count > 0 && <span>{count}</span>}
      <AnimatePresence>
        {pops.map((pid) => (
          <motion.span
            key={pid}
            className="absolute right-1 bottom-3 text-sm pointer-events-none"
            initial={{ opacity: 1, y: 0, x: 0, scale: 0.6 }}
            animate={{ opacity: 0, y: -38, x: rand(-10, 10), scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            💗
          </motion.span>
        ))}
      </AnimatePresence>
    </button>
  );
}
