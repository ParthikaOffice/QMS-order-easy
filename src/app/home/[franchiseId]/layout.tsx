import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import "../../globals.css";
// import { Toaster } from "sonner";
// import { SessionProvider } from "next-auth/react";
// import QueryProvider from "@/provider/QueryProvider";
// import { Suspense } from "react";
import Navbar from "@/components/menu/Navbar";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "Order Easy",
  description:
    "Enjoy faster way of ordering meal without wasting your time in a Queue",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <header>
        <Navbar />
      </header>
      {children}
    </>
  );
}
