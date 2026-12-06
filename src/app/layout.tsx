import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Tiro_Bangla } from "next/font/google";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

// Headings and big numbers: editorial serif with Bangla + Latin.
const tiro = Tiro_Bangla({
  variable: "--font-tiro",
  weight: "400",
  subsets: ["bengali", "latin"],
  display: "swap",
});

// Body and UI text: variable font, Bangla + Latin.
const anek = Anek_Bangla({
  variable: "--font-anek",
  subsets: ["bengali", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TourBuzz BD — Plan. Confirm. Go. Remember.",
  description:
    "A group trip app for Bangladesh: confirm who is coming, split money fairly, plan the journey, and keep guardians at ease.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6efdf" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1a14" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${tiro.variable} ${anek.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets data-theme before paint: no flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
