import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { CartProvider } from "@/lib/cart-context";
import CartIcon from "@/components/CartIcon";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Soleia Bites",
  description: "Freshly baked pastries, made in small batches.",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
            <Link href="/" className="font-semibold text-zinc-900">
              Soleia Bites
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login/users">Login</Link>
              <CartIcon />
            </div>
          </header>
          {children}
        </CartProvider>
      </body>
    </html >
  );
}
