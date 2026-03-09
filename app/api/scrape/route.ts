// app/api/scrape/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url || !url.startsWith("http")) {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: `Could not fetch website (status ${response.status})` }, { status: 400 });
    }
    const html = await response.text();
    const siteContent = extractContent(html, url);
    return NextResponse.json({ content: siteContent });
  } catch (error: any) {
    if (error.name === "TimeoutError") {
      return NextResponse.json({ error: "Website took too long to respond" }, { status: 408 });
    }
    return NextResponse.json({ error: "Failed to fetch website content" }, { status: 500 });
  }
}

function extractContent(html: string, url: string): string {
  const parts: string[] = [];
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch) parts.push(`Page Title: ${titleMatch[1].trim()}`);
  const metaDescMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  if (metaDescMatch) parts.push(`Meta Description: ${metaDescMatch[1].trim()}`);
  const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  if (ogTitleMatch) parts.push(`OG Title: ${ogTitleMatch[1].trim()}`);
  const ogDescMatch = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  if (ogDescMatch) parts.push(`OG Description: ${ogDescMatch[1].trim()}`);
  const headings: string[] = [];
  const h1Matches = html.matchAll(/<h1[^>]*>([^<]+)<\/h1>/gi);
  for (const match of h1Matches) {
    const text = match[1].replace(/<[^>]+>/g, "").trim();
    if (text) headings.push(`H1: ${text}`);
  }
  const h2Matches = html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/gi);
  for (const [, text] of Array.from(h2Matches).slice(0, 5)) {
    const clean = text.replace(/<[^>]+>/g, "").trim();
    if (clean) headings.push(`H2: ${clean}`);
  }
  if (headings.length) parts.push(headings.join("\n"));
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    const bodyText = bodyMatch[1]
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<nav[\s\S]*?<\/nav>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "")
      .replace(/<header[\s\S]*?<\/header>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 2000);
    if (bodyText) parts.push(`Page Content: ${bodyText}`);
  }
  parts.unshift(`Website URL: ${url}`);
  return parts.join("\n\n");
}
