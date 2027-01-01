import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

const description = "Interactive stories, data studies, art and projects by Michael Marcovici.";

export const metadata: Metadata = {
  metadataBase: new URL("https://biest.com"),
  title: {
    default: "BIEST.COM",
    template: "%s | BIEST.COM",
  },
  description,
  openGraph: {
    title: "BIEST.COM",
    description,
    type: "website",
    siteName: "BIEST.COM",
    images: [{ url: "/og/og-biest.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} font-sans bg-black text-white antialiased`}>
        <Navigation />
        <main className="min-h-screen pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
