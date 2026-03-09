"use client";

import { useState, useRef, useEffect } from "react";

// ── Types ──────────────────────────────────────────────────────────────────

type CampaignGoal = "leads" | "sales" | "calls" | "foottraffic";
type HeadlineGroup = "kw" | "usp" | "cta";
type ActiveTab = "headlines" | "descriptions" | "keywords" | "export";

interface Description { label: string; color: string; text: string; }
interface AdCopy {
  keywordHeadlines: string[];
  uspHeadlines: string[];
  ctaHeadlines: string[];
  descriptions: Description[];
  keywords: { commercial: string[]; brand: string[]; longtail: string[] };
  keywordFlags: Record<string, string>;
  pinning: { position1: string; position2: string; rationale: string };
}
interface Brief { [key: string]: string; }
interface AltState { groupKey: HeadlineGroup; index: number; loading: boolean; options: string[]; }

// ── Helpers ────────────────────────────────────────────────────────────────

function trimToWordBoundary(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const words = text.split(" ");
  let result = "";
  for (const word of words) {
    const candidate = result ? `${result} ${word}` : word;
    if (candidate.length <= limit) result = candidate;
    else break;
  }
  return result;
}

function toDomainLabel(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "your business";
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fitHeadline(text: string): string {
  const clipped = trimToWordBoundary(text, 30).trim();
  if (clipped.length >= 10) return clipped;
  return "Grow Your Results";
}

function normalizeList(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3);
}

function buildPrototypeBrief(
  url: string,
  goal: CampaignGoal | "",
  targetCustomer: string,
  usps: string
): Brief {
  const domain = toDomainLabel(url);
  const audience = targetCustomer.trim() || "high-intent buyers";
  const uspList = normalizeList(usps);

  return {
    BUSINESS_SUMMARY: `${domain} offers solutions focused on ${audience}.`,
    IDEAL_CUSTOMER: audience,
    TOP_USPS: uspList.join(", ") || "Fast onboarding, clear value, practical outcomes",
    PAIN_POINTS: "Wasted budget, weak ad relevance, low conversion intent",
    PRIMARY_OFFER: "Get stronger ad copy and launch faster",
    BRAND_TONE: "Expert",
    MISSING_FROM_SITE: "Social proof, concrete pricing context, and stronger call-to-action specificity",
    KEYWORD_THEMES: `${domain}, campaign optimization, conversion-focused copy, paid search strategy, ad testing`,
  };
}

function buildPrototypeResponse(
  url: string,
  goal: CampaignGoal | "",
  targetCustomer: string,
  usps: string
): string {
  const domain = toDomainLabel(url);
  const audience = targetCustomer.trim() || "Ready-to-buy teams";
  const uspList = normalizeList(usps);
  const primaryUsp = uspList[0] || "Expert-built campaigns";
  const secondaryUsp = uspList[1] || "Faster setup";
  const tertiaryUsp = uspList[2] || "Clear measurable wins";

  const goalCta = {
    leads: "Get Qualified Leads",
    sales: "Drive More Sales",
    calls: "Get More Calls",
    foottraffic: "Increase Local Visits",
  }[goal || "leads"];

  const kw = [
    fitHeadline(`${domain} Ad Strategy`),
    fitHeadline(`${domain} PPC Experts`),
    fitHeadline(`Conversion Ad Copy`),
    fitHeadline(`Search Ads For ${audience}`),
    fitHeadline(`High Intent Ad Messaging`),
  ];

  const uspHeadlines = [
    fitHeadline(primaryUsp),
    fitHeadline(secondaryUsp),
    fitHeadline(tertiaryUsp),
    fitHeadline("No Agency Bloat"),
    fitHeadline("Built For Fast Testing"),
  ];

  const ctas = [
    fitHeadline(goalCta),
    fitHeadline("Launch Campaign Copy"),
    fitHeadline("Start Your Ad Build"),
    fitHeadline("Get Copy You Can Use"),
    fitHeadline("See Better CTR Today"),
  ];

  const descriptions = [
    `Built for ${audience} with focused messaging and clear conversion goals. Start now.`,
    `Fix low-performing ads with stronger offers, cleaner headlines, and buyer intent fit.`,
    `Research-backed structure, punchy headlines, conversion-first descriptions. Test today.`,
    `Prototype quickly, validate usability, then connect real APIs and user flows later.`,
  ].map((d) => trimToWordBoundary(d, 90));

  return `KEYWORD STRENGTH HEADLINES
1. ${kw[0]}
2. ${kw[1]}
3. ${kw[2]}
4. ${kw[3]}
5. ${kw[4]}

UNIQUE SELLING POINT HEADLINES
1. ${uspHeadlines[0]}
2. ${uspHeadlines[1]}
3. ${uspHeadlines[2]}
4. ${uspHeadlines[3]}
5. ${uspHeadlines[4]}

CALL TO ACTION HEADLINES
1. ${ctas[0]}
2. ${ctas[1]}
3. ${ctas[2]}
4. ${ctas[3]}
5. ${ctas[4]}

DESCRIPTIONS
1. ${descriptions[0]}
2. ${descriptions[1]}
3. ${descriptions[2]}
4. ${descriptions[3]}

COMMERCIAL INTENT KEYWORDS
1. ${domain} ad services
2. conversion ad copy
3. paid search strategy
4. ppc headline ideas
5. google ad messaging

BRAND / PRODUCT KEYWORDS
1. ${domain} copy framework
2. ${domain} ad product
3. ${domain} campaign tool
4. ${domain} ads workflow
5. ${domain} growth copy

LONG-TAIL KEYWORDS
1. ad copy for ${audience.toLowerCase()}
2. how to improve search ad headlines
3. better conversion-focused ad text
4. prototype ads before api integration
5. usability test ad generator workflow

PINNING SUGGESTIONS
Position 1: ${kw[0]}
Position 2: ${uspHeadlines[0]}
Rationale: Use search intent first, then reinforce value with a specific differentiator from the brief.`;
}

function buildAlternatives(source: string, groupKey: HeadlineGroup): string[] {
  const stems = source.replace(/[^\w\s]/g, "").trim();
  const options = groupKey === "cta"
    ? [
        `Start With ${stems}`,
        `Try ${stems} Today`,
        `Launch ${stems} Fast`,
      ]
    : groupKey === "usp"
      ? [
          `${stems} That Converts`,
          `Why ${stems} Works`,
          `${stems} For Growth`,
        ]
      : [
          `${stems} For Search`,
          `${stems} That Sells`,
          `${stems} For ROI`,
        ];

  return options.map((item) => fitHeadline(item));
}

function parseFullResponse(raw: string): AdCopy {
  const keywordHeadlines: string[] = [];
  const uspHeadlines: string[] = [];
  const ctaHeadlines: string[] = [];
  const descriptions: Description[] = [];
  const commercial: string[] = [];
  const brand: string[] = [];
  const longtail: string[] = [];
  const keywordFlags: Record<string, string> = {};
  let pinPosition1 = "";
  let pinPosition2 = "";
  let pinRationale = "";

  const descMeta = [
    { label: "Benefit-led", color: "#22c55e" },
    { label: "Pain Point", color: "#3b82f6" },
    { label: "Feature Stack", color: "#a855f7" },
    { label: "Urgency", color: "#f59e0b" },
  ];

  type Section = "kw" | "usp" | "cta" | "desc" | "commercial" | "brand" | "longtail" | "pinning" | null;
  let section: Section = null;

  for (const line of raw.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (/^KEYWORD STRENGTH HEADLINES/i.test(line)) { section = "kw"; continue; }
    if (/^UNIQUE SELLING POINT HEADLINES/i.test(line)) { section = "usp"; continue; }
    if (/^CALL TO ACTION HEADLINES/i.test(line)) { section = "cta"; continue; }
    if (/^DESCRIPTIONS$/i.test(line)) { section = "desc"; continue; }
    if (/^COMMERCIAL INTENT KEYWORDS/i.test(line)) { section = "commercial"; continue; }
    if (/^BRAND.*KEYWORDS/i.test(line)) { section = "brand"; continue; }
    if (/^LONG.?TAIL KEYWORDS/i.test(line)) { section = "longtail"; continue; }
    if (/^PINNING SUGGESTIONS/i.test(line)) { section = "pinning"; continue; }

    const clean = line
      .replace(/^\d+\.\s*/, "")
      .replace(/^[-•*]\s*/, "")
      .replace(/^["']|["']$/g, "")
      .replace(/—\s*verify.*$/i, "")
      .trim();

    if (!clean || clean.length < 2) continue;

    const flagMatch = clean.match(/^(.+?)\s*[—–-]\s*FLAG:\s*(.+)$/i);
    const kwText = flagMatch ? flagMatch[1].trim() : clean;
    const flagReason = flagMatch ? flagMatch[2].trim() : null;

    switch (section) {
      case "kw":
        if (keywordHeadlines.length < 5) {
          const h = trimToWordBoundary(clean, 30);
          if (h.length >= 10) keywordHeadlines.push(h);
        }
        break;
      case "usp":
        if (uspHeadlines.length < 5) {
          const h = trimToWordBoundary(clean, 30);
          if (h.length >= 10) uspHeadlines.push(h);
        }
        break;
      case "cta":
        if (ctaHeadlines.length < 5) {
          const h = trimToWordBoundary(clean, 30);
          if (h.length >= 10) ctaHeadlines.push(h);
        }
        break;
      case "desc":
        if (descriptions.length < 4) {
          const d = trimToWordBoundary(clean, 90);
          if (d.length >= 10) descriptions.push({ ...descMeta[descriptions.length], text: d });
        }
        break;
      case "commercial":
        if (commercial.length < 5) {
          commercial.push(kwText);
          if (flagReason) keywordFlags[kwText] = flagReason;
        }
        break;
      case "brand":
        if (brand.length < 5) {
          brand.push(kwText);
          if (flagReason) keywordFlags[kwText] = flagReason;
        }
        break;
      case "longtail":
        if (longtail.length < 5) {
          longtail.push(kwText);
          if (flagReason) keywordFlags[kwText] = flagReason;
        }
        break;
      case "pinning":
        if (/position.?1/i.test(clean)) pinPosition1 = clean.replace(/position.?1[:\s]*/i, "").trim();
        else if (/position.?2/i.test(clean)) pinPosition2 = clean.replace(/position.?2[:\s]*/i, "").trim();
        else if (/rationale/i.test(clean)) pinRationale = clean.replace(/rationale[:\s]*/i, "").trim();
        break;
    }
  }

  return {
    keywordHeadlines, uspHeadlines, ctaHeadlines, descriptions,
    keywords: { commercial, brand, longtail },
    keywordFlags,
    pinning: { position1: pinPosition1, position2: pinPosition2, rationale: pinRationale },
  };
}

function buildExportText(
  kwH: string[], uspH: string[], ctaH: string[],
  adCopy: AdCopy
): string {
  const allHeadlines = [...kwH, ...uspH, ...ctaH];
  return [
    "== HEADLINES ==",
    ...allHeadlines.map((h, i) => `${i + 1}. ${h}`),
    "",
    "== DESCRIPTIONS ==",
    ...adCopy.descriptions.map((d, i) => `${i + 1}. ${d.text}`),
    "",
    "== PINNING RECOMMENDATIONS ==",
    `Position 1: ${adCopy.pinning.position1}`,
    `Position 2: ${adCopy.pinning.position2}`,
    `Why: ${adCopy.pinning.rationale}`,
    "",
    "== SUGGESTED KEYWORDS ==",
    "Commercial Intent:",
    ...adCopy.keywords.commercial.map((k) => `  ${k}${adCopy.keywordFlags[k] ? ` ⚠️ ${adCopy.keywordFlags[k]}` : ""}`),
    "Brand / Product:",
    ...adCopy.keywords.brand.map((k) => `  ${k}${adCopy.keywordFlags[k] ? ` ⚠️ ${adCopy.keywordFlags[k]}` : ""}`),
    "Long-Tail:",
    ...adCopy.keywords.longtail.map((k) => `  ${k}${adCopy.keywordFlags[k] ? ` ⚠️ ${adCopy.keywordFlags[k]}` : ""}`),
  ].join("\n");
}

// ── Sub-Components ─────────────────────────────────────────────────────────

function LoadingScreen({ msg, stage }: { msg: string; stage: number }) {
  const stages = ["Reading your website", "Analysing your business", "Writing your copy"];
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none" style={{ margin: "0 auto 24px", display: "block" }}>
        <rect width="52" height="52" rx="14" fill="rgba(249,115,22,0.1)" />
        <path d="M26 14L33 24H19L26 14Z" fill="#f97316">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
        </path>
        <path d="M26 38L19 28H33L26 38Z" fill="#f97316" opacity="0.4">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.2s" repeatCount="indefinite" />
        </path>
      </svg>
      <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 28px", color: "#f8fafc" }}>
        Building your ad assets
      </h2>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {stages.map((s, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 14px", borderRadius: 20,
            background: i < stage ? "rgba(249,115,22,0.15)" : i === stage ? "rgba(249,115,22,0.08)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${i < stage ? "rgba(249,115,22,0.4)" : i === stage ? "rgba(249,115,22,0.2)" : "rgba(255,255,255,0.06)"}`,
          }}>
            <span style={{ fontSize: 12 }}>
              {i < stage ? "✓" : i === stage ? "⟳" : "○"}
            </span>
            <span style={{ fontSize: 12, fontFamily: "'DM Mono', monospace", color: i <= stage ? "#f97316" : "#475569" }}>
              {s}
            </span>
          </div>
        ))}
      </div>
      <p style={{ color: "#475569", fontSize: 13, fontFamily: "'DM Mono', monospace" }}>{msg}</p>
    </div>
  );
}

function CharBar({ length, limit }: { length: number; limit: number }) {
  const pct = Math.min(length / limit, 1);
  const color = length > limit ? "#ef4444" : pct > 0.85 ? "#f59e0b" : "#22c55e";
  return (
    <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct * 100}%`, background: color, borderRadius: 2, transition: "width 0.3s" }} />
    </div>
  );
}

function HeadlineCard({
  text, groupKey, index, badge, badgeColor,
  onUpdate, onRegenerate, altState,
}: {
  text: string; groupKey: HeadlineGroup; index: number;
  badge: string; badgeColor: string;
  onUpdate: (g: HeadlineGroup, i: number, v: string) => void;
  onRegenerate: (g: HeadlineGroup, i: number) => void;
  altState: AltState | null;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isThisAlt = altState?.groupKey === groupKey && altState?.index === index;

  useEffect(() => { setDraft(text); }, [text]);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function commitEdit() {
    setEditing(false);
    if (draft.trim() && draft !== text) onUpdate(groupKey, index, draft.trim());
    else setDraft(text);
  }

  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${isThisAlt ? "rgba(249,115,22,0.35)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: 12,
        padding: "12px 14px",
        transition: "border-color 0.2s, background 0.2s",
      }}>
        {/* Top row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{
            fontSize: 10, fontFamily: "'DM Mono', monospace", fontWeight: 600,
            letterSpacing: "0.06em", textTransform: "uppercase",
            background: `${badgeColor}20`, color: badgeColor,
            border: `1px solid ${badgeColor}40`,
            borderRadius: 5, padding: "2px 7px",
          }}>
            {badge}
          </span>
          <div style={{ flex: 1 }} />
          <span style={{
            fontSize: 11, fontFamily: "'DM Mono', monospace",
            color: text.length > 30 ? "#ef4444" : text.length > 25 ? "#f59e0b" : "#475569",
          }}>
            {text.length}/30
          </span>
        </div>

        {/* Editable text */}
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => { if (e.key === "Enter") commitEdit(); if (e.key === "Escape") { setEditing(false); setDraft(text); } }}
            maxLength={30}
            style={{
              width: "100%", background: "rgba(249,115,22,0.06)",
              border: "1px solid rgba(249,115,22,0.3)", borderRadius: 8,
              padding: "6px 10px", fontSize: 14, color: "#f1f5f9",
              fontFamily: "'DM Sans', sans-serif", outline: "none",
            }}
          />
        ) : (
          <p
            onClick={() => setEditing(true)}
            title="Click to edit"
            style={{
              fontSize: 14, color: "#e2e8f0", margin: 0, lineHeight: 1.4,
              cursor: "text", padding: "2px 0",
            }}
          >
            {text}
          </p>
        )}

        <CharBar length={text.length} limit={30} />

        {/* Action row */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10 }}>
          <button
            onClick={handleCopy}
            title="Copy to clipboard"
            style={{
              display: "flex", alignItems: "center", gap: 5,
              background: copied ? "rgba(34,197,94,0.1)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 7, padding: "4px 10px", cursor: "pointer",
              fontSize: 12, color: copied ? "#22c55e" : "#64748b",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
              transition: "all 0.15s",
            }}
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
          <button
            onClick={() => setEditing(true)}
            title="Edit headline"
            style={{
              display: "flex", alignItems: "center", gap: 5,
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 7, padding: "4px 10px", cursor: "pointer",
              fontSize: 12, color: "#64748b", fontFamily: "'DM Sans', sans-serif",
            }}
          >
            ✏️ Edit
          </button>
          <button
            onClick={() => onRegenerate(groupKey, index)}
            title="Get 3 AI alternatives"
            style={{
              display: "flex", alignItems: "center", gap: 5,
              background: isThisAlt ? "rgba(249,115,22,0.12)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${isThisAlt ? "rgba(249,115,22,0.3)" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 7, padding: "4px 10px", cursor: "pointer",
              fontSize: 12, color: isThisAlt ? "#f97316" : "#64748b",
              fontFamily: "'DM Sans', sans-serif",
              transition: "all 0.15s",
            }}
          >
            ✨ Alternatives
          </button>
        </div>
      </div>

      {/* Alternatives panel */}
      {isThisAlt && (
        <div style={{
          background: "rgba(249,115,22,0.04)",
          border: "1px solid rgba(249,115,22,0.2)",
          borderRadius: 12, padding: 14, marginTop: 4,
        }}>
          {altState.loading ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14 }}>✨</span>
              <span style={{ fontSize: 13, color: "#f97316", fontFamily: "'DM Mono', monospace" }}>
                Generating alternatives...
              </span>
            </div>
          ) : (
            <>
              <p style={{ fontSize: 11, color: "#f97316", fontFamily: "'DM Mono', monospace", margin: "0 0 10px", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                Choose an alternative:
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
                {altState.options.map((opt, i) => (
                  <div
                    key={i}
                    onClick={() => onUpdate(groupKey, index, opt)}
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 10, padding: "10px 12px", cursor: "pointer",
                      transition: "border-color 0.15s, background 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(249,115,22,0.4)";
                      e.currentTarget.style.background = "rgba(249,115,22,0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                      e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                    }}
                  >
                    <p style={{ fontSize: 13.5, color: "#e2e8f0", margin: "0 0 6px", lineHeight: 1.4 }}>{opt}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <CharBar length={opt.length} limit={30} />
                      <span style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#475569", marginLeft: 8, whiteSpace: "nowrap" }}>
                        {opt.length}/30
                      </span>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <span style={{ fontSize: 11, color: "#f97316", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                        Use this →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => onUpdate(groupKey, index, text)}
                style={{ marginTop: 10, background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "#475569", fontFamily: "'DM Sans', sans-serif" }}
              >
                Keep original
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function BriefPanel({ brief }: { brief: Brief }) {
  const [open, setOpen] = useState(false);
  const fields = [
    { key: "BUSINESS_SUMMARY", label: "What we found" },
    { key: "IDEAL_CUSTOMER", label: "Ideal customer" },
    { key: "TOP_USPS", label: "Top USPs identified" },
    { key: "PAIN_POINTS", label: "Pain points" },
    { key: "PRIMARY_OFFER", label: "Primary offer" },
    { key: "BRAND_TONE", label: "Brand tone" },
    { key: "MISSING_FROM_SITE", label: "⚠️ Missing from site" },
  ].filter((f) => brief[f.key]);

  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 12, marginBottom: 24, overflow: "hidden",
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%", background: "none", border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 18px", color: "#64748b", fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
          <span>🔍</span> How we read your website
        </span>
        <span style={{ fontSize: 14, transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "rotate(0)" }}>
          ▾
        </span>
      </button>
      {open && (
        <div style={{ padding: "0 18px 16px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {fields.map(({ key, label }) => (
            <div key={key} style={{ padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <p style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#475569", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {label}
              </p>
              <p style={{ fontSize: 13.5, color: key === "MISSING_FROM_SITE" ? "#f59e0b" : "#94a3b8", margin: 0, lineHeight: 1.5 }}>
                {brief[key]}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function GeneratePage() {
  const [step, setStep] = useState<"url" | "questions" | "loading" | "results">("url");
  const [loadingStage, setLoadingStage] = useState(0);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  const [url, setUrl] = useState("");
  const [goal, setGoal] = useState<CampaignGoal | "">("");
  const [targetCustomer, setTargetCustomer] = useState("");
  const [usps, setUsps] = useState("");

  const [adCopy, setAdCopy] = useState<AdCopy | null>(null);
  const [brief, setBrief] = useState<Brief>({});
  const [kwHeadlines, setKwHeadlines] = useState<string[]>([]);
  const [uspHeadlines, setUspHeadlines] = useState<string[]>([]);
  const [ctaHeadlines, setCtaHeadlines] = useState<string[]>([]);
  const [altState, setAltState] = useState<AltState | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("headlines");
  const [exportCopied, setExportCopied] = useState(false);
  const [expandedFlag, setExpandedFlag] = useState<string | null>(null);

  async function generate() {
    if (!url) return;
    setStep("loading");
    setError(null);
    setLoadingStage(0);

    try {
      setLoadingMsg("Structuring your product brief...");
      setLoadingStage(0);
      await sleep(350);
      const prototypeBrief = buildPrototypeBrief(url, goal, targetCustomer, usps);

      setLoadingMsg("Building message angles...");
      setLoadingStage(1);
      await sleep(350);

      setLoadingMsg("Composing prototype ad copy...");
      setLoadingStage(2);
      await sleep(450);

      const copyText = buildPrototypeResponse(url, goal, targetCustomer, usps);
      const parsed = parseFullResponse(copyText);
      setAdCopy(parsed);
      setBrief(prototypeBrief);
      setKwHeadlines([...parsed.keywordHeadlines]);
      setUspHeadlines([...parsed.uspHeadlines]);
      setCtaHeadlines([...parsed.ctaHeadlines]);
      setRemaining(null);
      setStep("results");
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please try again.");
      setStep("questions");
    }
  }

  async function handleRegenerate(groupKey: HeadlineGroup, index: number) {
    const currentText = groupKey === "kw" ? kwHeadlines[index] : groupKey === "usp" ? uspHeadlines[index] : ctaHeadlines[index];
    setAltState({ groupKey, index, loading: true, options: [] });

    try {
      await sleep(220);
      const alternatives = buildAlternatives(currentText, groupKey);
      setAltState({ groupKey, index, loading: false, options: alternatives });
    } catch {
      setAltState(null);
    }
  }

  function handleUpdate(groupKey: HeadlineGroup, index: number, value: string) {
    if (groupKey === "kw") setKwHeadlines((p) => p.map((h, i) => i === index ? value : h));
    if (groupKey === "usp") setUspHeadlines((p) => p.map((h, i) => i === index ? value : h));
    if (groupKey === "cta") setCtaHeadlines((p) => p.map((h, i) => i === index ? value : h));
    setAltState(null);
  }

  function handleExportCopy() {
    if (!adCopy) return;
    navigator.clipboard.writeText(buildExportText(kwHeadlines, uspHeadlines, ctaHeadlines, adCopy));
    setExportCopied(true);
    setTimeout(() => setExportCopied(false), 2000);
  }

  const goalOptions = [
    { value: "leads" as CampaignGoal, label: "Get more leads", emoji: "📋" },
    { value: "sales" as CampaignGoal, label: "Drive product sales", emoji: "🛒" },
    { value: "calls" as CampaignGoal, label: "Get phone calls", emoji: "📞" },
    { value: "foottraffic" as CampaignGoal, label: "Drive local visits", emoji: "📍" },
  ];

  const headlineGroups = [
    { key: "kw" as HeadlineGroup, label: "Keyword Strength", badge: "Keyword", color: "#3b82f6", headlines: kwHeadlines },
    { key: "usp" as HeadlineGroup, label: "Unique Selling Points", badge: "USP", color: "#a855f7", headlines: uspHeadlines },
    { key: "cta" as HeadlineGroup, label: "Calls to Action", badge: "CTA", color: "#f97316", headlines: ctaHeadlines },
  ];

  const s = {
    wrap: { minHeight: "100vh", background: "#0a0a0f", backgroundImage: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(249,115,22,0.12), transparent)", fontFamily: "'DM Sans', sans-serif", color: "#f8fafc", paddingBottom: 80 } as React.CSSProperties,
    nav: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 32px", borderBottom: "1px solid rgba(255,255,255,0.06)" } as React.CSSProperties,
    logo: { fontSize: 20, fontWeight: 800, letterSpacing: "-0.03em", background: "linear-gradient(135deg, #f97316, #fb923c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" } as React.CSSProperties,
    pill: { fontSize: 12, fontFamily: "'DM Mono', monospace", color: "#64748b", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "4px 12px" } as React.CSSProperties,
    card: { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "28px", maxWidth: 580, margin: "0 auto" } as React.CSSProperties,
    label: { display: "block", fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#475569", marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase" } as React.CSSProperties,
    input: { width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 15px", fontSize: 15, color: "#f1f5f9", outline: "none", fontFamily: "'DM Sans', sans-serif", boxSizing: "border-box" } as React.CSSProperties,
    textarea: { width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 15px", fontSize: 14, color: "#f1f5f9", outline: "none", fontFamily: "'DM Sans', sans-serif", boxSizing: "border-box", resize: "vertical", minHeight: 75 } as React.CSSProperties,
    btn: { width: "100%", background: "linear-gradient(135deg, #f97316, #ea580c)", color: "#fff", border: "none", borderRadius: 11, padding: "14px 24px", fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", letterSpacing: "-0.01em" } as React.CSSProperties,
    ghostBtn: { background: "transparent", border: "1px solid rgba(255,255,255,0.1)", color: "#64748b", borderRadius: 9, padding: "7px 16px", fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" } as React.CSSProperties,
    orangeBtn: { background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.25)", color: "#f97316", borderRadius: 9, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" } as React.CSSProperties,
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: "7px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer",
    border: "none", background: active ? "rgba(249,115,22,0.15)" : "transparent",
    color: active ? "#f97316" : "#475569", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
    whiteSpace: "nowrap",
  });

  return (
    <div style={s.wrap}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        input:focus, textarea:focus { border-color: rgba(249,115,22,0.4) !important; }
        input::placeholder, textarea::placeholder { color: #334155; }
        button { transition: opacity 0.15s; }
        button:hover { opacity: 0.8; }
      `}</style>

      <nav style={s.nav}>
        <span style={s.logo}>AdForge</span>
        {remaining !== null && (
          <span style={s.pill}>{remaining} gen{remaining !== 1 ? "s" : ""} left today</span>
        )}
      </nav>

      {/* ── STEP 1: URL ── */}
      {step === "url" && (
        <div style={{ padding: "52px 20px 0" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <span style={{ display: "inline-block", fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#f97316", background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: 20, padding: "4px 14px", marginBottom: 16, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Google Ads Copy Generator
            </span>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 46px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, margin: "0 auto 12px", maxWidth: 520 }}>
              Expert ad copy,<br /><span style={{ color: "#f97316" }}>built from your website.</span>
            </h1>
            <p style={{ fontSize: 15, color: "#475569", maxWidth: 380, margin: "0 auto", lineHeight: 1.65 }}>
              We read your website, understand your business, then write Google Search Ad copy that converts.
            </p>
          </div>
          <div style={s.card}>
            {error && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "11px 14px", marginBottom: 18, color: "#f87171", fontSize: 13.5 }}>
                ⚠️ {error}
              </div>
            )}
            <label style={s.label}>Your Website URL</label>
            <input
              style={s.input}
              placeholder="https://yourwebsite.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && url && setStep("questions")}
            />
            <div style={{ marginTop: 18 }}>
              <button style={{ ...s.btn, opacity: !url ? 0.35 : 1 }} onClick={() => url && setStep("questions")} disabled={!url}>
                Continue →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: QUESTIONS ── */}
      {step === "questions" && (
        <div style={{ padding: "44px 20px 0" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <p style={{ fontSize: 12, fontFamily: "'DM Mono', monospace", color: "#475569", marginBottom: 6 }}>Step 2 of 2</p>
            <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 6px" }}>Tell us about your campaign</h2>
            <p style={{ color: "#475569", fontSize: 14, margin: 0 }}>3 quick questions that dramatically improve copy quality.</p>
          </div>
          <div style={s.card}>
            <label style={s.label}>1. What is your main campaign goal?</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 22 }}>
              {goalOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setGoal(opt.value)}
                  style={{
                    background: goal === opt.value ? "rgba(249,115,22,0.12)" : "rgba(255,255,255,0.02)",
                    border: `1px solid ${goal === opt.value ? "rgba(249,115,22,0.35)" : "rgba(255,255,255,0.07)"}`,
                    borderRadius: 10, padding: "11px 13px", cursor: "pointer", textAlign: "left",
                    color: goal === opt.value ? "#f97316" : "#64748b",
                    fontSize: 13.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
                  }}
                >
                  {opt.emoji} {opt.label}
                </button>
              ))}
            </div>
            <label style={s.label}>2. Who is your target customer?</label>
            <textarea
              style={{ ...s.textarea, marginBottom: 18 }}
              placeholder="e.g. Small business owners in the US who run their own Google Ads"
              value={targetCustomer}
              onChange={(e) => setTargetCustomer(e.target.value)}
            />
            <label style={s.label}>3. Any special offers, guarantees, or USPs?</label>
            <textarea
              style={{ ...s.textarea, marginBottom: 22 }}
              placeholder="e.g. Free tools, no agency fees, built by a certified PPC expert"
              value={usps}
              onChange={(e) => setUsps(e.target.value)}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.ghostBtn, flexShrink: 0 }} onClick={() => setStep("url")}>← Back</button>
              <button style={s.btn} onClick={generate}>Generate My Ad Copy →</button>
            </div>
          </div>
        </div>
      )}

      {/* ── LOADING ── */}
      {step === "loading" && <LoadingScreen msg={loadingMsg} stage={loadingStage} />}

      {/* ── RESULTS ── */}
      {step === "results" && adCopy && (
        <div style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 3px" }}>Your Ad Assets</h2>
              <p style={{ color: "#475569", fontSize: 12, margin: 0, fontFamily: "'DM Mono', monospace" }}>
                Click to copy · ✏️ to edit · ✨ for AI alternatives
              </p>
            </div>
            <button style={s.ghostBtn} onClick={() => { setStep("url"); setAdCopy(null); setBrief({}); setAltState(null); }}>
              ← Start Over
            </button>
          </div>

          {/* Brief panel */}
          {Object.keys(brief).length > 0 && <BriefPanel brief={brief} />}

          {/* Tabs */}
          <div style={{ display: "flex", gap: 3, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 11, padding: 3, marginBottom: 22, width: "fit-content", flexWrap: "wrap" }}>
            {(["headlines", "descriptions", "keywords", "export"] as ActiveTab[]).map((tab) => (
              <button key={tab} style={tabStyle(activeTab === tab)} onClick={() => setActiveTab(tab)}>
                {tab === "headlines" ? `Headlines (${kwHeadlines.length + uspHeadlines.length + ctaHeadlines.length})` :
                  tab === "descriptions" ? `Descriptions (${adCopy.descriptions.length})` :
                  tab === "keywords" ? `Keywords (${adCopy.keywords.commercial.length + adCopy.keywords.brand.length + adCopy.keywords.longtail.length})` :
                  "Export"}
              </button>
            ))}
          </div>

          {/* ── HEADLINES TAB ── */}
          {activeTab === "headlines" && (
            <div>
              {/* Pinning */}
              {adCopy.pinning.position1 && (
                <div style={{ background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.15)", borderRadius: 12, padding: "14px 16px", marginBottom: 20 }}>
                  <p style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#f97316", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6 }}>
                    📌 Pinning Recommendations
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 8 }}>
                    {[["Position 1", adCopy.pinning.position1], ["Position 2", adCopy.pinning.position2]].map(([pos, val]) => val && (
                      <div key={pos} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "8px 12px" }}>
                        <p style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: "#475569", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{pos}</p>
                        <p style={{ fontSize: 13, color: "#e2e8f0", margin: 0, fontWeight: 600 }}>"{val}"</p>
                      </div>
                    ))}
                  </div>
                  {adCopy.pinning.rationale && (
                    <p style={{ fontSize: 12, color: "#475569", margin: 0, fontStyle: "italic", lineHeight: 1.5 }}>{adCopy.pinning.rationale}</p>
                  )}
                </div>
              )}

              {/* Headline groups */}
              {headlineGroups.map(({ key, label, badge, color, headlines }) => (
                <div key={key} style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <span style={{ width: 3, height: 16, background: color, borderRadius: 2, display: "inline-block" }} />
                    <h3 style={{ fontSize: 13, fontWeight: 700, fontFamily: "'DM Mono', monospace", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                      {label}
                    </h3>
                  </div>
                  {headlines.map((h, i) => (
                    <HeadlineCard
                      key={`${key}-${i}`}
                      text={h} groupKey={key} index={i}
                      badge={badge} badgeColor={color}
                      onUpdate={handleUpdate}
                      onRegenerate={handleRegenerate}
                      altState={altState}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* ── DESCRIPTIONS TAB ── */}
          {activeTab === "descriptions" && (
            <div>
              {adCopy.descriptions.map((d, i) => {
                const [editing, setEditing] = useState(false);
                const [draft, setDraft] = useState(d.text);
                const [copied, setCopied] = useState(false);
                return (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", background: `${d.color}20`, color: d.color, border: `1px solid ${d.color}40`, borderRadius: 5, padding: "2px 7px" }}>
                          {d.label}
                        </span>
                        <div style={{ flex: 1 }} />
                        <span style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: d.text.length > 90 ? "#ef4444" : "#475569" }}>
                          {d.text.length}/90
                        </span>
                      </div>
                      {editing ? (
                        <textarea
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onBlur={() => { setEditing(false); }}
                          maxLength={90}
                          style={{ width: "100%", background: "rgba(249,115,22,0.06)", border: "1px solid rgba(249,115,22,0.3)", borderRadius: 8, padding: "8px 10px", fontSize: 14, color: "#f1f5f9", fontFamily: "'DM Sans', sans-serif", outline: "none", resize: "none", minHeight: 60 }}
                        />
                      ) : (
                        <p style={{ fontSize: 14, color: "#cbd5e1", margin: "0 0 8px", lineHeight: 1.55 }}>{d.text}</p>
                      )}
                      <CharBar length={d.text.length} limit={90} />
                      <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                        <button
                          onClick={() => { navigator.clipboard.writeText(d.text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                          style={{ display: "flex", alignItems: "center", gap: 5, background: copied ? "rgba(34,197,94,0.1)" : "rgba(255,255,255,0.05)", border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.1)"}`, borderRadius: 7, padding: "4px 10px", cursor: "pointer", fontSize: 12, color: copied ? "#22c55e" : "#64748b", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}
                        >
                          {copied ? "✓ Copied" : "Copy"}
                        </button>
                        <button
                          onClick={() => setEditing(true)}
                          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 7, padding: "4px 10px", cursor: "pointer", fontSize: 12, color: "#64748b", fontFamily: "'DM Sans', sans-serif" }}
                        >
                          ✏️ Edit
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── KEYWORDS TAB ── */}
          {activeTab === "keywords" && (
            <div>
              {Object.keys(adCopy.keywordFlags).length > 0 && (
                <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, padding: "14px 16px", marginBottom: 20 }}>
                  <p style={{ fontSize: 13, color: "#f59e0b", margin: "0 0 5px", fontWeight: 600 }}>⚠️ Landing Page Recommendations</p>
                  <p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6 }}>
                    Some keywords below may not be well-supported by your website. Updating your landing page content for flagged keywords can improve your Quality Score and lower your cost-per-click.
                  </p>
                </div>
              )}
              {[
                { key: "commercial", label: "🔥 Commercial Intent", color: "#ef4444", data: adCopy.keywords.commercial },
                { key: "brand", label: "🏷️ Brand / Product", color: "#3b82f6", data: adCopy.keywords.brand },
                { key: "longtail", label: "🔍 Long-Tail", color: "#22c55e", data: adCopy.keywords.longtail },
              ].map(({ key, label, color, data }) => (
                <div key={key} style={{ marginBottom: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <span style={{ width: 3, height: 14, background: color, borderRadius: 2, display: "inline-block" }} />
                    <h3 style={{ fontSize: 12, fontWeight: 700, fontFamily: "'DM Mono', monospace", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                      {label}
                    </h3>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {data.map((kw, i) => {
                      const hasFlag = !!adCopy.keywordFlags[kw];
                      const isExpanded = expandedFlag === `${key}-${i}`;
                      return (
                        <div key={i}>
                          <div
                            onClick={() => {
                              if (hasFlag) setExpandedFlag(isExpanded ? null : `${key}-${i}`);
                              else navigator.clipboard.writeText(kw);
                            }}
                            style={{
                              display: "inline-flex", alignItems: "center", gap: 6,
                              background: hasFlag ? "rgba(245,158,11,0.08)" : "rgba(255,255,255,0.04)",
                              border: `1px solid ${hasFlag ? "rgba(245,158,11,0.25)" : "rgba(255,255,255,0.1)"}`,
                              borderRadius: 8, padding: "7px 12px", cursor: "pointer",
                              fontSize: 13.5, color: hasFlag ? "#f59e0b" : "#cbd5e1",
                              fontFamily: "'DM Sans', sans-serif",
                              transition: "all 0.15s",
                            }}
                          >
                            {hasFlag && <span style={{ fontSize: 12 }}>⚠️</span>}
                            {kw}
                            {hasFlag && <span style={{ fontSize: 11, color: "#64748b" }}>{isExpanded ? "▴" : "▾"}</span>}
                          </div>
                          {isExpanded && hasFlag && (
                            <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 8, padding: "10px 12px", marginTop: 4, fontSize: 13, color: "#94a3b8", lineHeight: 1.5, maxWidth: 320 }}>
                              {adCopy.keywordFlags[kw]}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── EXPORT TAB ── */}
          {activeTab === "export" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
                <p style={{ fontSize: 12, fontFamily: "'DM Mono', monospace', color: '#475569", margin: 0, color: "#475569" }}>
                  Formatted and ready to paste into Google Ads
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    style={{ ...s.orangeBtn, background: exportCopied ? "rgba(34,197,94,0.1)" : undefined, borderColor: exportCopied ? "rgba(34,197,94,0.3)" : undefined, color: exportCopied ? "#22c55e" : undefined }}
                    onClick={handleExportCopy}
                  >
                    {exportCopied ? "✓ Copied!" : "Copy to Clipboard"}
                  </button>
                  <button
                    style={s.ghostBtn}
                    onClick={() => {
                      const blob = new Blob([buildExportText(kwHeadlines, uspHeadlines, ctaHeadlines, adCopy)], { type: "text/plain" });
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(blob);
                      a.download = "adforge-copy.txt";
                      a.click();
                    }}
                  >
                    ↓ Download .txt
                  </button>
                </div>
              </div>
              <pre style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "20px", fontSize: 13, color: "#64748b", fontFamily: "'DM Mono', monospace", lineHeight: 1.9, whiteSpace: "pre-wrap", wordBreak: "break-word", overflowX: "auto" }}>
                {buildExportText(kwHeadlines, uspHeadlines, ctaHeadlines, adCopy)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
