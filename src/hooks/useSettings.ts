"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useSettings() {
  const [loveDate, setLoveDateState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
      if (data) setLoveDateState(data.love_date);
      setLoading(false);
    })();

    const channel = supabase
      .channel("settings-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "settings" }, (payload) => {
        const row = payload.new as { love_date: string | null };
        if (row) setLoveDateState(row.love_date);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const setLoveDate = async (date: string) => {
    setLoveDateState(date);
    await supabase.from("settings").upsert({ id: 1, love_date: date, updated_at: new Date().toISOString() });
  };

  return { loveDate, setLoveDate, loading };
}
