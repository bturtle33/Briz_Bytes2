import { supabase } from "@/lib/supabase";
import { uid } from "@/lib/utils";

const BUCKET = "media";

export async function uploadToMediaBucket(file: File | Blob, extHint?: string): Promise<string> {
  const ext = extHint || (file instanceof File ? file.name.split(".").pop() : "bin") || "bin";
  const path = `${uid()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
