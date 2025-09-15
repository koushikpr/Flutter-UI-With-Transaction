import type { Metadata } from "next";
import "./globals.css";

// Import Mont font from Google Fonts
import { Inter } from "next/font/google";

const mont = Inter({
  variable: "--font-mont",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BAGR",
  description: "Go Live. Drop a Beat. Get Paid. The only platform where producers turn beats into real-time income by going live.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
      </head>
      <body
        className={`${mont.variable} antialiased font-mont`}
      >
        {children}
      </body>
    </html>
  );
}
