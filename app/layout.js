import { Geist, Playfair_Display, Dancing_Script, Carattere, Fredoka, Pacifico } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const display = Playfair_Display({ variable: "--font-display", subsets: ["latin"] });
const hand = Dancing_Script({ variable: "--font-hand", subsets: ["latin"] });
const letter = Carattere({ variable: "--font-letter", subsets: ["latin"], weight: "400" });
// Rounded, friendly face for buttons and short UI labels.
const ui = Fredoka({ variable: "--font-ui", subsets: ["latin"], weight: ["500", "600", "700"] });
// Brush script for section titles on the landing page.
const brush = Pacifico({ variable: "--font-brush", subsets: ["latin"], weight: "400" });

export const metadata = {
  title: "BouquetofLove",
  description: "Create a digital bouquet with a letter, card, and music for someone you love.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${display.variable} ${hand.variable} ${letter.variable} ${ui.variable} ${brush.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
