import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--police" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--titre" });

export const metadata: Metadata = {
  title: "KISTA",
  description: "KISTA, livreur clé en main. Livraison en scooter pour les restaurants : app restaurant, app livreur et back-office.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1E1424" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${inter.variable} ${bricolage.variable}`}>
      <body>{children}</body>
    </html>
  );
}
