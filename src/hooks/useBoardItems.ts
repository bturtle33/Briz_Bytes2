"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BoardItem, NewBoardItem } from "@/lib/types";
import { uid } from "@/lib/utils";

const TABLE = "items";

function mergeItem(list: BoardItem[], incoming: BoardItem): BoardItem[] {
  const idx = list.findIndex((i) => i.id === incoming.id);
  if (idx === -1) return [...list, incoming];
  const next = [...list];
  next[idx] = incoming;
  return next;
}

export function useBoardItems(partnerName: string | null) {
  const [items, setItems] = useState<BoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const pendingSaves = useRef<Map<string, Partial<BoardItem>>>(new Map());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [lastRemoteInsert, setLastRemoteInsert] = useState<BoardItem | null>(null);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from(TABLE)
        .select("*")
        .order("created_at", { ascending: true });
      if (cancelled) return;
      if (fetchError) {
        setError(fetchError.message);
      } else {
        setItems(data as BoardItem[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("items-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: TABLE },
        (payload) => {
          if (payload.eventType === "DELETE") {
            setItems((prev) => prev.filter((i) => i.id !== (payload.old as BoardItem).id));
            return;
          }
          const row = payload.new as BoardItem;
          setItems((prev) => mergeItem(prev, row));
          if (payload.eventType === "INSERT" && row.created_by && row.created_by !== partnerName) {
            setLastRemoteInsert(row);
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [partnerName]);

  const flushSaves = useCallback(async () => {
    if (pendingSaves.current.size === 0) return;
    const entries = Array.from(pendingSaves.current.entries());
    pendingSaves.current.clear();
    setSaving(true);
    try {
      await Promise.all(
        entries.map(([id, patch]) =>
          supabase
            .from(TABLE)
            .update({ ...patch, updated_at: new Date().toISOString() })
            .eq("id", id)
        )
      );
    } finally {
      setSaving(false);
    }
  }, []);

  const scheduleSave = useCallback(
    (id: string, patch: Partial<BoardItem>) => {
      const existing = pendingSaves.current.get(id) || {};
      pendingSaves.current.set(id, { ...existing, ...patch });
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(flushSaves, 500);
    },
    [flushSaves]
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<BoardItem>, opts?: { immediate?: boolean }) => {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
      if (opts?.immediate) {
        pendingSaves.current.set(id, { ...(pendingSaves.current.get(id) || {}), ...patch });
        flushSaves();
      } else {
        scheduleSave(id, patch);
      }
    },
    [scheduleSave, flushSaves]
  );

  const addItem = useCallback(
    async (partial: NewBoardItem) => {
      const id = uid();
      const maxZ = items.reduce((m, i) => Math.max(m, i.z), 0);
      const now = new Date().toISOString();
      const row: BoardItem = {
        id,
        x: 10,
        y: 10,
        w: 180,
        h: 180,
        rotation: 0,
        z: maxZ + 1,
        locked: false,
        hearts: 0,
        created_by: partnerName,
        created_at: now,
        updated_at: now,
        src: null,
        file_name: null,
        caption: null,
        text: null,
        color: null,
        font: null,
        font_size: null,
        deco: null,
        emoji: null,
        tape_color: null,
        memory_date: null,
        location: null,
        lat: null,
        lng: null,
        mood: null,
        description: null,
        reveal_date: null,
        ...partial,
      };
      setItems((prev) => [...prev, row]);
      const { error: insertError } = await supabase.from(TABLE).insert(row);
      if (insertError) setError(insertError.message);
      return row;
    },
    [items, partnerName]
  );

  const deleteItem = useCallback(async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from(TABLE).delete().eq("id", id);
  }, []);

  const duplicateItem = useCallback(
    async (item: BoardItem) => {
      const id = uid();
      const now = new Date().toISOString();
      const maxZ = items.reduce((m, i) => Math.max(m, i.z), 0);
      const copy: BoardItem = {
        ...item,
        id,
        x: Math.min(item.x + 4, 90),
        y: Math.min(item.y + 4, 90),
        z: maxZ + 1,
        created_at: now,
        updated_at: now,
        created_by: partnerName,
      };
      setItems((prev) => [...prev, copy]);
      await supabase.from(TABLE).insert(copy);
      return copy;
    },
    [items, partnerName]
  );

  return {
    items,
    loading,
    error,
    saving,
    addItem,
    updateItem,
    deleteItem,
    duplicateItem,
    lastRemoteInsert,
    clearLastRemoteInsert: () => setLastRemoteInsert(null),
    applyItemsLocally: setItems,
  };
}
