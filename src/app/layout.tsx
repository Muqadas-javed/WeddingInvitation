import type { Metadata, Viewport } from "next";
import { Amiri, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--ff-serif",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});
// Only used for the Bismillah line, so it isn't preloaded
const arabic = Amiri({ variable: "--ff-arabic", weight: "400", subsets: ["arabic"], preload: false });

export const metadata: Metadata = {
  title: "Muqaddas & Zain — Wedding Invitation",
  description: "Saturday, 9 January 2027 · 1:00 PM · Riva Marquee by Al Hameed, Phase 7, Islamabad",
};

export const viewport: Viewport = {
  themeColor: "#f3e6e3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: browser extensions add attributes to <html> before React loads
    <html lang="en" className={`${serif.variable} ${arabic.variable} antialiased`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
