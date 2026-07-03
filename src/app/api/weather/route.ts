import { NextResponse } from "next/server";

interface LocationConfig {
  label: string;
  lat: number;
  lng: number;
}

async function fetchWeather({ label, lat, lng }: LocationConfig) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,is_day&timezone=auto`;
  const res = await fetch(url, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Weather fetch failed for ${label}`);
  const data = await res.json();
  return {
    label,
    temperatureC: data.current?.temperature_2m ?? null,
    weatherCode: data.current?.weather_code ?? null,
    isDay: data.current?.is_day === 1,
  };
}

export async function GET() {
  const a: LocationConfig = {
    label: process.env.NEXT_PUBLIC_PARTNER_A_LABEL || "Partner A",
    lat: Number(process.env.NEXT_PUBLIC_PARTNER_A_LAT),
    lng: Number(process.env.NEXT_PUBLIC_PARTNER_A_LNG),
  };
  const b: LocationConfig = {
    label: process.env.NEXT_PUBLIC_PARTNER_B_LABEL || "Partner B",
    lat: Number(process.env.NEXT_PUBLIC_PARTNER_B_LAT),
    lng: Number(process.env.NEXT_PUBLIC_PARTNER_B_LNG),
  };

  if ([a.lat, a.lng, b.lat, b.lng].some((n) => Number.isNaN(n))) {
    console.error(
      "Weather env vars missing or invalid. Check NEXT_PUBLIC_PARTNER_A_LAT/LNG and NEXT_PUBLIC_PARTNER_B_LAT/LNG in your deployment environment variables."
    );
    return NextResponse.json(
      { error: "Weather location coordinates aren't configured on the server." },
      { status: 500 }
    );
  }

  try {
    const [weatherA, weatherB] = await Promise.all([fetchWeather(a), fetchWeather(b)]);
    return NextResponse.json({ a: weatherA, b: weatherB });
  } catch (e) {
    console.error("Weather fetch failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Could not load weather right now." }, { status: 502 });
  }
}
