"use client";

import { useEffect, useRef } from "react";
import { X, Map as MapIcon } from "lucide-react";
import { ModalBackdrop } from "@/components/modals/ModalBackdrop";
import { BoardItem } from "@/lib/types";

export function MemoryMap({ items, onClose }: { items: BoardItem[]; onClose: () => void }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const pinned = items.filter((i) => typeof i.lat === "number" && typeof i.lng === "number");

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    (async () => {
      const L = await import("leaflet");
      if (!mapRef.current) return;
      map = L.map(mapRef.current).setView(
        pinned.length ? [pinned[0].lat as number, pinned[0].lng as number] : [20, 0],
        pinned.length ? 4 : 2
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      pinned.forEach((item) => {
        const marker = L.marker([item.lat as number, item.lng as number]).addTo(map!);
        marker.bindPopup(
          `<strong>${item.location || "A memory"}</strong><br/>${item.caption || item.text || ""}`
        );
      });
    })();

    return () => {
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="bg-paper rounded-2xl p-4 w-[min(720px,94vw)] shadow-floaty">
        <div className="flex justify-between items-center font-hand text-2xl mb-2">
          <span className="flex items-center gap-2">
            <MapIcon size={20} /> Our map
          </span>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {pinned.length === 0 && (
          <p className="text-sm text-ink/50 mb-2">
            No pinned locations yet — open an item&apos;s &quot;details&quot; and enter coordinates to place it on the map.
          </p>
        )}
        <div ref={mapRef} className="w-full h-[420px] rounded-xl overflow-hidden" />
      </div>
    </ModalBackdrop>
  );
}
