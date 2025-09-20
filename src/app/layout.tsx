import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Footer } from "react-day-picker";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/header";
import { Container } from "@/components/container";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RabbitHole - Social Feed for Artists",
  description: "A minimal social feed with rabbit holes (communities) and a dual-account system for artists and clients.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          crossOrigin="anonymous"
          src="//unpkg.com/react-scan/dist/auto.global.js"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          defaultTheme="system"
          attribute="class"
          disableTransitionOnChange
          enableSystem
        >
          <QueryProvider>
            <div className="flex flex-col min-h-screen">
              <Container>
                <AuthProvider>
                  <Header />
                  <div className="flex-1 min-h-dvh sm:pb-5">{children}</div>
                  <Footer />
                  <Toaster richColors />
                </AuthProvider>
              </Container>
            </div>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
