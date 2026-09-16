import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Majesty | Luxury Travel & Flight Portal",
  description:
    "Bespoke curated travel itineraries and luxury flight gateway.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}