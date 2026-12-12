import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Travelify",
  description:
    "Travelify is a simple and user-friendly AI-powered travel assistant that helps you plan your trips beforehand.",
};

export default function AboutUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
