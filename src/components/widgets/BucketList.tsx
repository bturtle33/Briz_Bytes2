"use client";

import { useEffect, useState } from "react";
import { ListChecks, Check, X, Plus } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";
import { supabase } from "@/lib/supabase";
import { BucketItem } from "@/lib/types";
import { fireHeartBurst } from "@/lib/confetti";

export function BucketList() {
  const [items, setItems] = useState<BucketItem[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: fetchError } = await supabase.from("bucket_items").select("*").order("created_at", { ascending: true });
      if (fetchError) {
        console.error("bucket_items fetch failed:", fetchError.message);
        setError(fetchError.message);
        return;
      }
      if (data) setItems(data as BucketItem[]);
    })();

    const channel = supabase
      .channel("bucket-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "bucket_items" }, (payload) => {
        if (payload.eventType === "DELETE") {
          setItems((prev) => prev.filter((i) => i.id !== (payload.old as BucketItem).id));
        } else {
          const row = payload.new as BucketItem;
          setItems((prev) => {
            const idx = prev.findIndex((i) => i.id === row.id);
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

  const add = async () => {
    if (!text.trim()) return;
    const { data, error: insertError } = await supabase.from("bucket_items").insert({ text: text.trim(), done: false }).select().single();
    if (insertError) {
      console.error("bucket_items insert failed:", insertError.message);
      setError(insertError.message);
      return;
    }
    if (data) setItems((prev) => [...prev, data as BucketItem]);
    setText("");
  };

  const toggle = async (item: BucketItem) => {
    const done = !item.done;
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, done } : i)));
    await supabase.from("bucket_items").update({ done }).eq("id", item.id);
    if (done) fireHeartBurst();
  };

  const remove = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from("bucket_items").delete().eq("id", id);
  };

  const doneCount = items.filter((i) => i.done).length;
  const progress = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <div className="relative bg-[#EAF0FB] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam rotate-[0.6deg]">
      <PushPin color="#6E8FD9" className="absolute -top-1.5 left-3.5" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1.5 flex items-center gap-1 font-body">
        <ListChecks size={12} /> our bucket list
      </div>

      {items.length > 0 && (
        <div className="mb-2">
          <div className="h-1.5 bg-white rounded-full overflow-hidden">
            <div className="h-full bg-rose transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-[10px] opacity-60 font-body mt-0.5">
            {doneCount}/{items.length} done
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1 max-h-[130px] overflow-y-auto mb-2">
        {items.length === 0 && <div className="text-[11px] opacity-50 font-body">nothing yet — add a dream below</div>}
        {items.map((i) => (
          <div key={i.id} className="flex items-center gap-1.5 text-sm">
            <button onClick={() => toggle(i)}>
              {i.done ? (
                <Check size={12} className="text-sage" />
              ) : (
                <span className="w-3 h-3 border-[1.5px] border-ink rounded-sm inline-block" />
              )}
            </button>
            <span className={`flex-1 ${i.done ? "line-through opacity-50" : ""}`}>{i.text}</span>
            <button onClick={() => remove(i.id)} className="opacity-40 hover:opacity-100">
              <X size={11} />
            </button>
          </div>
        ))}
      </div>
      {error && <div className="text-[10px] text-rose font-body break-words mb-1">⚠ {error}</div>}
      <div className="flex gap-1.5">
        <input
          type="text"
          placeholder="Watch the sunset in Cebu..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          className="flex-1 text-xs font-body border border-black/15 rounded-md px-2 py-1 min-w-0"
        />
        <button className="text-xs font-body bg-white border border-black/15 rounded-md px-2" onClick={add}>
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}
