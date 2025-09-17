import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How it works – FlowBook",
};

export default function HowItWorksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

