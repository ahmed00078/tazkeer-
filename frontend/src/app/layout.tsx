import type { Metadata } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: "Tazkeer+ | Gestion de Rappels WhatsApp",
  description: "Application de gestion de rappels et messages WhatsApp pour les écoles",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} ${notoArabic.variable} font-sans bg-gray-50 antialiased`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
