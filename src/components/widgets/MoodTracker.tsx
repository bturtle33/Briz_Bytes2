"use client";

import { useEffect, useState } from "react";
import { Smile } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";
import { supabase } from "@/lib/supabase";
import { MOODS } from "@/lib/constants";
import { MoodLogEntry } from "@/lib/types";

const todayStr = () => new Date().toISOString().slice(0, 10);

export function MoodTracker({ partnerName }: { partnerName: string | null }) {
  const [entries, setEntries] = useState<MoodLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: fetchError } = await supabase.from("mood_log").select("*").eq("entry_date", todayStr());
      if (fetchError) {
        console.error("mood_log fetch failed:", fetchError.message);
        setError(fetchError.message);
        return;
      }
      if (data) setEntries(data as MoodLogEntry[]);
    })();

    const channel = supabase
      .channel("mood-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "mood_log" }, (payload) => {
        const row = (payload.new || payload.old) as MoodLogEntry;
        if (row.entry_date !== todayStr()) return;
        if (payload.eventType === "DELETE") {
          setEntries((prev) => prev.filter((e) => e.id !== row.id));
        } else {
          setEntries((prev) => {
            const idx = prev.findIndex((e) => e.author === row.author);
            if (idx === -1) return [...prev, row];
            const next = [...prev];
            next[idx] = row;
            return next;
          });
        }
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const setMood = async (emoji: string) => {
    if (!partnerName) return;
    const { data, error: upsertError } = await supabase
      .from("mood_log")
      .upsert({ entry_date: todayStr(), author: partnerName, emoji }, { onConflict: "entry_date,author" })
      .select()
      .single();
    if (upsertError) {
      console.error("mood_log upsert failed:", upsertError.message);
      setError(upsertError.message);
      return;
    }
    if (data) {
      setEntries((prev) => {
        const idx = prev.findIndex((e) => e.author === partnerName);
        if (idx === -1) return [...prev, data as MoodLogEntry];
        const next = [...prev];
        next[idx] = data as MoodLogEntry;
        return next;
      });
    }
  };

  const mine = entries.find((e) => e.author === partnerName)?.emoji;
  const others = entries.filter((e) => e.author !== partnerName);

  return (
    <div className="relative bg-[#FFF0E8] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam -rotate-[0.5deg]">
      <PushPin color="#E0895A" className="absolute -top-1.5 left-3.5" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1.5 flex items-center gap-1 font-body">
        <Smile size={12} /> today&apos;s mood
      </div>
      <div className="grid grid-cols-5 gap-1 mb-2">
        {MOODS.map((m) => (
          <button
            key={m}
            className={`text-xl py-1 rounded-lg ${mine === m ? "bg-rose/20" : "hover:bg-white/60"}`}
            onClick={() => setMood(m)}
          >
            {m}
          </button>
        ))}
      </div>
      {error && <div className="text-[10px] text-rose font-body break-words mb-1">⚠ {error}</div>}
      {others.length > 0 && (
        <div className="text-[11px] font-body opacity-70">
          {others.map((o) => (
            <div key={o.author}>
              {o.author} is feeling {o.emoji}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
