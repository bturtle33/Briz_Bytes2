import type { Metadata } from "next";
import { Caveat, Kalam, Shadows_Into_Light, Patrick_Hand, Poppins } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";

const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-caveat" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam" });
const shadows = Shadows_Into_Light({ subsets: ["latin"], weight: "400", variable: "--font-shadows" });
const patrick = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-patrick" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "Our Corkboard",
  description: "A private, cozy corkboard for two.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${caveat.variable} ${kalam.variable} ${shadows.variable} ${patrick.variable} ${poppins.variable} font-body`}
      >
        {children}
      </body>
    </html>
  );
}
