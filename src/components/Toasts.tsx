"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Sparkles } from "lucide-react";

export interface ToastData {
  id: string;
  msg: string;
  isError?: boolean;
}

export function Toasts({ toasts }: { toasts: ToastData[] }) {
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[6000] flex flex-col gap-2 items-center">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`px-4 py-2.5 rounded-full text-sm text-white flex items-center gap-2 shadow-floaty ${
              t.isError ? "bg-rose" : "bg-[#3A2E20]"
            }`}
          >
            {t.isError ? <AlertTriangle size={14} /> : <Sparkles size={14} />}
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
