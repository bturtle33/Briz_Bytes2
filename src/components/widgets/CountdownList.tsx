"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Plus, X } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";
import { supabase } from "@/lib/supabase";
import { Countdown } from "@/lib/types";
import { daysUntil } from "@/lib/utils";
import { fireConfetti } from "@/lib/confetti";

export function CountdownList() {
  const [countdowns, setCountdowns] = useState<Countdown[]>([]);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const celebratedToday = useRef<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const { data, error: fetchError } = await supabase.from("countdowns").select("*").order("date", { ascending: true });
      if (fetchError) {
        console.error("countdowns fetch failed:", fetchError.message);
        setError(fetchError.message);
        return;
      }
      if (data) setCountdowns(data as Countdown[]);
    })();

    const channel = supabase
      .channel("countdowns-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "countdowns" }, (payload) => {
        if (payload.eventType === "DELETE") {
          setCountdowns((prev) => prev.filter((c) => c.id !== (payload.old as Countdown).id));
        } else {
          const row = payload.new as Countdown;
          setCountdowns((prev) => {
            const idx = prev.findIndex((c) => c.id === row.id);
            if (idx === -1) return [...prev, row].sort((a, b) => a.date.localeCompare(b.date));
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

  useEffect(() => {
    countdowns.forEach((c) => {
      const d = daysUntil(c.date);
      if (d === 0 && !celebratedToday.current.has(c.id)) {
        celebratedToday.current.add(c.id);
        fireConfetti();
      }
    });
  }, [countdowns]);

  const add = async () => {
    if (!title.trim() || !date) return;
    const { data, error: insertError } = await supabase
      .from("countdowns")
      .insert({ title: title.trim(), date, emoji: "🎉" })
      .select()
      .single();
    if (insertError) {
      console.error("countdowns insert failed:", insertError.message);
      setError(insertError.message);
      return;
    }
    if (data) setCountdowns((prev) => [...prev, data as Countdown]);
    setTitle("");
    setDate("");
    setAdding(false);
  };

  const remove = async (id: string) => {
    setCountdowns((prev) => prev.filter((c) => c.id !== id));
    await supabase.from("countdowns").delete().eq("id", id);
  };

  return (
    <div className="relative bg-[#EEF6EA] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam rotate-[1.4deg]">
      <PushPin color="#8AA173" className="absolute -top-1.5 left-1/2 -ml-2" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1.5 flex items-center gap-1 font-body">
        <Clock size={12} /> countdowns
      </div>
      <div className="flex flex-col gap-2 max-h-[150px] overflow-y-auto">
        {countdowns.length === 0 && <div className="text-[11px] opacity-50 font-body">nothing counted down yet</div>}
        {countdowns.map((c) => {
          const d = daysUntil(c.date);
          return (
            <div key={c.id} className="flex items-center justify-between gap-1 text-sm">
              <span>
                {c.emoji} {c.title}
              </span>
              <span className="flex items-center gap-1">
                <b className="text-rose">{d !== null ? Math.max(d, 0) : "—"}d</b>
                <button onClick={() => remove(c.id)} className="opacity-40 hover:opacity-100">
                  <X size={11} />
                </button>
              </span>
            </div>
          );
        })}
      </div>
      {error && <div className="text-[10px] text-rose font-body break-words mt-1">⚠ {error}</div>}
      {adding ? (
        <div className="flex flex-col gap-1.5 mt-2">
          <input
            type="text"
            placeholder="Trip to Cebu..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xs font-body border border-black/15 rounded-md px-2 py-1"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-xs font-body border border-black/15 rounded-md px-2 py-1"
          />
          <button className="text-xs font-body underline" onClick={add}>
            add
          </button>
        </div>
      ) : (
        <button
          className="text-[11px] underline opacity-60 font-body mt-1.5 flex items-center gap-1"
          onClick={() => setAdding(true)}
        >
          <Plus size={11} /> add countdown
        </button>
      )}
    </div>
  );
}
