"use client";

import { ConfigProvider } from "antd";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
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
  );
}
