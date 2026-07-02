"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { BoardItem } from "@/lib/types";

export function VideoCard({ item }: { item: BoardItem }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="w-full h-full bg-[#fdfdfb] p-1.5 rounded-sm shadow-item flex flex-col">
      <div className="flex-1 relative rounded overflow-hidden bg-black">
        {loaded ? (
          <video
            src={item.src ?? undefined}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
        ) : (
          <button
            className="w-full h-full flex items-center justify-center bg-black/80 text-white"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setLoaded(true);
            }}
          >
            <Play size={28} fill="white" />
          </button>
        )}
      </div>
      {item.caption && <div className="font-kalam text-sm text-center pt-1">{item.caption}</div>}
    </div>
  );
}
