"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

import { usePartner } from "@/hooks/usePartner";
import { useBoardItems } from "@/hooks/useBoardItems";
import { useSettings } from "@/hooks/useSettings";
import { usePresence } from "@/hooks/usePresence";
import { useUndoRedo } from "@/hooks/useUndoRedo";

import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { Board } from "@/components/Board";
import { PartnerPicker } from "@/components/PartnerPicker";
import { Toasts, ToastData } from "@/components/Toasts";
import { DrawingModal } from "@/components/modals/DrawingModal";
import { AudioRecorderModal } from "@/components/modals/AudioRecorderModal";
import { Lightbox } from "@/components/modals/Lightbox";
import { MemoryTimeline } from "@/components/widgets/MemoryTimeline";
import { MemoryMap } from "@/components/widgets/MemoryMap";

import { BoardItem as BoardItemType } from "@/lib/types";
import { NOTE_COLORS } from "@/lib/constants";
import { resizeImageFile, uid } from "@/lib/utils";
import { uploadToMediaBucket } from "@/lib/storage";

export const dynamic = "force-dynamic";


export default function HomePage() {
  const router = useRouter();
  const boardRef = useRef<HTMLDivElement>(null);

  const { partnerName, setPartnerName, ready: partnerReady } = usePartner();
  const {
    items,
    loading,
    saving,
    addItem,
    updateItem,
    deleteItem,
    duplicateItem,
    applyItemsLocally,
    lastRemoteInsert,
    clearLastRemoteInsert,
  } = useBoardItems(partnerName);
  const { loveDate, setLoveDate } = useSettings();
  const { othersOnline } = usePresence(partnerName);
  const { checkpoint, undo, redo, canUndo, canRedo } = useUndoRedo(applyItemsLocally);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<BoardItemType | null>(null);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const itemsRef = useRef<BoardItemType[]>(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const showToast = (msg: string, isError = false) => {
    const id = uid();
    setToasts((prev) => [...prev, { id, msg, isError }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  };

  // Notify when the other partner adds something
  useEffect(() => {
    if (lastRemoteInsert) {
      showToast(`${lastRemoteInsert.created_by || "Your partner"} just pinned something new 💌`);
      clearLastRemoteInsert();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastRemoteInsert]);

  const doCheckpoint = () => checkpoint(itemsRef.current);

  const handleAddPhoto = async (file: File) => {
    try {
      const blob = await resizeImageFile(file, 1280, 0.82);
      const src = await uploadToMediaBucket(blob, "jpg");
      doCheckpoint();
      await addItem({ type: "photo", src, caption: "", w: 190, h: 230, rotation: rand(-8, 8) });
    } catch (e) {
      console.error("Photo upload failed:", e);
      showToast(e instanceof Error ? `Couldn't upload that photo: ${e.message}` : "Couldn't upload that photo.", true);
    }
  };

  const handleAddVideo = async (file: File) => {
    try {
      const src = await uploadToMediaBucket(file);
      doCheckpoint();
      await addItem({ type: "video", src, caption: "", w: 240, h: 200, rotation: rand(-5, 5) });
    } catch (e) {
      console.error("Video upload failed:", e);
      showToast(e instanceof Error ? `Couldn't upload that video: ${e.message}` : "Couldn't upload that video.", true);
    }
  };

  const handleAddFile = async (file: File) => {
    try {
      const src = await uploadToMediaBucket(file);
      doCheckpoint();
      await addItem({ type: "file", src, file_name: file.name, w: 140, h: 150 });
    } catch (e) {
      console.error("File upload failed:", e);
      showToast(e instanceof Error ? `Couldn't upload that file: ${e.message}` : "Couldn't upload that file.", true);
    }
  };

  const handleAddNote = () => {
    doCheckpoint();
    addItem({ type: "note", color: NOTE_COLORS[0], font: "caveat", font_size: 20, text: "", w: 190, h: 190, rotation: rand(-6, 6) });
  };

  const handleSaveDrawing = async (blob: Blob) => {
    try {
      const src = await uploadToMediaBucket(blob, "png");
      doCheckpoint();
      await addItem({ type: "drawing", src, w: 200, h: 160, rotation: rand(-6, 6) });
      setDrawingOpen(false);
    } catch (e) {
      console.error("Doodle save failed:", e);
      showToast(e instanceof Error ? `Couldn't save that doodle: ${e.message}` : "Couldn't save that doodle.", true);
    }
  };

  const handleSaveAudio = async (blob: Blob) => {
    try {
      const src = await uploadToMediaBucket(blob, "webm");
      doCheckpoint();
      await addItem({ type: "audio", src, caption: "Voice memo", w: 210, h: 110 });
      setAudioOpen(false);
    } catch (e) {
      console.error("Voice memo save failed:", e);
      showToast(e instanceof Error ? `Couldn't save that recording: ${e.message}` : "Couldn't save that recording.", true);
    }
  };

  const handleAddDecoration = (emoji: string) => {
    doCheckpoint();
    addItem({ type: "decoration", deco: "emoji", emoji, w: 70, h: 70, rotation: rand(-15, 15) });
  };

  const handleAddTape = (color: string) => {
    doCheckpoint();
    addItem({ type: "decoration", deco: "tape", tape_color: color, w: 90, h: 40, rotation: rand(-4, 4) });
  };

  const handleAction = (item: BoardItemType, action: string) => {
    const maxZ = itemsRef.current.reduce((m, i) => Math.max(m, i.z), 0);
    switch (action) {
      case "front":
        updateItem(item.id, { z: maxZ + 1 }, { immediate: true });
        break;
      case "back": {
        const minZ = Math.min(...itemsRef.current.map((i) => i.z));
        updateItem(item.id, { z: minZ - 1 }, { immediate: true });
        break;
      }
      case "rotate":
        updateItem(item.id, { rotation: (item.rotation + 6) % 360 }, { immediate: true });
        break;
      case "duplicate":
        duplicateItem(item);
        break;
      case "lock":
        updateItem(item.id, { locked: !item.locked }, { immediate: true });
        break;
      case "delete":
        deleteItem(item.id);
        setSelectedId(null);
        break;
      case "heart":
        updateItem(item.id, { hearts: (item.hearts || 0) + 1 }, { immediate: true });
        break;
      default:
        break;
    }
  };

  const randomMemory = () => {
    const eligible = items.filter((i) => ["photo", "note", "video", "drawing", "audio"].includes(i.type));
    if (eligible.length === 0) return;
    const pick = eligible[Math.floor(Math.random() * eligible.length)];
    setSpotlightId(pick.id);
    setSelectedId(pick.id);
    document.getElementById(`item-${pick.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => setSpotlightId(null), 2000);
  };

  const logout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const presenceLabel = othersOnline.length > 0 ? `${othersOnline[0]} is here too` : null;

  if (!partnerReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cork">
        <Loader2 size={28} className="animate-spin text-white" />
      </div>
    );
  }

  if (!partnerName) {
    return <PartnerPicker onPick={setPartnerName} />;
  }

  return (
    <div className="min-h-screen bg-cork">
      <Header
        search={search}
        onSearchChange={setSearch}
        saving={saving}
        onRandomMemory={randomMemory}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => undo(itemsRef.current)}
        onRedo={() => redo(itemsRef.current)}
        onLogout={logout}
        presenceLabel={presenceLabel}
        onOpenTimeline={() => setTimelineOpen(true)}
        onOpenMap={() => setMapOpen(true)}
        addMenuProps={{
          onAddPhoto: handleAddPhoto,
          onAddVideo: handleAddVideo,
          onAddFile: handleAddFile,
          onAddNote: handleAddNote,
          onOpenDrawing: () => setDrawingOpen(true),
          onOpenAudioRecorder: () => setAudioOpen(true),
          onAddDecoration: handleAddDecoration,
          onAddTape: handleAddTape,
        }}
      />

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 text-white h-[60vh]">
          <Loader2 size={28} className="animate-spin" />
          <span>Unpinning your memories...</span>
        </div>
      ) : (
        <>
          <Sidebar loveDate={loveDate} onSetLoveDate={setLoveDate} partnerName={partnerName} />
          <Board
            items={items}
            boardRef={boardRef}
            selectedId={selectedId}
            spotlightId={spotlightId}
            search={search}
            onSelect={setSelectedId}
            onChange={(id, patch, opts) => updateItem(id, patch, opts)}
            onAction={handleAction}
            onOpenLightbox={setLightboxItem}
            onCheckpoint={doCheckpoint}
          />
        </>
      )}

      <AnimatePresence>{drawingOpen && <DrawingModal onClose={() => setDrawingOpen(false)} onSave={handleSaveDrawing} />}</AnimatePresence>
      <AnimatePresence>{audioOpen && <AudioRecorderModal onClose={() => setAudioOpen(false)} onSave={handleSaveAudio} />}</AnimatePresence>
      <AnimatePresence>{lightboxItem && <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />}</AnimatePresence>
      <AnimatePresence>{timelineOpen && <MemoryTimeline items={items} onClose={() => setTimelineOpen(false)} />}</AnimatePresence>
      <AnimatePresence>{mapOpen && <MemoryMap items={items} onClose={() => setMapOpen(false)} />}</AnimatePresence>

      <Toasts toasts={toasts} />
    </div>
  );
}

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
