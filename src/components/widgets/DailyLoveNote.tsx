"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";
import { supabase } from "@/lib/supabase";
import { LoveNote } from "@/lib/types";
import { dayOfYear } from "@/lib/utils";

const DEFAULT_NOTES = [
  "Every mile between us is just proof of how far this love can stretch.",
  "I fall for you a little more with every ordinary Tuesday.",
  "Home isn't a place. It's wherever your voice is on the other end of the line.",
  "You are my favorite notification.",
  "The time difference just means I get to love you twice a day.",
  "Distance is just a really long hug we haven't finished yet.",
  "Counting down, always. Never counting the cost.",
];

export function DailyLoveNote() {
  const [notes, setNotes] = useState<LoveNote[]>([]);
  const [offset, setOffset] = useState(0);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [seeded, setSeeded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: fetchError } = await supabase.from("love_notes").select("*").order("created_at", { ascending: true });
      if (fetchError) {
        console.error("love_notes fetch failed:", fetchError.message);
        setError(fetchError.message);
        return;
      }
      if (data && data.length > 0) {
        setNotes(data as LoveNote[]);
      } else if (!seeded) {
        setSeeded(true);
        const { data: inserted, error: seedError } = await supabase
          .from("love_notes")
          .insert(DEFAULT_NOTES.map((text) => ({ text })))
          .select();
        if (seedError) {
          console.error("love_notes seed failed:", seedError.message);
          setError(seedError.message);
        } else if (inserted) {
          setNotes(inserted as LoveNote[]);
        }
      }
    })();
  }, [seeded]);

  const add = async () => {
    if (!text.trim()) return;
    const { data, error: insertError } = await supabase.from("love_notes").insert({ text: text.trim() }).select().single();
    if (insertError) {
      console.error("love_notes insert failed:", insertError.message);
      setError(insertError.message);
      return;
    }
    if (data) setNotes((prev) => [...prev, data as LoveNote]);
    setText("");
    setAdding(false);
  };

  const current = notes.length > 0 ? notes[(dayOfYear() + offset) % notes.length] : null;

  return (
    <div className="relative bg-[#FFF9E4] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam -rotate-[0.8deg]">
      <PushPin color="#D4A24C" className="absolute -top-1.5 left-3.5" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1 font-body">today&apos;s note</div>
      <div className="text-[15px] leading-snug min-h-[54px]">{current?.text || "\u00A0"}</div>
      {error && <div className="text-[10px] text-rose font-body break-words">⚠ {error}</div>}
      <div className="flex gap-2 mt-1.5">
        <button className="text-[11px] underline opacity-60 font-body" onClick={() => setOffset((o) => o + 1)}>
          another one
        </button>
        <button
          className="text-[11px] underline opacity-60 font-body flex items-center gap-0.5"
          onClick={() => setAdding((v) => !v)}
        >
          <Plus size={10} /> write one
        </button>
      </div>
      {adding && (
        <div className="flex flex-col gap-1.5 mt-2">
          <textarea
            rows={2}
            className="text-xs font-body border border-black/15 rounded-md px-2 py-1"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Something sweet..."
          />
          <button className="text-xs font-body underline self-start" onClick={add}>
            save
          </button>
        </div>
      )}
    </div>
  );
}
