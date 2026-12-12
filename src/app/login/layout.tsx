import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | Travelify",
  description:
    "Travelify is a simple and user-friendly AI-powered travel assistant that helps you plan your trips beforehand.",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
