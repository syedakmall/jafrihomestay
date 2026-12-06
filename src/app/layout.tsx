import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "react-day-picker/style.css";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { ScrollTop } from "@/src/components/ScrollTop";
import { siteUrl } from "@/src/lib/site";

const display = Bricolage_Grotesque({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

const body = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Homestay Kuantan & Gambang, Pahang",
    template: "%s",
  },
  description:
    "Rumah Semi-D di Indera Sempurna, Kuantan dan kondo di Arabian Bay Resort, Gambang. RM200 semalam. Semak tarikh dan tempah terus melalui WhatsApp.",
  keywords: [
    "homestay kuantan",
    "homestay pahang",
    "indera sempurna",
    "penginapan kuantan",
    "jafri homestay",
    "homestay gambang",
    "arabian bay gambang",
  ],
  openGraph: {
    title: "Homestay Kuantan & Gambang",
    description: "Dua tempat menginap di Pahang. RM200 semalam.",
    type: "website",
    locale: "ms_MY",
    images: [{ url: "/photos/indera-sempurna.webp", width: 1200, height: 900, alt: "Jafri's Homestay Indera Sempurna" }],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans text-base leading-relaxed">
        <ScrollTop />
        {children}
      </body>
    </html>
  );
}
