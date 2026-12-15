import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StageVerge Pulse — Global Newsroom & Latest Dispatches",
  description:
    "Sony-inspired global newsroom and editorial blog combining corporate-grade dispatches with a live multi-source wire across AI, engineering, open source, and science.",
  openGraph: {
    title: "StageVerge Pulse — Global Newsroom & Latest Dispatches",
    description:
      "Editorial dispatches and real-time developer, AI, and science headlines.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
