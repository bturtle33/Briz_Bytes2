"use client";

import { Lock } from "lucide-react";
import { daysUntil } from "@/lib/utils";

export function TimeCapsuleLock({ revealDate }: { revealDate: string }) {
  const days = daysUntil(revealDate);
  return (
    <div className="w-full h-full bg-[#3A2E20] rounded-lg shadow-item flex flex-col items-center justify-center text-white gap-1 p-2 text-center">
      <Lock size={22} />
      <span className="font-kalam text-sm">Opens in {days && days > 0 ? days : 0} days</span>
    </div>
  );
}
