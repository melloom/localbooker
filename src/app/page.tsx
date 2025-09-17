import Image from "next/image";
import Link from "next/link";

function BookingPreview() {
  return (
    <div className="relative w-full rounded-[28px] bg-white/5">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-2">
          <div className="size-5 rounded bg-gradient-to-br from-indigo-400 to-fuchsia-400" />
          <span className="text-sm font-medium">Schedulely Demo</span>
        </div>
        <div className="size-6 rounded-full bg-white/10" />
      </div>

      {/* Content */}
      <div className="grid md:grid-cols-2 gap-0">
        {/* Services */}
        <div className="p-4 border-r border-white/10">
          <h4 className="text-sm font-semibold mb-3">Choose a service</h4>
          <div className="space-y-2">
            {[
              { name: "Drain Cleaning", price: "$120" },
              { name: "Leak Inspection", price: "$90" },
              { name: "Water Heater Tune‑up", price: "$150" },
            ].map((s) => (
              <label key={s.name} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm cursor-pointer hover:bg-white/10">
                <span>{s.name}</span>
                <span className="text-white/80">{s.price}</span>
              </label>
            ))}
          </div>

          <h4 className="text-sm font-semibold mt-5 mb-2">Notes</h4>
          <div className="rounded-md border border-white/10 bg-white/5 p-2 text-xs text-white/70">
            Briefly describe the issue…
          </div>
        </div>

        {/* Date + time */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold">Pick a time</h4>
            <span className="text-xs text-white/70">Aug 2025</span>
          </div>
          {/* Days of week */}
          <div className="grid grid-cols-7 gap-1 text-[10px] text-white/60 mb-1">
            {"SMTWTFS".split("").map((d, i) => (
              <div key={`${d}-${i}`} className="text-center py-1">{d}</div>
            ))}
          </div>
          {/* Dates grid (static preview) */}
          <div className="grid grid-cols-7 gap-1 mb-3">
            {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => (
              <div key={n} className="aspect-square grid place-items-center rounded border border-white/10 bg-white/5 text-xs text-white/80">
                {n}
              </div>
            ))}
          </div>

          {/* Times */}
          <div className="grid grid-cols-3 gap-2">
            {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"].map((t) => (
              <div key={t} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-center text-xs hover:bg-white/10">{t}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-white/10">
        <button className="rounded-md border border-white/15 px-3 py-1.5 text-xs hover:bg-white/5">Cancel</button>
        <button className="rounded-md bg-white text-black px-3 py-1.5 text-xs hover:bg-white/90">Book now</button>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Header moved to shared layout */}

      <header className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.25),transparent)]" aria-hidden />
        <div className="mx-auto max-w-6xl px-4 py-18 md:py-28 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white/80 mb-4">
              <span className="size-1.5 rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400" />
              New: Email notifications & Admin dashboard
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
              The
              {" "}
              <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">gorgeous booking engine</span>
              {" "}
              for local businesses
            </h1>
            <p className="mt-4 text-lg text-white/80">
              Launch polished, mobile‑first booking pages. Manage confirmations, cancellations and completions with zero hassle.
            </p>
            <ul className="mt-6 grid sm:grid-cols-3 gap-3 text-sm text-white/85">
              <li className="rounded-md border border-white/15 bg-white/5 px-3 py-2">✓ 3× more online bookings</li>
              <li className="rounded-md border border-white/15 bg-white/5 px-3 py-2">✓ −32% fewer no‑shows</li>
              <li className="rounded-md border border-white/15 bg-white/5 px-3 py-2">✓ 2 min avg. to book</li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3" id="cta">
              <Link href="/" className="inline-flex items-center rounded-md bg-white text-black px-4 py-2 hover:bg-white/90">Start free</Link>
              <Link href="/how-it-works" className="inline-flex items-center rounded-md border border-white/15 px-4 py-2 hover:bg-white/5">See how it works</Link>
            </div>
            <div className="mt-6 flex items-center gap-4 text-white/70">
              <Image src="/globe.svg" alt="" width={20} height={20} />
              <span className="text-sm">Trusted by service businesses across the US with FlowBook</span>
            </div>
          </div>
          <div className="relative">
            <div className="relative rounded-[28px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 shadow-2xl ring-1 ring-white/10 backdrop-blur-lg overflow-hidden p-2">
              <BookingPreview />
              {/* Floating stats */}
              <div className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/30 backdrop-blur px-3 py-1.5 text-xs">3× bookings</div>
              <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/30 backdrop-blur px-3 py-1.5 text-xs">−32% no‑shows</div>
            </div>
          </div>
        </div>
      </header>

      {/* Key results */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { n: "3×", l: "more online bookings" },
            { n: "−32%", l: "fewer no‑shows" },
            { n: "2 min", l: "avg. time to book" },
            { n: "96%", l: "satisfaction score" },
          ].map((s) => (
            <div key={s.l} className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
              <div className="text-2xl md:text-3xl font-semibold">{s.n}</div>
              <div className="text-xs md:text-sm text-white/70">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Removed three-feature section per request */}

      {/* Expanded feature grid */}
      <section className="mx-auto max-w-6xl px-4 pb-8 grid md:grid-cols-3 gap-6">
        {[
          { h: "Email confirmations", p: "Automatic emails to you and your customers with all booking details." },
          { h: "Calendar-friendly times", p: "Smart 30‑min increments configurable per business and day." },
          { h: "Notes & contact", p: "Capture phone and notes for every booking to reduce back‑and‑forth." },
          { h: "Statuses", p: "Confirm, complete, or cancel with one click from the dashboard." },
          { h: "Embeddable", p: "Drop your booking page on any site via a single iframe embed." },
          { h: "Branding", p: "Logos, colors and slugs so every client feels at home." },
        ].map((f) => (
          <div key={f.h} className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h4 className="font-semibold">{f.h}</h4>
            <p className="mt-2 text-white/80 text-sm">{f.p}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold">How it works</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          {[
            { n: "1", t: "Create a page", p: "Add services, set hours, and publish your booking link." },
            { n: "2", t: "Share it", p: "Drop the link on your site, Instagram bio, or Google profile." },
            { n: "3", t: "Get bookings", p: "You’ll get instant notifications and manage everything in one place." },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="size-8 rounded-full bg-white/10 grid place-items-center font-semibold">{s.n}</div>
              <h3 className="mt-3 text-lg font-semibold">{s.t}</h3>
              <p className="mt-1 text-white/80 text-sm">{s.p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Integrations */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl md:text-3xl font-bold">Integrations</h2>
        <div className="mt-6 grid sm:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h4 className="font-semibold">Email (SendGrid)</h4>
            <p className="mt-2 text-white/80 text-sm">Send branded confirmations and updates automatically.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h4 className="font-semibold">SMS (Twilio)</h4>
            <p className="mt-2 text-white/80 text-sm">Optional SMS notifications to reduce no‑shows.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl md:text-3xl font-bold">Loved by local businesses</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          {[
            { q: "My customers book themselves. I just show up.", a: "Mike, Owner at Mike’s Plumbing" },
            { q: "We tripled online bookings in a month.", a: "Bella, Founder at Bella Salon" },
            { q: "Set it up in an afternoon—no devs needed.", a: "Kim, Manager at Sparkle Cleaners" },
          ].map((t) => (
            <blockquote key={t.a} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-white">“{t.q}”</p>
              <footer className="mt-3 text-white/70 text-sm">— {t.a}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="text-2xl md:text-3xl font-bold">FAQ</h2>
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          {[ 
            { q: "Can I cancel anytime?", a: "Yes—there are no long‑term contracts." },
            { q: "Do you take a fee per booking?", a: "No, your plan includes unlimited bookings." },
            { q: "Can I embed it on my website?", a: "Yes, use a single iframe embed." },
            { q: "Does it support SMS?", a: "Yes, bring your Twilio credentials to enable SMS." },
          ].map((f) => (
            <details key={f.q} className="rounded-lg border border-white/10 bg-white/5 p-4 open:bg-white/10">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-white/80 text-sm">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between text-sm text-white/70">
          <span>© {new Date().getFullYear()} Schedulely Biz</span>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-white">Pricing</Link>
            <Link href="/" className="hover:text-white">Get started</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
