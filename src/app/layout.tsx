import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Grobo · opieka nad grobem na Cmentarzu Północnym",
  description:
    "Zapal znicz, posprzątaj grób, połóż wiązankę na Cmentarzu Komunalnym Północnym w Warszawie. Zapisz się na listę oczekujących.",
  robots: { index: false }, // POC
};

export const viewport: Viewport = { themeColor: "#065f46" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-stone-50 text-stone-900">{children}</body>
    </html>
  );
}
