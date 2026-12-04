import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { MotionProvider, ScrollProgress } from "@/components/motion";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Inter_Tight({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-display" });

export const metadata: Metadata = {
  title: { default: "GymFlow — Exercise Library & Workout Builder", template: "%s · GymFlow" },
  description:
    "870+ exercises organised by muscle with animated demonstrations, step-by-step instructions, video tutorials, a workout generator and a workout logger.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${display.variable} min-h-screen antialiased`}>
        <ScrollProgress />
        <Header />
        <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6"><MotionProvider>{children}</MotionProvider></main>
        <footer className="border-t border-line py-8 text-center text-xs text-muted">
          Exercise data &amp; photos: <a className="underline" href="https://github.com/yuhonas/free-exercise-db">free-exercise-db</a> (public domain) ·
          Colour illustrations &amp; muscle close-ups: exercise data by <a className="underline" href="https://repdb.co" rel="nofollow">RepDB (repdb.co)</a> ·
          Line drawings: <a className="underline" href="https://github.com/everkinetic/data">Everkinetic</a> (<a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>) ·
          Body map adapted from <a className="underline" href="https://github.com/Vincenius/workout-lol">workout.lol</a> (MIT) ·
          Videos embedded from YouTube creators. Consult a professional before starting a new program.
        </footer>
      </body>
    </html>
  );
}
