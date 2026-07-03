"use client";

import { useEffect, useRef, useState } from "react";
import { Music, Plus, Upload, Youtube } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";
import { supabase } from "@/lib/supabase";
import { PlaylistTrack } from "@/lib/types";
import { uploadToMediaBucket } from "@/lib/storage";

function extractYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return match ? match[1] : null;
}

export function MusicPlayer() {
  const [tracks, setTracks] = useState<PlaylistTrack[]>([]);
  const [current, setCurrent] = useState(0);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const { data, error: fetchError } = await supabase.from("playlist_tracks").select("*").order("created_at", { ascending: true });
      if (fetchError) {
        console.error("playlist_tracks fetch failed:", fetchError.message);
        setError(fetchError.message);
        return;
      }
      if (data) setTracks(data as PlaylistTrack[]);
    })();
  }, []);

  const addYoutube = async () => {
    const id = extractYouTubeId(url.trim());
    if (!id) {
      setError("That doesn't look like a valid YouTube link.");
      return;
    }
    const { data, error: insertError } = await supabase
      .from("playlist_tracks")
      .insert({ title: title.trim() || "our song", kind: "youtube", url: id })
      .select()
      .single();
    if (insertError) {
      console.error("playlist_tracks insert failed:", insertError.message);
      setError(insertError.message);
      return;
    }
    if (data) setTracks((prev) => [...prev, data as PlaylistTrack]);
    setTitle("");
    setUrl("");
  };

  const addUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const publicUrl = await uploadToMediaBucket(file);
      const { data, error: insertError } = await supabase
        .from("playlist_tracks")
        .insert({ title: file.name.replace(/\.[^.]+$/, ""), kind: "audio", url: publicUrl })
        .select()
        .single();
      if (insertError) throw insertError;
      if (data) setTracks((prev) => [...prev, data as PlaylistTrack]);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Upload failed.";
      console.error("playlist track upload failed:", message);
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  const track = tracks[current];

  return (
    <div className="relative bg-[#F5EAF7] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam -rotate-[1deg]">
      <PushPin color="#B96FD0" className="absolute -top-1.5 left-1/2 -ml-2" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1.5 flex items-center gap-1 font-body">
        <Music size={12} /> our songs
      </div>

      {tracks.length > 0 ? (
        <>
          <div className="text-sm mb-1 truncate">{track?.title}</div>
          {track?.kind === "youtube" ? (
            <iframe
              className="w-full rounded-md"
              height={120}
              src={`https://www.youtube.com/embed/${track.url}`}
              title={track.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <audio key={track?.url} src={track?.url} controls className="w-full" />
          )}
          <div className="flex flex-wrap gap-1 mt-1.5">
            {tracks.map((t, i) => (
              <button
                key={t.id}
                className={`text-[11px] font-body px-2 py-0.5 rounded-full border ${
                  i === current ? "bg-rose text-white border-rose" : "bg-white border-black/15"
                }`}
                onClick={() => setCurrent(i)}
              >
                {t.title.slice(0, 12)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="text-[11px] opacity-50 font-body mb-1">add a YouTube link or upload an mp3</div>
      )}

      <div className="flex flex-col gap-1.5 mt-2">
        <input
          type="text"
          placeholder="song title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-xs font-body border border-black/15 rounded-md px-2 py-1"
        />
        <div className="flex gap-1.5">
          <input
            type="text"
            placeholder="paste YouTube link"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 text-xs font-body border border-black/15 rounded-md px-2 py-1 min-w-0"
          />
          <button className="text-xs font-body bg-white border border-black/15 rounded-md px-2" onClick={addYoutube}>
            <Youtube size={13} />
          </button>
        </div>
        <button
          disabled={uploading}
          className="text-[11px] underline opacity-60 font-body flex items-center gap-1 self-start disabled:opacity-30"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={11} /> {uploading ? "uploading..." : "or upload an mp3"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) addUpload(f);
            e.target.value = "";
          }}
        />
        {error && <div className="text-[10px] text-rose font-body break-words">⚠ {error}</div>}
      </div>
    </div>
  );
}
