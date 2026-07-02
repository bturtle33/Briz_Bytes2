"use client";

import { useCallback, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BoardItem } from "@/lib/types";

const MAX_HISTORY = 25;

/**
 * Board-level undo/redo. Call `checkpoint(currentItems)` after a meaningful
 * change settles (drag end, style edit, add, delete, duplicate) — not on
 * every intermediate frame. Undo/redo reconciles Supabase to match the
 * target snapshot (inserts/updates/deletes the difference).
 */
export function useUndoRedo(applyItems: (items: BoardItem[]) => void) {
  const past = useRef<BoardItem[][]>([]);
  const future = useRef<BoardItem[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const sync = () => {
    setCanUndo(past.current.length > 0);
    setCanRedo(future.current.length > 0);
  };

  const checkpoint = useCallback((items: BoardItem[]) => {
    past.current.push(JSON.parse(JSON.stringify(items)));
    if (past.current.length > MAX_HISTORY) past.current.shift();
    future.current = [];
    sync();
  }, []);

  const reconcile = async (from: BoardItem[], to: BoardItem[]) => {
    const toIds = new Set(to.map((i) => i.id));
    const fromIds = new Set(from.map((i) => i.id));

    const toDelete = from.filter((i) => !toIds.has(i.id));
    const toUpsert = to.filter((i) => {
      const prev = from.find((p) => p.id === i.id);
      return !prev || JSON.stringify(prev) !== JSON.stringify(i);
    });

    if (toDelete.length) {
      await supabase.from("items").delete().in("id", toDelete.map((i) => i.id));
    }
    if (toUpsert.length) {
      await supabase.from("items").upsert(toUpsert);
    }
  };

  const undo = useCallback(async (currentItems: BoardItem[]) => {
    const prevState = past.current.pop();
    if (!prevState) return;
    future.current.push(JSON.parse(JSON.stringify(currentItems)));
    applyItems(prevState);
    await reconcile(currentItems, prevState);
    sync();
  }, [applyItems]);

  const redo = useCallback(async (currentItems: BoardItem[]) => {
    const nextState = future.current.pop();
    if (!nextState) return;
    past.current.push(JSON.parse(JSON.stringify(currentItems)));
    applyItems(nextState);
    await reconcile(currentItems, nextState);
    sync();
  }, [applyItems]);

  return { checkpoint, undo, redo, canUndo, canRedo };
}
