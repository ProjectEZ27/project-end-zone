import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "./nav";
import AuthRecoveryListener from "./AuthRecoveryListener";
import BarreHaut from "@/components/BarreHaut";
import { lireJoueurBandeau } from "@/lib/joueurConnecte";
import EnregistrementPush from "@/components/EnregistrementPush";
import BoutonRetour from "@/components/BoutonRetour";
import BandeauHaut from "@/components/BandeauHaut";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Project End Zone",
  description: "Pronostics NFL entre amis",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/favicon-180.png",
  },
  appleWebApp: {
    capable: true,
    title: "End Zone",
    statusBarStyle: "black",
  },
  openGraph: {
    title: "Project End Zone",
    description: "Pronostics NFL entre amis",
    images: ["/og-image-final.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d1420",
  // L'écran va jusqu'aux bords : les marges de l'iPhone sont gérées dans globals.css
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const joueur = await lireJoueurBandeau();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
          <AuthRecoveryListener />
          <BarreHaut joueurAuDepart={joueur} />
          <div style={{ paddingTop: "var(--marge-haut)", paddingBottom: "calc(70px + var(--marge-bas))" }}>{children}</div>
          <BandeauHaut />
          <Nav />
          <EnregistrementPush />
          <BoutonRetour />
          <Analytics />
        </body>
    </html>
  );
}