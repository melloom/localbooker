import type { Metadata } from "next";

type RouteParams = { slug: string };
type PageProps = { params: Promise<RouteParams> };

const CASES: Record<string, { title: string; summary: string }> = {
  "mikes-plumbing": {
    title: "Mike's Plumbing",
    summary: "Reduced no-shows by 32% with automatic confirmations.",
  },
  "bella-salon": {
    title: "Bella Salon",
    summary: "Booked 3x more appointments from Instagram links.",
  },
};

export function generateStaticParams(): RouteParams[] {
  return Object.keys(CASES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = CASES[slug] ?? { title: "Case Study", summary: "" };
  return {
    title: `${data.title} – Case Study`,
    description: data.summary,
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const data = CASES[slug] ?? { title: "Case Study", summary: "Coming soon." };
  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-3xl px-4 py-20">
        <p className="text-sm text-white/70">Case Study</p>
        <h1 className="mt-2 text-4xl font-bold">{data.title}</h1>
        <p className="mt-3 text-white/80">{data.summary}</p>
        <article className="mt-8 prose prose-invert">
          <p>
            Schedulely Biz helped {data.title} streamline bookings, reduce no‑shows and
            deliver a modern experience for their customers. This dynamic route is pre‑rendered
            for known slugs and fully supports on‑demand rendering for new stories.
          </p>
        </article>
      </section>
    </main>
  );
}

