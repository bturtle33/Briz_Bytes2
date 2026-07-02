"use client";

import { useEffect, useState } from "react";
import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function usePresence(partnerName: string | null) {
  const [othersOnline, setOthersOnline] = useState<string[]>([]);

  useEffect(() => {
    if (!partnerName) return;
    let channel: RealtimeChannel;

    channel = supabase.channel("corkboard-presence", {
      config: { presence: { key: partnerName } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<{ name: string; online_at: string }>();
        const names = Object.keys(state).filter((name) => name !== partnerName);
        setOthersOnline(names);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ name: partnerName, online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [partnerName]);

  return { othersOnline, isPartnerOnline: othersOnline.length > 0 };
}
