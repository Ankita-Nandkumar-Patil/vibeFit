import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'react-hot-toast';
import Layout from "@/components/layout/Layout";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VibeFit - Your AI Fashion Closet",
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
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Layout>{children}</Layout>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0A0A0A',
              color: '#FFFFFF',
              fontSize: '14px',
              padding: '16px',
              borderRadius: '2px',
            },
            success: {
              style: {
                background: '#0A0A0A',
              },
              iconTheme: {
                primary: '#FFFFFF',
                secondary: '#0A0A0A',
              },
            },
            error: {
              style: {
                background: '#0A0A0A',
              },
              iconTheme: {
                primary: '#FF4B4B',
                secondary: '#FFFFFF',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
