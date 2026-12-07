import { Geist, Playfair_Display, Dancing_Script } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const display = Playfair_Display({ variable: "--font-display", subsets: ["latin"] });
const hand = Dancing_Script({ variable: "--font-hand", subsets: ["latin"] });

export const metadata = {
  title: "Bouquet — Send flowers with love",
  description: "Create a digital bouquet with a letter, card, and music for someone you love.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${display.variable} ${hand.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
