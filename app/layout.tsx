import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Moviator - AI Movie Recommendations for Couples",
  description: "Find movies you'll both love. Moviator uses AI to match your tastes and recommend the perfect movies for your next date night.",
  keywords: ["movies", "recommendations", "couples", "AI", "movie night", "TMDB"],
  authors: [{ name: "Your Name" }],
  openGraph: {
    title: "Moviator - AI Movie Recommendations for Couples",
    description: "Find movies you'll both love with AI-powered matching",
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
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
