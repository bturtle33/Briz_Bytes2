"use client";

import { motion } from "framer-motion";
import { Calendar, MapPin, Smile, X, Clock } from "lucide-react";
import { MOODS } from "@/lib/constants";
import { BoardItem } from "@/lib/types";

export function MetaEditor({
  item,
  onEdit,
  onClose,
}: {
  item: BoardItem;
  onEdit: (patch: Partial<BoardItem>) => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      className="absolute top-full left-0 mt-6 bg-white rounded-xl p-2.5 shadow-floaty w-[220px] z-40 flex flex-col gap-2 text-xs"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex justify-between items-center font-hand text-lg -mb-1">
        <span>Memory details</span>
        <button onClick={onClose}>
          <X size={13} />
        </button>
      </div>
      <label className="flex flex-col gap-1 font-semibold opacity-75">
        <span className="flex items-center gap-1">
          <Calendar size={12} /> Date
        </span>
        <input
          type="date"
          className="border border-black/15 rounded-md px-1.5 py-1 font-normal"
          value={item.memory_date || ""}
          onChange={(e) => onEdit({ memory_date: e.target.value })}
        />
      </label>
      <label className="flex flex-col gap-1 font-semibold opacity-75">
        <span className="flex items-center gap-1">
          <MapPin size={12} /> Location
        </span>
        <input
          type="text"
          placeholder="Cebu, Philippines"
          className="border border-black/15 rounded-md px-1.5 py-1 font-normal"
          value={item.location || ""}
          onChange={(e) => onEdit({ location: e.target.value })}
        />
        <span className="flex gap-1">
          <input
            type="number"
            step="any"
            placeholder="lat"
            className="border border-black/15 rounded-md px-1.5 py-1 font-normal w-1/2"
            value={item.lat ?? ""}
            onChange={(e) => onEdit({ lat: e.target.value === "" ? null : Number(e.target.value) })}
          />
          <input
            type="number"
            step="any"
            placeholder="lng"
            className="border border-black/15 rounded-md px-1.5 py-1 font-normal w-1/2"
            value={item.lng ?? ""}
            onChange={(e) => onEdit({ lng: e.target.value === "" ? null : Number(e.target.value) })}
          />
        </span>
        <span className="text-[9px] opacity-50 font-normal">tip: right-click a spot on Google Maps to copy coordinates</span>
      </label>
      <label className="flex flex-col gap-1 font-semibold opacity-75">
        <span className="flex items-center gap-1">
          <Smile size={12} /> Mood
        </span>
        <div className="flex flex-wrap gap-1">
          {MOODS.map((m) => (
            <button
              key={m}
              className={`px-1.5 py-0.5 rounded-lg border ${item.mood === m ? "bg-rose text-white border-rose" : "bg-white border-black/15"}`}
              onClick={() => onEdit({ mood: item.mood === m ? "" : m })}
            >
              {m}
            </button>
          ))}
        </div>
      </label>
      <label className="flex flex-col gap-1 font-semibold opacity-75">
        <span>Description</span>
        <textarea
          rows={2}
          placeholder="A short story about this one..."
          className="border border-black/15 rounded-md px-1.5 py-1 font-normal"
          value={item.description || ""}
          onChange={(e) => onEdit({ description: e.target.value })}
        />
      </label>
      <label className="flex flex-col gap-1 font-semibold opacity-75">
        <span className="flex items-center gap-1">
          <Clock size={12} /> Time capsule (hide until)
        </span>
        <input
          type="date"
          className="border border-black/15 rounded-md px-1.5 py-1 font-normal"
          value={item.reveal_date || ""}
          onChange={(e) => onEdit({ reveal_date: e.target.value || null })}
        />
      </label>
    </motion.div>
  );
}
