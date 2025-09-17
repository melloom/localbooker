import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Case studies – Browse local companies",
};

export default function CaseStudiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

