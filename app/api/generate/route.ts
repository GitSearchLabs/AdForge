import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, recordGeneration } from "@/lib/ratelimit";
import { getUser } from "@/lib/db/queries";

// ── Stage 1: Business Intelligence Brief ──────────────────────────────────

async function generateBusinessBrief(
  websiteContent: string,
  userAnswers: { goal: string; targetCustomer: string; usps: string }
): Promise<string> {
  const prompt = `You are a senior Google Ads strategist. Analyse the following website content and user-provided information to create a structured business intelligence brief.

WEBSITE CONTENT:
${websiteContent || "Not available — use user answers only."}

USER PROVIDED:
- Campaign Goal: ${userAnswers.goal || "Not specified"}
- Target Customer: ${userAnswers.targetCustomer || "Not specified"}
- Key USPs / Offers: ${userAnswers.usps || "Not specified"}

Produce ONLY this exact structured brief with no extra text:

BUSINESS_SUMMARY: [One clear sentence describing exactly what this business does and who it serves]
IDEAL_CUSTOMER: [Specific description of the target customer — demographics, intent, pain points]
TOP_USPS: [3 genuine USPs from the website, comma separated. If not clear from website, infer from context]
PAIN_POINTS: [3 specific pain points this business solves, comma separated]
PRIMARY_OFFER: [The main thing a visitor should do or get — free trial, book a call, buy a product etc]
BRAND_TONE: [One of: Professional, Casual, Expert, Friendly, Authoritative, Conversational]
MISSING_FROM_SITE: [Any important information missing from the website that could hurt ad performance and Quality Score — be specific]
KEYWORD_THEMES: [5 core keyword themes this business should target, comma separated]`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
      }),
    }
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates[0].content.parts[0].text;
}

function parseBrief(raw: string): Record<string, string> {
  const brief: Record<string, string> = {};
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const match = line.match(/^([A-Z_]+):\s*(.+)$/);
    if (match) brief[match[1]] = match[2].trim();
  }
  return brief;
}

// ── Stage 2: Copy Generation ───────────────────────────────────────────────

async function generateCopy(
  brief: Record<string, string>,
  userAnswers: { goal: string; targetCustomer: string; usps: string },
  url: string
): Promise<string> {
  const goalLabel: Record<string, string> = {
    leads: "Generate leads and enquiries",
    sales: "Drive product sales",
    calls: "Drive phone calls",
    foottraffic: "Drive local foot traffic",
  };

  const prompt = `You are an elite Google Ads copywriter who has managed over $50M in Google Search Ad spend. Write high-converting Responsive Search Ad copy based on this business intelligence brief.

BUSINESS BRIEF:
- What they do: ${brief.BUSINESS_SUMMARY || "Not available"}
- Ideal customer: ${brief.IDEAL_CUSTOMER || "Not available"}
- Top USPs: ${brief.TOP_USPS || "Not available"}
- Pain points solved: ${brief.PAIN_POINTS || "Not available"}
- Primary offer: ${brief.PRIMARY_OFFER || "Not available"}
- Brand tone: ${brief.BRAND_TONE || "Professional"}
- Keyword themes: ${brief.KEYWORD_THEMES || "Not available"}

CAMPAIGN DETAILS:
- Goal: ${userAnswers.goal ? goalLabel[userAnswers.goal] || userAnswers.goal : "Not specified"}
- Target customer: ${userAnswers.targetCustomer || brief.IDEAL_CUSTOMER || "Not specified"}
- USPs to highlight: ${userAnswers.usps || brief.TOP_USPS || "Not specified"}
- Website: ${url}

===== ABSOLUTE CHARACTER RULES =====
- Headlines: MAXIMUM 30 characters INCLUDING spaces and punctuation. Count EVERY character.
- Descriptions: MAXIMUM 90 characters INCLUDING spaces and punctuation. Count EVERY character.
- NEVER truncate a word. Every headline must end on a complete word.
- NEVER write a headline under 10 characters.
- If a phrase exceeds the limit, rewrite it — do not truncate.
- Verify character count before writing each line.

===== HEADLINE GROUPS =====

KEYWORD STRENGTH HEADLINES (5):
Mirror what the ideal customer searches for. Use specific product/service terms from the brief. Each must be unique — no repetition of the same concept across the 5.

UNIQUE SELLING POINT HEADLINES (5):
Lead with real USPs from the brief. Use numbers where possible ("Free Tools", "No Agency Fees", "Save 30%"). Each must highlight a DIFFERENT USP.

CALL TO ACTION HEADLINES (5):
Start with a strong action verb matched to the campaign goal. Be specific — not "Learn More" but "Try Free Tools Now" or "Get Your Free Audit". Each must use a DIFFERENT verb.

===== DESCRIPTIONS =====
Write exactly 4 descriptions:
1. BENEFIT_LED: Lead with the primary benefit + specific detail + CTA at end
2. PAIN_POINT: Address a specific customer pain point → position as solution + CTA
3. FEATURE_STACK: 2-3 specific features separated by · + CTA
4. URGENCY: Social proof or urgency with numbers if possible + CTA

===== KEYWORD SUGGESTIONS =====
Suggest 15 keywords in 3 groups of 5.
For any keyword the website may NOT clearly support, add: — FLAG: [specific reason]

COMMERCIAL INTENT KEYWORDS (5): High buyer-intent phrases
BRAND / PRODUCT KEYWORDS (5): Specific product/service/brand terms
LONG-TAIL KEYWORDS (5): Longer specific phrases, lower competition

===== PINNING SUGGESTIONS =====
Position 1: [keyword-intent headline — must appear in Keyword Strength group]
Position 2: [USP or offer headline — must appear in USP group]
Rationale: [One sentence explaining why]

===== OUTPUT FORMAT =====
Use EXACTLY these section headers. No text before or after.

KEYWORD STRENGTH HEADLINES
1. [headline]
2. [headline]
3. [headline]
4. [headline]
5. [headline]

UNIQUE SELLING POINT HEADLINES
1. [headline]
2. [headline]
3. [headline]
4. [headline]
5. [headline]

CALL TO ACTION HEADLINES
1. [headline]
2. [headline]
3. [headline]
4. [headline]
5. [headline]

DESCRIPTIONS
1. [description]
2. [description]
3. [description]
4. [description]

COMMERCIAL INTENT KEYWORDS
1. [keyword]
2. [keyword]
3. [keyword]
4. [keyword]
5. [keyword]

BRAND / PRODUCT KEYWORDS
1. [keyword]
2. [keyword]
3. [keyword]
4. [keyword]
5. [keyword]

LONG-TAIL KEYWORDS
1. [keyword]
2. [keyword]
3. [keyword]
4. [keyword]
5. [keyword]

PINNING SUGGESTIONS
Position 1: [headline]
Position 2: [headline]
Rationale: [reason]`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.8, maxOutputTokens: 3000 },
      }),
    }
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates[0].content.parts[0].text;
}

// ── Route Handler ──────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const isDevAuthBypassEnabled =
      process.env.NODE_ENV !== "production" &&
      process.env.DEV_AUTH_BYPASS === "true";
    const user = await getUser();
    const effectiveUserId = user?.id ?? (isDevAuthBypassEnabled ? -1 : null);

    if (effectiveUserId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rateCheck = await checkRateLimit(effectiveUserId);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: rateCheck.reason }, { status: 429 });
    }

    const body = await req.json();

    // Handle single headline regeneration
    if (body.type === "regenerate") {
      const { originalText, groupKey, goal, targetCustomer, usps, url, brief } = body;

      const groupLabel: Record<string, string> = {
        kw: "Keyword Strength — mirror search intent, include core product/service terms",
        usp: "Unique Selling Point — lead with a specific USP, use numbers where possible",
        cta: "Call to Action — start with a strong specific verb matched to campaign goal",
      };

      const prompt = `You are an elite Google Ads copywriter. Generate exactly 3 alternative headlines.

Original headline: "${originalText}"
Headline role: ${groupLabel[groupKey] || "Google Ads headline"}
Business: ${brief?.BUSINESS_SUMMARY || "Not specified"}
USPs: ${brief?.TOP_USPS || usps || "Not specified"}
Campaign goal: ${goal || "Not specified"}
Target customer: ${brief?.IDEAL_CUSTOMER || targetCustomer || "Not specified"}
Website: ${url || "Not specified"}

RULES:
- Each alternative MUST be between 10 and 30 characters INCLUDING spaces
- Must fit the headline role exactly
- Must be meaningfully different from the original AND from each other
- End on a complete word — never truncate
- Be specific to this business — no generic copy

Output ONLY 3 headlines, one per line, numbered 1-3. No other text.`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.9, maxOutputTokens: 256 },
          }),
        }
      );
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const text = data.candidates[0].content.parts[0].text;
      const alts = text
        .split("\n")
        .map((l: string) => l.replace(/^\d+\.\s*/, "").replace(/^[-•]\s*/, "").trim())
        .filter((l: string) => l.length >= 10 && l.length <= 30);

      return NextResponse.json({ alternatives: alts.slice(0, 3) });
    }

    // Handle full generation
    const { websiteContent, goal, targetCustomer, usps, url } = body;

    // Stage 1: Business brief
    const rawBrief = await generateBusinessBrief(websiteContent, { goal, targetCustomer, usps });
    const brief = parseBrief(rawBrief);

    // Stage 2: Copy generation
    const copyText = await generateCopy(brief, { goal, targetCustomer, usps }, url);

    await recordGeneration(effectiveUserId);

    return NextResponse.json({
      copyText,
      brief,
      remaining: rateCheck.remaining,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Generation failed" },
      { status: 500 }
    );
  }
}
