import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/layout/PageTransition";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Axiomate — Automatisation IA",
  description:
    "Axiomate accompagne les PME et cabinets de conseil dans l'intégration de l'IA : automatisations, landing pages, agents IA et formations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={frFR} afterSignOutUrl="/">
      <html lang="fr" className={`${geist.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col bg-[#0a0a0f] text-white font-[family-name:var(--font-geist-sans)]">
          <Navbar />
          <PageTransition>
            <main className="flex-1">{children}</main>
          </PageTransition>
        </body>
      </html>
    </ClerkProvider>
  );
}
