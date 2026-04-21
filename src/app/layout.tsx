import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from 'react-hot-toast';
import Layout from "@/components/layout/Layout";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Almirah - Your AI Fashion Closet",
  description: "Premium AI-powered wardrobe management and styling assistant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Layout>{children}</Layout>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1A1A1A',
              color: '#FFFFFF',
              fontSize: '14px',
              padding: '16px',
              borderRadius: '4px',
            },
            success: {
              style: {
                background: '#1A1A1A',
              },
              iconTheme: {
                primary: '#10B981',
                secondary: '#FFFFFF',
              },
            },
            error: {
              style: {
                background: '#DC2626',
              },
              iconTheme: {
                primary: '#FFFFFF',
                secondary: '#DC2626',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
