export type ItemType =
  | "photo"
  | "video"
  | "note"
  | "drawing"
  | "audio"
  | "file"
  | "decoration";

export interface BoardItem {
  id: string;
  type: ItemType;
  x: number; // percentage 0-100 of board width
  y: number; // percentage 0-100 of board height
  w: number; // px
  h: number; // px
  rotation: number; // degrees
  z: number;
  locked: boolean;
  hearts: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;

  // media items (photo/video/drawing/audio/file)
  src: string | null;
  file_name: string | null;
  caption: string | null;

  // note items
  text: string | null;
  color: string | null;
  font: string | null;
  font_size: number | null;

  // decoration items
  deco: "emoji" | "tape" | null;
  emoji: string | null;
  tape_color: string | null;

  // memory metadata (any item type)
  memory_date: string | null;
  location: string | null;
  lat: number | null;
  lng: number | null;
  mood: string | null;
  description: string | null;

  // time capsule
  reveal_date: string | null;
}

export type NewBoardItem = Partial<BoardItem> & { type: ItemType };

export interface BucketItem {
  id: string;
  text: string;
  done: boolean;
  created_at: string;
}

export interface Countdown {
  id: string;
  title: string;
  date: string;
  emoji: string | null;
  created_at: string;
}

export interface LoveNote {
  id: string;
  text: string;
  created_at: string;
}

export interface PlaylistTrack {
  id: string;
  title: string;
  kind: "youtube" | "audio";
  url: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  author: string;
  entry: string;
  mood: string | null;
  created_at: string;
}

export interface MoodLogEntry {
  id: string;
  entry_date: string;
  author: string;
  emoji: string;
}

export interface Settings {
  id: number;
  love_date: string | null;
  updated_at: string;
}
