"use client";

import { LoveCounter } from "@/components/widgets/LoveCounter";
import { CountdownList } from "@/components/widgets/CountdownList";
import { DailyLoveNote } from "@/components/widgets/DailyLoveNote";
import { BucketList } from "@/components/widgets/BucketList";
import { MusicPlayer } from "@/components/widgets/MusicPlayer";
import { WeatherWidget } from "@/components/widgets/WeatherWidget";
import { MoodTracker } from "@/components/widgets/MoodTracker";
import { Journal } from "@/components/widgets/Journal";

export function Sidebar({ loveDate, onSetLoveDate, partnerName }: { loveDate: string | null; onSetLoveDate: (d: string) => void; partnerName: string | null }) {
  return (
    <div className="md:fixed md:top-[76px] md:right-3 md:w-[200px] md:max-h-[calc(100vh-100px)] flex md:flex-col flex-row gap-6 md:gap-7 overflow-x-auto md:overflow-x-visible md:overflow-y-auto px-4 md:px-1 py-4 md:py-1 z-[1500]">
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <LoveCounter loveDate={loveDate} onSetDate={onSetLoveDate} />
      </div>
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <DailyLoveNote />
      </div>
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <CountdownList />
      </div>
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <WeatherWidget />
      </div>
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <MoodTracker partnerName={partnerName} />
      </div>
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <BucketList />
      </div>
      <div className="min-w-[200px] md:min-w-0 shrink-0">
        <MusicPlayer />
      </div>
      <div className="min-w-[230px] md:min-w-0 shrink-0">
        <Journal partnerName={partnerName} />
      </div>
    </div>
  );
}
