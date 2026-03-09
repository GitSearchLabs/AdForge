import { Button } from '@/components/ui/button';
import { ArrowRight, CreditCard, Database, Gauge, Sparkles, ShieldCheck } from 'lucide-react';
import { Terminal } from './terminal';

const capabilities = [
  {
    icon: Gauge,
    title: 'Ship Faster',
    description:
      'Go from idea to production in days with opinionated defaults, auth, billing, and product scaffolding already wired.'
  },
  {
    icon: Database,
    title: 'Scale Reliably',
    description:
      'Built on Postgres and Drizzle so your data layer stays simple early and resilient as your workload grows.'
  },
  {
    icon: CreditCard,
    title: 'Monetize Day One',
    description:
      'Launch trials, subscriptions, and upgrades with Stripe flows that are ready for real customers.'
  }
];

const trustPoints = [
  'SOC-friendly architecture',
  'Production auth flows',
  'Usage-based growth loops'
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#1e293b_0%,#020617_55%)]" />
      <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />

      <section className="relative py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Revenue-Ready Starter
            </span>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
              Launch Johnny's modern SaaS without rebuilding the basics.
            </h1>

            <p className="mt-5 max-w-xl text-base text-slate-300 sm:text-lg">
              AdForge gives product teams a fast path to growth: authentication,
              billing, data modeling, and product workflows in one clean codebase.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a href="/free-preview">
                <Button size="lg" className="rounded-full bg-cyan-300 px-7 text-slate-950 hover:bg-cyan-200">
                  Try Free Preview
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </a>
              <a href="/product">
                <Button size="lg" className="rounded-full bg-emerald-400 px-7 text-slate-950 hover:bg-emerald-300">
                  Open Product Demo
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </a>
              <a
                href="https://vercel.com/templates/next.js/next-js-saas-starter"
                target="_blank"
              >
                <Button size="lg" className="rounded-full bg-cyan-500 px-7 text-slate-950 hover:bg-cyan-400">
                  Start Deployment
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </a>
              <a href="https://github.com/nextjs/saas-starter" target="_blank">
                <Button size="lg" variant="outline" className="rounded-full border-slate-700 bg-slate-900/70 text-slate-100 hover:bg-slate-800">
                  Explore Codebase
                </Button>
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 text-xs text-slate-300 sm:text-sm">
              {trustPoints.map((point) => (
                <span key={point} className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                  {point}
                </span>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="absolute -inset-3 rounded-3xl bg-cyan-500/10 blur-2xl" />
            <div className="relative rounded-3xl border border-slate-800 bg-slate-900/60 p-3 shadow-2xl shadow-black/30 backdrop-blur">
              <Terminal />
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-y border-slate-800/80 bg-slate-900/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {capabilities.map((item) => (
              <article key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
                <item.icon className="h-6 w-6 text-cyan-300" />
                <h2 className="mt-4 text-lg font-semibold text-white">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
