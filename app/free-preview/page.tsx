"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Lock, Sparkles, Star } from "lucide-react";

type PreviewAssets = {
  headlines: string[];
  descriptions: string[];
  callouts: string[];
  sitelinks: { title: string; line1: string; line2: string }[];
};

function domainFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "yourbusiness.com";
  }
}

function titleCase(text: string): string {
  return text
    .split(" ")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

function fit(text: string, limit: number): string {
  if (text.length <= limit) return text;
  return text.slice(0, limit).trim();
}

function buildAssets(url: string, offer: string, location: string, usp: string): PreviewAssets {
  const domain = domainFromUrl(url);
  const brand = titleCase(domain.split(".")[0]?.replace(/[-_]/g, " ") || "Your Brand");
  const coreOffer = offer.trim() || "Local Service";
  const coreLocation = location.trim() || "Your Area";
  const coreUsp = usp.trim() || "Fast, trusted service";

  const headlines = [
    fit(`${brand} ${coreOffer}`, 30),
    fit(`${coreOffer} In ${coreLocation}`, 30),
    fit(`Book ${coreOffer} Today`, 30),
    fit(`Top Rated In ${coreLocation}`, 30),
    fit(`${coreUsp}`, 30),
    fit(`Free Quote In Minutes`, 30),
    fit(`Trusted ${coreOffer} Team`, 30),
    fit(`Get Results, Not Guesswork`, 30),
    fit(`Built For ${coreLocation}`, 30),
    fit(`No-Nonsense Pricing`, 30),
    fit(`Same-Day Availability`, 30),
    fit(`Expert Support Included`, 30),
    fit(`Google Ads Ready Copy`, 30),
    fit(`Launch Better Ads Fast`, 30),
    fit(`Start Growing This Week`, 30),
  ];

  const descriptions = [
    fit(`Get ${coreOffer.toLowerCase()} with clear pricing and expert support in ${coreLocation}.`, 90),
    fit(`Turn search traffic into customers with conversion-focused ads tailored to your business.`, 90),
    fit(`Built to match what buyers search for, with stronger relevance and better click-through.`, 90),
    fit(`Launch campaigns faster with structured copy, callouts, and sitelinks ready to use.`, 90),
  ];

  const callouts = [
    "Fast Response",
    "Transparent Pricing",
    "Local Experts",
    "Proven Results",
    "No Hidden Fees",
    "Flexible Options",
    "Easy Onboarding",
    "Dedicated Support",
  ];

  const sitelinks = [
    { title: "Pricing", line1: "See plan options", line2: "Find your best fit" },
    { title: "Services", line1: `Explore ${coreOffer}`, line2: "Compare what is included" },
    { title: "Reviews", line1: "Trusted by customers", line2: "See real feedback" },
    { title: "Book Now", line1: "Start in minutes", line2: "Talk to our team today" },
  ];

  return { headlines, descriptions, callouts, sitelinks };
}

function LockedCard({ label }: { label: string }) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-slate-700 bg-slate-900 p-3">
      <div className="pointer-events-none absolute inset-0 bg-slate-950/70 backdrop-blur-[1px]" />
      <p className="text-sm text-slate-500">{label}</p>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-500/20 px-2 py-1 text-[11px] font-medium text-cyan-200">
          <Lock className="h-3 w-3" />
          Full Plan
        </span>
      </div>
    </div>
  );
}

export default function FreePreviewPage() {
  const [url, setUrl] = useState("");
  const [offer, setOffer] = useState("");
  const [location, setLocation] = useState("");
  const [usp, setUsp] = useState("");
  const [step, setStep] = useState<"intake" | "preview">("intake");
  const [loading, setLoading] = useState(false);

  const assets = useMemo(() => buildAssets(url, offer, location, usp), [url, offer, location, usp]);

  async function handlePreview() {
    if (!url.trim()) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setLoading(false);
    setStep("preview");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Free Campaign Preview
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">See your AI-generated Google Ads before you buy</h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            Full campaign preview: we generate business-specific ads from your URL and inputs. You can see the complete output structure,
            then unlock the full editable campaign set.
          </p>
        </section>

        {step === "intake" && (
          <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Start Your Free Preview</h2>
            <p className="mt-1 text-sm text-slate-300">Enter your website and a few details to generate a real preview for your business.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 sm:col-span-2">
                <span className="text-xs uppercase tracking-wide text-slate-400">Website URL</span>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://yourbusiness.com"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-cyan-400/60 transition focus:ring-2"
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs uppercase tracking-wide text-slate-400">Core Offer</span>
                <input
                  value={offer}
                  onChange={(e) => setOffer(e.target.value)}
                  placeholder="e.g. Emergency Plumbing"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-cyan-400/60 transition focus:ring-2"
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs uppercase tracking-wide text-slate-400">Primary Geography</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Austin, TX"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-cyan-400/60 transition focus:ring-2"
                />
              </label>
              <label className="grid gap-1 sm:col-span-2">
                <span className="text-xs uppercase tracking-wide text-slate-400">Why customers choose you</span>
                <input
                  value={usp}
                  onChange={(e) => setUsp(e.target.value)}
                  placeholder="e.g. Same-day response, no hidden fees"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-cyan-400/60 transition focus:ring-2"
                />
              </label>
            </div>
            <div className="mt-6">
              <button
                onClick={handlePreview}
                disabled={!url.trim() || loading}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? "Generating Preview..." : "Generate Free Preview"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === "preview" && (
          <section className="mt-6 space-y-6">
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
              <p className="text-sm font-medium text-amber-200">Google Ads note:</p>
              <p className="mt-1 text-sm text-amber-100/90">
                Strong RSA performance usually needs 8-15 headlines. This free preview shows 4 visible headlines so you can evaluate quality,
                with the full set available in the paid version.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Headlines (15)</h2>
                <span className="rounded-full border border-cyan-400/40 bg-cyan-500/20 px-2 py-1 text-xs text-cyan-200">
                  4 visible, 11 locked
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {assets.headlines.slice(0, 4).map((headline, index) => (
                  <div key={index} className="rounded-lg border border-slate-700 bg-slate-950 p-3">
                    <p className="text-sm">{headline}</p>
                    <p className="mt-1 text-[11px] text-emerald-300">{headline.length}/30</p>
                  </div>
                ))}
                {assets.headlines.slice(4).map((_, index) => (
                  <LockedCard key={`locked-h-${index}`} label="Locked headline" />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Descriptions (4)</h2>
                <span className="rounded-full border border-cyan-400/40 bg-cyan-500/20 px-2 py-1 text-xs text-cyan-200">
                  1 visible, 3 locked
                </span>
              </div>
              <div className="grid gap-2">
                <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
                  <p className="text-sm">{assets.descriptions[0]}</p>
                  <p className="mt-1 text-[11px] text-emerald-300">{assets.descriptions[0].length}/90</p>
                </div>
                {[1, 2, 3].map((i) => (
                  <LockedCard key={`locked-d-${i}`} label={`Locked description ${i + 1}`} />
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">Callouts (8)</h2>
                  <span className="rounded-full border border-cyan-400/40 bg-cyan-500/20 px-2 py-1 text-xs text-cyan-200">
                    1 visible, 7 locked
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm">{assets.callouts[0]}</div>
                  {assets.callouts.slice(1).map((_, i) => (
                    <LockedCard key={`locked-c-${i}`} label="Locked callout" />
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">Sitelinks (4)</h2>
                  <span className="rounded-full border border-cyan-400/40 bg-cyan-500/20 px-2 py-1 text-xs text-cyan-200">
                    1 visible, 3 locked
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
                    <p className="text-sm font-medium">{assets.sitelinks[0].title}</p>
                    <p className="text-xs text-slate-300">{assets.sitelinks[0].line1}</p>
                    <p className="text-xs text-slate-400">{assets.sitelinks[0].line2}</p>
                  </div>
                  {[1, 2, 3].map((i) => (
                    <LockedCard key={`locked-s-${i}`} label={`Locked sitelink ${i + 1}`} />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-cyan-400/30 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1 rounded-full border border-cyan-300/40 bg-cyan-500/20 px-2 py-1 text-[11px] text-cyan-100">
                    <Star className="h-3 w-3" />
                    Upgrade To Full Campaign Output
                  </p>
                  <h3 className="mt-2 text-xl font-semibold">Unlock full editable assets and launch-ready export</h3>
                  <p className="mt-1 text-sm text-cyan-100/90">
                    Get all 15 headlines, 4 descriptions, 8 callouts, and 4 sitelinks per ad group, plus full editing and exports.
                  </p>
                </div>
                <a
                  href="/product"
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200"
                >
                  See Full Product
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
