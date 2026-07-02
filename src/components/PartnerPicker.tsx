"use client";

import { Heart } from "lucide-react";
import { ModalBackdrop } from "@/components/modals/ModalBackdrop";

export function PartnerPicker({ onPick }: { onPick: (name: string) => void }) {
  const a = process.env.NEXT_PUBLIC_PARTNER_A_NAME || "Partner A";
  const b = process.env.NEXT_PUBLIC_PARTNER_B_NAME || "Partner B";

  return (
    <ModalBackdrop onClose={() => {}}>
      <div className="bg-paper rounded-2xl p-7 w-[min(360px,90vw)] shadow-floaty text-center">
        <Heart className="mx-auto mb-2 text-rose" fill="#D9534F" size={30} />
        <h2 className="font-hand text-3xl font-bold text-[#5C3A21] mb-1">Who&apos;s pinning today?</h2>
        <p className="text-xs text-ink/60 mb-5">Just so we know who added what. Remembered on this device.</p>
        <div className="flex flex-col gap-2.5">
          <button
            className="w-full bg-rose text-white rounded-full py-2.5 font-semibold text-sm"
            onClick={() => onPick(a)}
          >
            I&apos;m {a}
          </button>
          <button
            className="w-full bg-sage text-white rounded-full py-2.5 font-semibold text-sm"
            onClick={() => onPick(b)}
          >
            I&apos;m {b}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}
