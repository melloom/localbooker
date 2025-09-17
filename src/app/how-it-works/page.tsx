export const metadata = { title: "How it works – FlowBook" };

import Link from "next/link";
import VideoEmbed from "@/components/VideoEmbed";

export default function HowItWorksPage() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-4xl px-4 py-16">
        <header className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold">How FlowBook works</h1>
          <p className="text-white/80 mt-2">A quick walkthrough video and step‑by‑step tutorial.</p>
        </header>

        {/* Video embed */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-2">
          <VideoEmbed youTubeId="1La4QzGeaaQ" />
        </div>

        {/* Step-by-step */}
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            { n: "1", t: "Create your page", p: "Add services, set hours and publish your booking link." },
            { n: "2", t: "Share everywhere", p: "Website embed, Instagram bio, Google profile and more." },
            { n: "3", t: "Manage bookings", p: "Confirm, complete or cancel in one place with notifications." },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="size-8 rounded-full bg-white/10 grid place-items-center font-semibold">{s.n}</div>
              <h3 className="mt-3 text-lg font-semibold">{s.t}</h3>
              <p className="mt-1 text-white/80 text-sm">{s.p}</p>
            </div>
          ))}
        </div>

        {/* FAQ pointer */}
        <div className="mt-10 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/80">
          Have questions? See the <Link className="underline" href="/#faq">FAQ</Link>.
        </div>
      </section>
    </main>
  );
}

