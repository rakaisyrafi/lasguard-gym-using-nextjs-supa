import { Oswald, Anton, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

// 1. Konfigurasi Font OSWALD (Load Regular & Bold)
const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400","500","700"], // Load 400 untuk Regular, 700 untuk Bold
  variable: "--font-oswald",
});

// 2. Konfigurasi Font ANTON (Hanya ada satu weight: 400)
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
});

// 3. Konfigurasi Font Default (Opsional, bawaan Next.js)
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Lasguard Gym",
  description: "Gym Termurah di Semarang",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      {/* Inject variabel CSS ke dalam body.
        Variabel ini akan dibaca oleh file globals.css 
      */}
      <body
        className={`
          ${oswald.variable} 
          ${anton.variable} 
          ${geistSans.variable} 
          ${geistMono.variable} 
          antialiased
        `}
      >
        {children}
        <Navbar/>
      </body>
    </html>
  );
}