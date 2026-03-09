"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Pin,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";

type Stage = 1 | 2 | 3 | 4 | 5 | 6;

type InferredProfile = {
  businessName: string;
  coreOffering: string;
  locationSignals: string;
  usps: string;
  tone: string;
};

type Sitelink = {
  title: string;
  description1: string;
  description2: string;
  path: string;
};

type AdGroupAssets = {
  headlines: { text: string; theme: string; pin: "P1" | "P2" | "P3" | "-" }[];
  descriptions: string[];
  callouts: string[];
  sitelinks: Sitelink[];
};

type SectionKey = "headlines" | "descriptions" | "callouts" | "sitelinks";

const LIMITS = {
  headline: 30,
  description: 90,
  callout: 25,
  sitelinkTitle: 25,
  sitelinkDesc: 35,
  path: 15,
};

const stageLabels: Record<Stage, string> = {
  1: "URL Intake",
  2: "Gap-Fill Questions",
  3: "Campaign Structure",
  4: "Copy Generation",
  5: "Review & Edit",
  6: "Export",
};

function domainFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "test-business.com";
  }
}

function inferFromUrl(url: string): InferredProfile {
  const domain = domainFromUrl(url);
  const brand = domain.split(".")[0]?.replace(/[-_]/g, " ") || "Test Brand";
  const brandTitle = brand
    .split(" ")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");

  return {
    businessName: brandTitle || "Test Brand",
    coreOffering: "Test Service",
    locationSignals: "Test City, Test State",
    usps: "Fast response, transparent pricing, trusted by local customers",
    tone: "Confident, clear, modern",
  };
}

function suggestedAdGroups(coreOffering: string): string[] {
  if (coreOffering.toLowerCase().includes("plumb")) {
    return ["Emergency Plumbing", "Drain Cleaning", "Water Heater Repair"];
  }
  if (coreOffering.toLowerCase().includes("legal")) {
    return ["Family Law", "Business Law", "Consultations"];
  }
  return ["Test Ad Group 1", "Test Ad Group 2", "Test Ad Group 3"];
}

function makeAssets(adGroup: string): AdGroupAssets {
  const themes = [
    "Feature",
    "Benefit",
    "CTA",
    "Social Proof",
    "Local Signal",
    "Feature",
    "Benefit",
    "CTA",
    "Social Proof",
    "Local Signal",
    "Feature",
    "Benefit",
    "CTA",
    "Social Proof",
    "Local Signal",
  ];

  const headlines = Array.from({ length: 15 }).map((_, i) => ({
    text: `Test ${adGroup} H${i + 1}`.slice(0, 30),
    theme: themes[i],
    pin: i === 0 ? "P1" : i === 1 ? "P2" : i === 2 ? "P3" : "-",
  }));

  const descriptions = Array.from({ length: 4 }).map(
    (_, i) => `Test description ${i + 1} for ${adGroup}. Built for modern SaaS demo usability testing.`.slice(0, 90),
  );

  const callouts = [
    "Test Benefit One",
    "Test Benefit Two",
    "Test Benefit Three",
    "Test Benefit Four",
    "Test Benefit Five",
    "Test Benefit Six",
    "Test Benefit Seven",
    "Test Benefit Eight",
  ];

  const sitelinks = Array.from({ length: 4 }).map((_, i) => ({
    title: `Test Sitelink ${i + 1}`,
    description1: "Test line one",
    description2: "Test line two",
    path: `/test-page-${i + 1}`,
  }));

  return { headlines, descriptions, callouts, sitelinks };
}

function charColor(length: number, limit: number): string {
  if (length > limit) return "text-rose-300";
  if (length >= Math.floor(limit * 0.85)) return "text-amber-300";
  return "text-emerald-300";
}

function makeSectionState(headlinesOpen = true): Record<SectionKey, boolean> {
  return {
    headlines: headlinesOpen,
    descriptions: false,
    callouts: false,
    sitelinks: false,
  };
}

export default function ProductPage() {
  const [stage, setStage] = useState<Stage>(1);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [inferred, setInferred] = useState<InferredProfile | null>(null);
  const [q1, setQ1] = useState("Test differentiation statement");
  const [q2, setQ2] = useState("Test geography");
  const [q3, setQ3] = useState("Test promotion");
  const [q4, setQ4] = useState("Test ideal customer");
  const [q5, setQ5] = useState("Test objections to overcome");

  const [adGroups, setAdGroups] = useState<string[]>([]);
  const [assets, setAssets] = useState<Record<string, AdGroupAssets>>({});
  const [activeAdGroup, setActiveAdGroup] = useState("");
  const [openSectionsByGroup, setOpenSectionsByGroup] = useState<
    Record<string, Record<SectionKey, boolean>>
  >({});
  const [stage5CopiedKey, setStage5CopiedKey] = useState<string | null>(null);

  const progress = useMemo(() => (stage / 6) * 100, [stage]);

  async function runIntake() {
    if (!url.trim()) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    const profile = inferFromUrl(url);
    setInferred(profile);
    setQ2(profile.locationSignals);
    setQ4(`Test ICP for ${profile.businessName}`);
    setAdGroups(suggestedAdGroups(profile.coreOffering));
    setLoading(false);
    setStage(2);
  }

  function addAdGroup() {
    setAdGroups((prev) => [...prev, `Test Ad Group ${prev.length + 1}`]);
  }

  function generateAllCopy() {
    const next: Record<string, AdGroupAssets> = {};
    const sectionState: Record<string, Record<SectionKey, boolean>> = {};
    adGroups.forEach((group) => {
      next[group] = makeAssets(group);
      sectionState[group] = makeSectionState(group === adGroups[0]);
    });
    setAssets(next);
    setOpenSectionsByGroup(sectionState);
    setActiveAdGroup(adGroups[0] || "");
    setStage(5);
  }

  function regenerateGroup(groupName: string) {
    setAssets((prev) => ({ ...prev, [groupName]: makeAssets(groupName) }));
  }

  function regenerateHeadline(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      const headlines = [...group.headlines];
      headlines[index] = {
        ...headlines[index],
        text: `Test ${groupName} H${index + 1} ${Math.floor(Math.random() * 100)}`.slice(0, LIMITS.headline),
      };
      return { ...prev, [groupName]: { ...group, headlines } };
    });
  }

  function regenerateDescription(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      const descriptions = [...group.descriptions];
      descriptions[index] = `Test description ${index + 1} for ${groupName}. Refreshed variant ${Math.floor(Math.random() * 100)}.`.slice(
        0,
        LIMITS.description,
      );
      return { ...prev, [groupName]: { ...group, descriptions } };
    });
  }

  function regenerateCallout(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      const callouts = [...group.callouts];
      callouts[index] = `Test Callout ${Math.floor(Math.random() * 100)}`.slice(0, LIMITS.callout);
      return { ...prev, [groupName]: { ...group, callouts } };
    });
  }

  function addHeadline(groupName: string) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      return {
        ...prev,
        [groupName]: {
          ...group,
          headlines: [...group.headlines, { text: "Test Headline", theme: "Custom", pin: "-" }],
        },
      };
    });
  }

  function removeHeadline(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group || group.headlines.length <= 1) return prev;
      return {
        ...prev,
        [groupName]: { ...group, headlines: group.headlines.filter((_, i) => i !== index) },
      };
    });
  }

  function addDescription(groupName: string) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      return { ...prev, [groupName]: { ...group, descriptions: [...group.descriptions, "Test description"] } };
    });
  }

  function removeDescription(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group || group.descriptions.length <= 1) return prev;
      return {
        ...prev,
        [groupName]: { ...group, descriptions: group.descriptions.filter((_, i) => i !== index) },
      };
    });
  }

  function addCallout(groupName: string) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      return { ...prev, [groupName]: { ...group, callouts: [...group.callouts, "Test Callout"] } };
    });
  }

  function removeCallout(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group || group.callouts.length <= 1) return prev;
      return {
        ...prev,
        [groupName]: { ...group, callouts: group.callouts.filter((_, i) => i !== index) },
      };
    });
  }

  function addSitelink(groupName: string) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group) return prev;
      return {
        ...prev,
        [groupName]: {
          ...group,
          sitelinks: [...group.sitelinks, { title: "Test Sitelink", description1: "Test line one", description2: "Test line two", path: "/test-path" }],
        },
      };
    });
  }

  function removeSitelink(groupName: string, index: number) {
    setAssets((prev) => {
      const group = prev[groupName];
      if (!group || group.sitelinks.length <= 1) return prev;
      return {
        ...prev,
        [groupName]: { ...group, sitelinks: group.sitelinks.filter((_, i) => i !== index) },
      };
    });
  }

  function copyStage5Text(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setStage5CopiedKey(key);
    setTimeout(() => setStage5CopiedKey(null), 1300);
  }

  function copyGroupSection(group: string, section: "headlines" | "descriptions" | "callouts" | "sitelinks" | "all") {
    const groupAssets = assets[group];
    if (!groupAssets) return;

    const blocks: string[] = [];
    if (section === "all" || section === "headlines") {
      blocks.push("Headlines");
      groupAssets.headlines.forEach((item, idx) => blocks.push(`${idx + 1}. ${item.text}`));
      blocks.push("");
    }
    if (section === "all" || section === "descriptions") {
      blocks.push("Descriptions");
      groupAssets.descriptions.forEach((item, idx) => blocks.push(`${idx + 1}. ${item}`));
      blocks.push("");
    }
    if (section === "all" || section === "callouts") {
      blocks.push("Callouts");
      groupAssets.callouts.forEach((item, idx) => blocks.push(`${idx + 1}. ${item}`));
      blocks.push("");
    }
    if (section === "all" || section === "sitelinks") {
      blocks.push("Sitelinks");
      groupAssets.sitelinks.forEach((item, idx) =>
        blocks.push(`${idx + 1}. ${item.title} | ${item.description1} | ${item.description2} | ${item.path}`),
      );
      blocks.push("");
    }

    copyStage5Text(`${group}-${section}`, blocks.join("\n"));
  }

  function exportText(): string {
    const lines: string[] = [];
    lines.push("AdForge Test Export");
    lines.push(`URL: ${url}`);
    lines.push("");
    adGroups.forEach((group) => {
      const groupAssets = assets[group];
      if (!groupAssets) return;
      lines.push(`## ${group}`);
      lines.push("Headlines:");
      groupAssets.headlines.forEach((h, idx) => lines.push(`${idx + 1}. ${h.text} [${h.theme}] (${h.pin})`));
      lines.push("Descriptions:");
      groupAssets.descriptions.forEach((d, idx) => lines.push(`${idx + 1}. ${d}`));
      lines.push("Callouts:");
      groupAssets.callouts.forEach((c, idx) => lines.push(`${idx + 1}. ${c}`));
      lines.push("Sitelinks:");
      groupAssets.sitelinks.forEach((s, idx) => lines.push(`${idx + 1}. ${s.title} | ${s.description1} | ${s.description2} | ${s.path}`));
      lines.push("");
    });
    return lines.join("\n");
  }

  function copyExport() {
    navigator.clipboard.writeText(exportText());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function downloadCsv() {
    const rows: string[] = ["ad_group,asset_type,text_1,text_2,text_3"];
    adGroups.forEach((group) => {
      const groupAssets = assets[group];
      if (!groupAssets) return;
      groupAssets.headlines.forEach((h) => rows.push(`"${group}","headline","${h.text}","${h.theme}","${h.pin}"`));
      groupAssets.descriptions.forEach((d) => rows.push(`"${group}","description","${d}","",""`));
      groupAssets.callouts.forEach((c) => rows.push(`"${group}","callout","${c}","",""`));
      groupAssets.sitelinks.forEach((s) =>
        rows.push(`"${group}","sitelink","${s.title}","${s.description1}","${s.description2} ${s.path}"`),
      );
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "adforge-test-export.csv";
    anchor.click();
    URL.revokeObjectURL(href);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                No-Auth Product Demo
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">AdForge Product Experience Test</h1>
              <p className="mt-2 text-sm text-slate-300">Modern SaaS flow with guided defaults and flexible editing. Mock content only.</p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm">
              Stage {stage}/6: <span className="text-cyan-300">{stageLabels[stage]}</span>
            </div>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {stage === 1 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Stage 1: URL Intake</h2>
            <p className="mt-1 text-sm text-slate-300">Paste a URL to simulate scraping and inferred business context.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://test-business.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none ring-cyan-400/60 transition focus:ring-2"
              />
              <button
                onClick={runIntake}
                disabled={loading || !url.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? "Analyzing..." : "Analyze URL"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {stage === 2 && inferred && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Stage 2: Gap-Fill Questions</h2>
            <p className="mt-1 text-sm text-slate-300">Only unresolved items are asked, conversationally.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <InfoCard label="Business Name" value={inferred.businessName} />
              <InfoCard label="Core Offering" value={inferred.coreOffering} />
              <InfoCard label="Location Signals" value={inferred.locationSignals} />
              <InfoCard label="Tone" value={inferred.tone} />
            </div>
            <div className="mt-6 grid gap-4">
              <Question label="What is the #1 reason customers choose you?" value={q1} onChange={setQ1} />
              <Question label="What geography do you serve most?" value={q2} onChange={setQ2} />
              <Question label="What is your main offer right now?" value={q3} onChange={setQ3} />
              <Question label="Who is your best-fit customer?" value={q4} onChange={setQ4} />
              <Question label="What objection should your ads overcome?" value={q5} onChange={setQ5} />
            </div>
            <div className="mt-6 flex gap-3">
              <StageBack onClick={() => setStage(1)} />
              <StageNext onClick={() => setStage(3)} />
            </div>
          </section>
        )}

        {stage === 3 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Stage 3: Campaign Structure Suggestion</h2>
            <p className="mt-1 text-sm text-slate-300">Accept, rename, remove, or add ad groups.</p>
            <div className="mt-5 space-y-3">
              {adGroups.map((group, idx) => (
                <div key={`${group}-${idx}`} className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 p-3">
                  <input
                    value={group}
                    onChange={(e) =>
                      setAdGroups((prev) => prev.map((item, i) => (i === idx ? e.target.value : item)))
                    }
                    className="w-full bg-transparent text-sm outline-none"
                  />
                  <button
                    onClick={() => setAdGroups((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                    aria-label="Remove ad group"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addAdGroup}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700"
            >
              <Plus className="h-4 w-4" />
              Add Ad Group
            </button>
            <div className="mt-6 flex gap-3">
              <StageBack onClick={() => setStage(2)} />
              <StageNext onClick={() => setStage(4)} disabled={!adGroups.length} />
            </div>
          </section>
        )}

        {stage === 4 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Stage 4: Copy Generation</h2>
            <p className="mt-1 text-sm text-slate-300">
              Generate 15 headlines, 4 descriptions, 6-8 callouts, and 4 sitelinks per ad group.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {adGroups.map((group) => (
                <div key={group} className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm">
                  <p className="font-medium">{group}</p>
                  <p className="mt-1 text-xs text-slate-400">Ready for test assets</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <StageBack onClick={() => setStage(3)} />
              <button
                onClick={generateAllCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
              >
                Generate Test Copy
                <Sparkles className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {stage === 5 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Stage 5: Review & Edit</h2>
            <p className="mt-1 text-sm text-slate-300">
              Inline editing enabled. Regenerate any ad group instantly. Copy assets per section for faster Google Ads implementation.
            </p>
            <div className="sticky top-3 z-20 mt-5 rounded-xl border border-slate-700 bg-slate-950/95 p-3 backdrop-blur">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => copyStage5Text("all-groups", exportText())}
                  className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300 hover:bg-cyan-500/20"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {stage5CopiedKey === "all-groups" ? "Copied All" : "Copy All Assets"}
                </button>
                <p className="ml-auto text-[11px] text-slate-400">
                  Limits: Headlines 30 chars • Descriptions 90 chars
                </p>
              </div>
            </div>
            <div className="mt-5 border-b border-slate-800">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {adGroups.map((group) => (
                  <button
                    key={group}
                    onClick={() => {
                      setActiveAdGroup(group);
                      setOpenSectionsByGroup((prev) => ({
                        ...prev,
                        [group]: prev[group] || makeSectionState(true),
                      }));
                    }}
                    className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      activeAdGroup === group
                        ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </div>

            {activeAdGroup && assets[activeAdGroup] && (
              <div className="mt-5 rounded-xl border border-slate-700 bg-slate-950 p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-medium">{activeAdGroup}</h3>
                    <p className="text-xs text-slate-400">Active ad group workspace</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => copyGroupSection(activeAdGroup, "all")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs hover:bg-slate-800"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {stage5CopiedKey === `${activeAdGroup}-all` ? "Copied" : "Copy Group"}
                    </button>
                    <button
                      onClick={() => regenerateGroup(activeAdGroup)}
                      className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300 hover:bg-cyan-500/20"
                    >
                      Regenerate Entire Ad Group
                    </button>
                  </div>
                </div>

                {(["headlines", "descriptions", "callouts", "sitelinks"] as SectionKey[]).map((section) => {
                  const open = openSectionsByGroup[activeAdGroup]?.[section] ?? (section === "headlines");
                  const groupAssets = assets[activeAdGroup];

                  return (
                    <div key={section} className="mb-3 rounded-lg border border-slate-700 bg-slate-900">
                      <button
                        onClick={() =>
                          setOpenSectionsByGroup((prev) => ({
                            ...prev,
                            [activeAdGroup]: {
                              ...(prev[activeAdGroup] || makeSectionState(section === "headlines")),
                              [section]: !open,
                            },
                          }))
                        }
                        className="flex w-full items-center justify-between px-3 py-2 text-left"
                      >
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                          {section === "headlines"
                            ? "Headlines"
                            : section === "descriptions"
                              ? "Descriptions"
                              : section === "callouts"
                                ? "Callouts"
                                : "Sitelinks"}
                        </span>
                        {open ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                      </button>

                      {open && (
                        <div className="border-t border-slate-700 p-3">
                          {section === "headlines" && (
                            <>
                              <div className="mb-2 flex items-center justify-between">
                                <button
                                  onClick={() => copyGroupSection(activeAdGroup, "headlines")}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Copy className="h-3 w-3" />
                                  {stage5CopiedKey === `${activeAdGroup}-headlines` ? "Copied" : "Copy Headlines"}
                                </button>
                                <button
                                  onClick={() => addHeadline(activeAdGroup)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Headline
                                </button>
                              </div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {groupAssets.headlines.map((item, idx) => (
                                  <div key={idx} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
                                    <div className="mb-1 flex items-center gap-2">
                                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">{item.theme}</span>
                                      {item.pin !== "-" ? (
                                        <span
                                          title="Pinning tells Google to keep this headline in a preferred position more often."
                                          className="inline-flex items-center gap-1 rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] text-cyan-200"
                                        >
                                          <Pin className="h-3 w-3" />
                                          {item.pin}
                                        </span>
                                      ) : null}
                                      <div className="ml-auto flex items-center gap-1">
                                        <button
                                          onClick={() => regenerateHeadline(activeAdGroup, idx)}
                                          className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                                          title="Regenerate this headline"
                                        >
                                          <RefreshCw className="h-3 w-3" />
                                        </button>
                                        <button
                                          onClick={() => removeHeadline(activeAdGroup, idx)}
                                          className="rounded border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/20"
                                          title="Remove this headline"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </button>
                                      </div>
                                    </div>
                                    <input
                                      value={item.text}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const headlines = [...group.headlines];
                                          headlines[idx] = { ...headlines[idx], text: e.target.value };
                                          return { ...prev, [activeAdGroup]: { ...group, headlines } };
                                        })
                                      }
                                      className="w-full bg-transparent text-sm outline-none"
                                    />
                                    <p className={`mt-1 text-[11px] ${charColor(item.text.length, LIMITS.headline)}`}>
                                      {item.text.length}/{LIMITS.headline}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {section === "descriptions" && (
                            <>
                              <div className="mb-2 flex items-center justify-between">
                                <button
                                  onClick={() => copyGroupSection(activeAdGroup, "descriptions")}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Copy className="h-3 w-3" />
                                  {stage5CopiedKey === `${activeAdGroup}-descriptions` ? "Copied" : "Copy Descriptions"}
                                </button>
                                <button
                                  onClick={() => addDescription(activeAdGroup)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Description
                                </button>
                              </div>
                              <div className="grid gap-2">
                                {groupAssets.descriptions.map((text, idx) => (
                                  <div key={idx} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
                                    <div className="mb-1 flex justify-end">
                                      <div className="flex items-center gap-1">
                                        <button
                                          onClick={() => regenerateDescription(activeAdGroup, idx)}
                                          className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                                          title="Regenerate this description"
                                        >
                                          <RefreshCw className="h-3 w-3" />
                                        </button>
                                        <button
                                          onClick={() => removeDescription(activeAdGroup, idx)}
                                          className="rounded border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/20"
                                          title="Remove this description"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </button>
                                      </div>
                                    </div>
                                    <textarea
                                      value={text}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const descriptions = [...group.descriptions];
                                          descriptions[idx] = e.target.value;
                                          return { ...prev, [activeAdGroup]: { ...group, descriptions } };
                                        })
                                      }
                                      className="min-h-[68px] w-full bg-transparent text-sm outline-none"
                                    />
                                    <p className={`text-[11px] ${charColor(text.length, LIMITS.description)}`}>
                                      {text.length}/{LIMITS.description}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {section === "callouts" && (
                            <>
                              <div className="mb-2 flex items-center justify-between">
                                <button
                                  onClick={() => copyGroupSection(activeAdGroup, "callouts")}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Copy className="h-3 w-3" />
                                  {stage5CopiedKey === `${activeAdGroup}-callouts` ? "Copied" : "Copy Callouts"}
                                </button>
                                <button
                                  onClick={() => addCallout(activeAdGroup)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Callout
                                </button>
                              </div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {groupAssets.callouts.map((text, idx) => (
                                  <div key={idx} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
                                    <div className="mb-1 flex justify-end gap-1">
                                      <button
                                        onClick={() => regenerateCallout(activeAdGroup, idx)}
                                        className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                                        title="Regenerate this callout"
                                      >
                                        <RefreshCw className="h-3 w-3" />
                                      </button>
                                      <button
                                        onClick={() => removeCallout(activeAdGroup, idx)}
                                        className="rounded border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/20"
                                        title="Remove this callout"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                    <input
                                      value={text}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const callouts = [...group.callouts];
                                          callouts[idx] = e.target.value;
                                          return { ...prev, [activeAdGroup]: { ...group, callouts } };
                                        })
                                      }
                                      className="w-full bg-transparent text-xs outline-none"
                                    />
                                    <p className={`mt-1 text-[11px] ${charColor(text.length, LIMITS.callout)}`}>
                                      {text.length}/{LIMITS.callout}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {section === "sitelinks" && (
                            <>
                              <div className="mb-2 flex items-center justify-between">
                                <button
                                  onClick={() => copyGroupSection(activeAdGroup, "sitelinks")}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Copy className="h-3 w-3" />
                                  {stage5CopiedKey === `${activeAdGroup}-sitelinks` ? "Copied" : "Copy Sitelinks"}
                                </button>
                                <button
                                  onClick={() => addSitelink(activeAdGroup)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] hover:bg-slate-800"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Sitelink
                                </button>
                              </div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {groupAssets.sitelinks.map((site, idx) => (
                                  <div key={idx} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
                                    <div className="mb-1 flex justify-end">
                                      <button
                                        onClick={() => removeSitelink(activeAdGroup, idx)}
                                        className="rounded border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/20"
                                        title="Remove this sitelink"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                    <input
                                      value={site.title}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const sitelinks = [...group.sitelinks];
                                          sitelinks[idx] = { ...sitelinks[idx], title: e.target.value };
                                          return { ...prev, [activeAdGroup]: { ...group, sitelinks } };
                                        })
                                      }
                                      className="mb-1 w-full bg-transparent text-sm font-medium outline-none"
                                    />
                                    <p className={`mb-1 text-[11px] ${charColor(site.title.length, LIMITS.sitelinkTitle)}`}>
                                      Title {site.title.length}/{LIMITS.sitelinkTitle}
                                    </p>
                                    <input
                                      value={site.description1}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const sitelinks = [...group.sitelinks];
                                          sitelinks[idx] = { ...sitelinks[idx], description1: e.target.value };
                                          return { ...prev, [activeAdGroup]: { ...group, sitelinks } };
                                        })
                                      }
                                      className="mb-1 w-full bg-transparent text-xs text-slate-300 outline-none"
                                    />
                                    <p className={`mb-1 text-[11px] ${charColor(site.description1.length, LIMITS.sitelinkDesc)}`}>
                                      Line 1 {site.description1.length}/{LIMITS.sitelinkDesc}
                                    </p>
                                    <input
                                      value={site.description2}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const sitelinks = [...group.sitelinks];
                                          sitelinks[idx] = { ...sitelinks[idx], description2: e.target.value };
                                          return { ...prev, [activeAdGroup]: { ...group, sitelinks } };
                                        })
                                      }
                                      className="mb-1 w-full bg-transparent text-xs text-slate-300 outline-none"
                                    />
                                    <p className={`mb-1 text-[11px] ${charColor(site.description2.length, LIMITS.sitelinkDesc)}`}>
                                      Line 2 {site.description2.length}/{LIMITS.sitelinkDesc}
                                    </p>
                                    <input
                                      value={site.path}
                                      onChange={(e) =>
                                        setAssets((prev) => {
                                          const group = prev[activeAdGroup];
                                          if (!group) return prev;
                                          const sitelinks = [...group.sitelinks];
                                          sitelinks[idx] = { ...sitelinks[idx], path: e.target.value };
                                          return { ...prev, [activeAdGroup]: { ...group, sitelinks } };
                                        })
                                      }
                                      className="w-full bg-transparent text-[11px] text-slate-400 outline-none"
                                    />
                                    <p className={`text-[11px] ${charColor(site.path.length, LIMITS.path)}`}>
                                      Path {site.path.length}/{LIMITS.path}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <StageBack onClick={() => setStage(4)} />
              <StageNext onClick={() => setStage(6)} />
            </div>
          </section>
        )}

        {stage === 6 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">Stage 6: Export</h2>
            <p className="mt-1 text-sm text-slate-300">Export in copy-paste or CSV format for Google Ads build workflows.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={copyExport}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
              >
                <Copy className="h-4 w-4" />
                {copied ? "Copied" : "Copy Export Text"}
              </button>
              <button
                onClick={downloadCsv}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
              >
                <Download className="h-4 w-4" />
                Download CSV
              </button>
            </div>
            <pre className="mt-5 max-h-[320px] overflow-auto rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs text-slate-300">
              {exportText()}
            </pre>
            <div className="mt-6 flex gap-3">
              <StageBack onClick={() => setStage(5)} />
              <button
                onClick={() => {
                  setStage(1);
                  setAssets({});
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/20"
              >
                <CheckCircle2 className="h-4 w-4" />
                Start New Test Run
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function StageBack({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700">
      Back
    </button>
  );
}

function StageNext({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Continue
      <ArrowRight className="h-4 w-4" />
    </button>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
      <p className="text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-sm text-slate-200">{value}</p>
    </div>
  );
}

function Question({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-xs uppercase tracking-wide text-slate-400">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-cyan-400/60 transition focus:ring-2"
      />
    </label>
  );
}
