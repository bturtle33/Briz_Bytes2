"use client";

import { useEffect, useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";
import { supabase } from "@/lib/supabase";
import { JournalEntry } from "@/lib/types";
import { MOODS } from "@/lib/constants";

export function Journal({ partnerName }: { partnerName: string | null }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const [mood, setMood] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: fetchError } = await supabase
        .from("journal_entries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (fetchError) {
        console.error("journal_entries fetch failed:", fetchError.message);
        setError(fetchError.message);
        return;
      }
      if (data) setEntries(data as JournalEntry[]);
    })();

    const channel = supabase
      .channel("journal-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "journal_entries" }, (payload) => {
        const row = payload.new as JournalEntry;
        setEntries((prev) => (prev.some((e) => e.id === row.id) ? prev : [row, ...prev]));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const save = async () => {
    if (!text.trim() || !partnerName) return;
    const { data, error: insertError } = await supabase
      .from("journal_entries")
      .insert({ author: partnerName, entry: text.trim(), mood: mood || null })
      .select()
      .single();
    if (insertError) {
      console.error("journal_entries insert failed:", insertError.message);
      setError(insertError.message);
      return;
    }
    if (data) setEntries((prev) => [data as JournalEntry, ...prev]);
    setText("");
    setMood("");
    setWriting(false);
  };

  return (
    <div className="relative bg-[#FBF3E3] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam rotate-[0.9deg] w-[230px]">
      <PushPin color="#8C6239" className="absolute -top-1.5 left-1/2 -ml-2" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1.5 flex items-center gap-1 font-body">
        <BookOpen size={12} /> our journal
      </div>

      {writing ? (
        <div className="flex flex-col gap-1.5">
          <textarea
            rows={3}
            autoFocus
            className="text-sm font-body border border-black/15 rounded-md px-2 py-1"
            placeholder="Dear us..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex gap-1">
            {MOODS.slice(0, 6).map((m) => (
              <button
                key={m}
                className={`text-base px-1 rounded ${mood === m ? "bg-rose/20" : ""}`}
                onClick={() => setMood(mood === m ? "" : m)}
              >
                {m}
              </button>
            ))}
          </div>
          <button className="text-xs font-body underline self-start" onClick={save}>
            save entry
          </button>
        </div>
      ) : (
        <button
          className="text-[11px] underline opacity-60 font-body flex items-center gap-1 mb-2"
          onClick={() => setWriting(true)}
        >
          <Plus size={10} /> write an entry
        </button>
      )}
      {error && <div className="text-[10px] text-rose font-body break-words mb-1">⚠ {error}</div>}

      <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto mt-1">
        {entries.map((e) => (
          <div key={e.id} className="text-xs font-body border-t border-black/10 pt-1.5">
            <div className="font-semibold flex items-center gap-1">
              {e.author} {e.mood && <span>{e.mood}</span>}
              <span className="opacity-40 font-normal ml-auto">
                {new Date(e.created_at).toLocaleDateString()}
              </span>
            </div>
            <p className="opacity-80 mt-0.5 font-kalam text-sm">{e.entry}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
