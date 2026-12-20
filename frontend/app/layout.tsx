import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { TrivaAiWidget } from "@/components/TrivaAiWidget";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TRIVANA — Travel. Stay. Celebrate.",
  description:
    "All-in-one travel booking, curated villas & hotels, private party planning, group expense splitting, and TRIVA AI itinerary assistant.",
  openGraph: {
    title: "TRIVANA — One Platform. Endless Experiences.",
    description:
      "From booking your journey to organizing your celebration, everything in one platform.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col text-[#111111]">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBottomNav />
          <TrivaAiWidget />
        </Providers>
      </body>
    </html>
  );
}
