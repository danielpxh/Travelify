import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookies Policy | Travelify",
  description:
    "Travelify is a simple and user-friendly AI-powered travel assistant that helps you plan your trips beforehand.",
};

export default function CookiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
