"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { ModalBackdrop } from "./ModalBackdrop";
import { MetaBadges } from "@/components/ui/Atoms";
import { BoardItem } from "@/lib/types";

export function Lightbox({ item, onClose }: { item: BoardItem; onClose: () => void }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-[#fdfdfb] rounded-xl p-4 max-w-[90vw] max-h-[85vh] overflow-auto shadow-floaty"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.src ?? undefined} alt={item.caption || "memory"} className="w-full rounded" />
        {item.caption && <div className="font-kalam text-xl text-center mt-2.5">{item.caption}</div>}
        <div className="relative mt-1">
          <MetaBadges item={item} />
        </div>
        {item.description && <p className="text-sm text-ink/80 mt-6">{item.description}</p>}
        <button
          className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-7 h-7 flex items-center justify-center"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </motion.div>
    </ModalBackdrop>
  );
}
