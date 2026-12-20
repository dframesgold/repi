import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "La tarjeta de sellos de tu negocio, en Apple Wallet y Google Wallet. Sin app y sin papel.";

export const metadata: Metadata = {
  metadataBase: new URL("https://somosrepi.com"),
  title: {
    default: "Repi: tarjetas de fidelización en el móvil",
    template: "%s · Repi",
  },
  description,
  openGraph: {
    title: "Repi: haz que tus clientes repitan",
    description,
    url: "/",
    siteName: "Repi",
    locale: "es_ES",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
