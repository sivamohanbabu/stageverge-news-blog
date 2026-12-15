import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://stageverge.com"),
  title: "StageVerge — Latest Tech News, Dispatches & Siva Veludurthi",
  description:
    "StageVerge.com global newsroom by Siva Veludurthi: interactive editorial dispatches, real-time multi-source tech & science wire, and engineering portfolio.",
  authors: [{ name: "Siva Veludurthi", url: "https://github.com/sivamohanbabu" }],
  openGraph: {
    title: "StageVerge — Latest Tech News & Builder Dispatches",
    description:
      "Editorial dispatches, live multi-source tech wire, and engineering work by Siva Veludurthi on stageverge.com.",
    url: "https://stageverge.com",
    siteName: "StageVerge",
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
