import { docToPlainText, extractHeadings, firstParagraphText, countWords, type RichDoc } from "@/lib/content/schema";

/**
 * Editorial SEO checks shown in the editor.
 *
 * These are guidance about completeness and clarity — not a ranking score.
 * Nothing here predicts search position, and repeating a keyword more often
 * is never rewarded.
 */
export type CheckLevel = "good" | "warn" | "info";

export interface SeoCheck {
  id: string;
  label: string;
  level: CheckLevel;
  detail: string;
}

export interface SeoAnalysisInput {
  title: string;
  slug: string;
  excerpt: string;
  content: RichDoc;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  featuredImage: string;
  featuredImageAlt: string;
  noindex: boolean;
}

export const LIMITS = {
  titleMin: 30,
  titleMax: 60,
  descriptionMin: 70,
  descriptionMax: 155,
} as const;

function includesKeyword(haystack: string, keyword: string): boolean {
  if (!keyword) return false;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  const h = norm(haystack);
  const k = norm(keyword);
  if (!k) return false;
  if (h.includes(k)) return true;
  // Also accept all keyword terms present in any order (e.g. "try-on virtual").
  const terms = k.split(" ").filter((t) => t.length > 2);
  return terms.length > 1 && terms.every((t) => h.includes(t));
}

export function analyzeSeo(input: SeoAnalysisInput): SeoCheck[] {
  const checks: SeoCheck[] = [];
  const effectiveTitle = input.metaTitle || input.title;
  const effectiveDescription = input.metaDescription || input.excerpt;
  const keyword = input.focusKeyword.trim();
  const bodyText = docToPlainText(input.content);
  const words = countWords(bodyText);
  const headings = extractHeadings(input.content);
  const intro = firstParagraphText(input.content);

  // Title length
  const titleLen = effectiveTitle.length;
  checks.push({
    id: "title-length",
    label: "SEO title length",
    level: titleLen === 0 ? "warn" : titleLen > LIMITS.titleMax ? "warn" : titleLen < LIMITS.titleMin ? "info" : "good",
    detail:
      titleLen === 0
        ? "Add a title."
        : `${titleLen} characters. Around ${LIMITS.titleMin}–${LIMITS.titleMax} usually displays fully in results.`,
  });

  // Description length
  const descLen = effectiveDescription.length;
  checks.push({
    id: "description-length",
    label: "Meta description length",
    level: descLen === 0 ? "warn" : descLen > LIMITS.descriptionMax ? "warn" : descLen < LIMITS.descriptionMin ? "info" : "good",
    detail:
      descLen === 0
        ? "Add a meta description (or an excerpt, which is used as the fallback)."
        : `${descLen} characters. Around ${LIMITS.descriptionMin}–${LIMITS.descriptionMax} tends to display fully.`,
  });

  // Focus keyword presence
  if (!keyword) {
    checks.push({
      id: "keyword",
      label: "Focus keyword",
      level: "info",
      detail: "Optional. Set the main phrase this article answers so the checks below can run.",
    });
  } else {
    checks.push({
      id: "keyword-title",
      label: "Keyword in title",
      level: includesKeyword(effectiveTitle, keyword) ? "good" : "info",
      detail: includesKeyword(effectiveTitle, keyword)
        ? "The title reflects the topic."
        : "Consider mentioning the topic naturally in the title, if it reads well.",
    });
    checks.push({
      id: "keyword-slug",
      label: "Keyword in URL",
      level: includesKeyword(input.slug.replace(/-/g, " "), keyword) ? "good" : "info",
      detail: includesKeyword(input.slug.replace(/-/g, " "), keyword)
        ? "The slug describes the topic."
        : "A short, descriptive slug helps readers and crawlers understand the page.",
    });
    checks.push({
      id: "keyword-intro",
      label: "Keyword in introduction",
      level: includesKeyword(intro, keyword) ? "good" : "info",
      detail: includesKeyword(intro, keyword)
        ? "The opening paragraph establishes the topic."
        : "Establish the topic early so readers know they are in the right place.",
    });
    const headingHit = headings.some((h) => includesKeyword(h.text, keyword));
    checks.push({
      id: "keyword-headings",
      label: "Keyword in a heading",
      level: headingHit ? "good" : "info",
      detail: headingHit ? "At least one heading covers the topic." : "One relevant heading is enough — don't force it into every heading.",
    });
    // Anti-stuffing nudge
    const occurrences = bodyText.toLowerCase().split(keyword.toLowerCase()).length - 1;
    const density = words > 0 ? (occurrences * countWords(keyword)) / words : 0;
    if (density > 0.03 && occurrences > 6) {
      checks.push({
        id: "keyword-density",
        label: "Keyword repetition",
        level: "warn",
        detail: `The phrase appears ${occurrences} times. That reads as repetitive — use synonyms and natural language instead.`,
      });
    }
  }

  // Structure
  checks.push({
    id: "headings",
    label: "Heading structure",
    level: headings.length === 0 ? (words > 250 ? "warn" : "info") : "good",
    detail: headings.length === 0 ? "Break long articles into sections with H2/H3 headings." : `${headings.length} heading(s) found.`,
  });

  checks.push({
    id: "length",
    label: "Article length",
    level: words < 150 ? "info" : "good",
    detail: `${words} words. Length should match the question — there is no target number.`,
  });

  // Images
  if (input.featuredImage && !input.featuredImageAlt.trim()) {
    checks.push({ id: "featured-alt", label: "Featured image alt text", level: "warn", detail: "Describe the featured image for screen readers and image search." });
  } else if (input.featuredImage) {
    checks.push({ id: "featured-alt", label: "Featured image alt text", level: "good", detail: "Alt text provided." });
  } else {
    checks.push({ id: "featured", label: "Featured image", level: "info", detail: "Optional. A featured image is used for cards and social previews." });
  }

  if (input.noindex) {
    checks.push({ id: "noindex", label: "Indexing", level: "warn", detail: "This post is set to noindex and will be left out of the sitemap." });
  }

  return checks;
}
