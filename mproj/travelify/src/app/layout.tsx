"use client"

import { Poppins } from "next/font/google"
import "./globals.css"
import { ConfigProvider } from "antd";
import { ThemeProvider } from 'next-themes'
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900']
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {


  return (
    <html
      lang="en"
      className={`${poppins.variable} font-sans`}
      suppressHydrationWarning
    >
      <head>
        <title>Home | Travelify</title>
        <meta
          name="description"
          content="Travelify is a simple and user-friendly AI-powered travel assistant that helps you plan your trips beforehand."
        />
      </head>
      <body className="flex flex-col min-h-screen bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ConfigProvider>{children}</ConfigProvider>
          <Analytics />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}