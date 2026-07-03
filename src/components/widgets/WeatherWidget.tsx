"use client";

import { useEffect, useState } from "react";
import { CloudSun, Loader2 } from "lucide-react";
import { PushPin } from "@/components/ui/Atoms";

interface WeatherReading {
  label: string;
  temperatureC: number | null;
  weatherCode: number | null;
  isDay: boolean;
}

// Simplified WMO weather code -> emoji
function weatherEmoji(code: number | null, isDay: boolean) {
  if (code === null) return "🌤️";
  if (code === 0) return isDay ? "☀️" : "🌙";
  if ([1, 2].includes(code)) return isDay ? "🌤️" : "🌙";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌤️";
}

export function WeatherWidget() {
  const [data, setData] = useState<{ a: WeatherReading; b: WeatherReading } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/weather")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          console.error("weather API error:", d.error);
          setError(true);
        } else {
          setData(d);
        }
      })
      .catch((e) => {
        console.error("weather fetch failed:", e);
        setError(true);
      });
  }, []);

  return (
    <div className="relative bg-[#EAF4F6] px-3 pt-4 pb-3 rounded-sm shadow-item font-kalam rotate-[0.4deg]">
      <PushPin color="#6EB0D9" className="absolute -top-1.5 left-1/2 -ml-2" />
      <div className="text-[11px] font-bold opacity-55 uppercase mb-1.5 flex items-center gap-1 font-body">
        <CloudSun size={12} /> right now
      </div>
      {error && <div className="text-[11px] opacity-50 font-body">couldn&apos;t load weather</div>}
      {!error && !data && <Loader2 size={16} className="animate-spin opacity-50" />}
      {data && (
        <div className="flex justify-between gap-3">
          {[data.a, data.b].map((w) => (
            <div key={w.label} className="text-center flex-1">
              <div className="text-2xl">{weatherEmoji(w.weatherCode, w.isDay)}</div>
              <div className="text-sm font-semibold">{w.temperatureC !== null ? `${Math.round(w.temperatureC)}°C` : "—"}</div>
              <div className="text-[10px] font-body opacity-60">{w.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
