import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { MotionProvider, ScrollProgress } from "@/components/motion";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-display" });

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
        <main className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6"><MotionProvider>{children}</MotionProvider></main>
        <Footer />
      </body>
    </html>
  );
}
