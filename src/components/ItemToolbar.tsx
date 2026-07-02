"use client";

import { motion } from "framer-motion";
import { ChevronUp, ChevronDown, RotateCw, Copy, Lock, Unlock, Trash2, X } from "lucide-react";
import { IconBtn } from "@/components/ui/Atoms";
import { BoardItem } from "@/lib/types";

export type ItemAction = "front" | "back" | "rotate" | "duplicate" | "lock" | "delete";

export function ItemToolbar({
  item,
  onAction,
  onClose,
}: {
  item: BoardItem;
  onAction: (a: ItemAction) => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className="flex gap-0.5 bg-[#3A2E20] p-1.5 rounded-xl shadow-floaty whitespace-nowrap"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <IconBtn icon={ChevronUp} label="Bring to front" onClick={() => onAction("front")} />
      <IconBtn icon={ChevronDown} label="Send behind" onClick={() => onAction("back")} />
      <IconBtn icon={RotateCw} label="Rotate" onClick={() => onAction("rotate")} />
      <IconBtn icon={Copy} label="Duplicate" onClick={() => onAction("duplicate")} />
      <IconBtn
        icon={item.locked ? Lock : Unlock}
        label={item.locked ? "Unlock" : "Lock in place"}
        onClick={() => onAction("lock")}
        active={item.locked}
      />
      <IconBtn icon={Trash2} label="Delete" onClick={() => onAction("delete")} danger />
      <IconBtn icon={X} label="Close" onClick={onClose} />
    </motion.div>
  );
}
