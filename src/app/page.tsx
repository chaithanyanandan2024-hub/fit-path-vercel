import Link from "next/link";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { Dumbbell, Leaf, LineChart, Sparkles, Timer } from "lucide-react";

export default function HomePage() {
  return (
    <div className="fp-grid">
      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 md:flex-row md:items-center md:py-24">
        <div className="flex-1">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs uppercase tracking-[0.2em] text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Bulk or cut with a clear path
          </p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Your personalized fitness journey starts here.
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted md:text-lg">
            FitPath turns your stats into diet and workout guidance for bulking or cutting — calories, macros, meals,
            and progressive training in one calm dashboard.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login?mode=signup"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-background"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-full border border-line px-6 font-medium hover:bg-card"
            >
              Login
            </Link>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-3">
          {[
            { icon: Dumbbell, title: "Progressive lifts", copy: "Compound-first plans for 3–6 days." },
            { icon: Leaf, title: "High-protein plates", copy: "Meals for vegan, veg, or omnivore." },
            { icon: Timer, title: "Calorie targets", copy: "Surplus or deficit from your TDEE." },
            { icon: LineChart, title: "Weekly tracking", copy: "Log weight and daily habits." },
          ].map((item) => (
            <article key={item.title} className="rounded-2xl border border-line bg-card/80 p-4">
              <item.icon className="h-5 w-5 text-accent" aria-hidden />
              <h2 className="mt-3 font-medium">{item.title}</h2>
              <p className="mt-1 text-sm text-muted">{item.copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <HealthDisclaimer />
      </section>
    </div>
  );
}
