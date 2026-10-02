"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, Info } from "lucide-react";
import type { RichDoc } from "@/lib/content/schema";
import { analyzeSeo, LIMITS, type CheckLevel } from "@/lib/seo/analysis";
import type { PostSeo, PostSocial } from "@/lib/admin/types";
import { Checkbox, Field, Input, Textarea } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { MediaPicker } from "./MediaPicker";

interface SeoPanelProps {
  title: string;
  slug: string;
  excerpt: string;
  content: RichDoc;
  featuredImage: string;
  featuredImageAlt: string;
  seo: PostSeo;
  social: PostSocial;
  onSeoChange: (seo: PostSeo) => void;
  onSocialChange: (social: PostSocial) => void;
  siteUrl: string;
}

const levelIcon: Record<CheckLevel, { Icon: typeof Info; cls: string }> = {
  good: { Icon: CheckCircle2, cls: "text-success" },
  warn: { Icon: CircleAlert, cls: "text-amber-600" },
  info: { Icon: Info, cls: "text-primary-500" },
};

function Counter({ value, min, max }: { value: number; min: number; max: number }) {
  const over = value > max;
  const under = value > 0 && value < min;
  return <span className={cn("tabular-nums", over ? "text-error" : under ? "text-amber-600" : "text-muted")}>{value}/{max}</span>;
}

export function SeoPanel(props: SeoPanelProps) {
  const { seo, social, onSeoChange, onSocialChange, siteUrl } = props;
  const [pickerOpen, setPickerOpen] = useState(false);

  const checks = useMemo(
    () =>
      analyzeSeo({
        title: props.title,
        slug: props.slug,
        excerpt: props.excerpt,
        content: props.content,
        metaTitle: seo.metaTitle,
        metaDescription: seo.metaDescription,
        focusKeyword: seo.focusKeyword,
        featuredImage: props.featuredImage,
        featuredImageAlt: props.featuredImageAlt,
        noindex: seo.noindex,
      }),
    [props.title, props.slug, props.excerpt, props.content, props.featuredImage, props.featuredImageAlt, seo],
  );

  const previewTitle = seo.metaTitle || props.title || "Untitled";
  const previewDesc = seo.metaDescription || props.excerpt || "Add a meta description or excerpt.";

  return (
    <div className="grid gap-6">
      {/* Search preview */}
      <div className="rounded-lg border border-line bg-surface p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">Search preview</p>
        <p className="truncate text-xs text-muted">{siteUrl}/blog/{props.slug || "your-slug"}</p>
        <p className="mt-0.5 truncate text-[17px] text-[#1a0dab]">{previewTitle}</p>
        <p className="mt-0.5 line-clamp-2 text-sm text-ink/80">{previewDesc}</p>
      </div>

      <Field label="Focus keyword" htmlFor="seo-keyword" optional hint="The main phrase this article answers. Used only for the checks below.">
        <Input id="seo-keyword" value={seo.focusKeyword} onChange={(e) => onSeoChange({ ...seo, focusKeyword: e.target.value })} maxLength={80} />
      </Field>
      <Field
        label="SEO title"
        htmlFor="seo-title"
        optional
        hint={
          <span className="flex justify-between">
            <span>Falls back to the post title.</span>
            <Counter value={(seo.metaTitle || props.title).length} min={LIMITS.titleMin} max={LIMITS.titleMax} />
          </span>
        }
      >
        <Input id="seo-title" value={seo.metaTitle} onChange={(e) => onSeoChange({ ...seo, metaTitle: e.target.value })} maxLength={120} placeholder={props.title} />
      </Field>
      <Field
        label="Meta description"
        htmlFor="seo-desc"
        optional
        hint={
          <span className="flex justify-between">
            <span>Falls back to the excerpt.</span>
            <Counter value={(seo.metaDescription || props.excerpt).length} min={LIMITS.descriptionMin} max={LIMITS.descriptionMax} />
          </span>
        }
      >
        <Textarea id="seo-desc" rows={3} value={seo.metaDescription} onChange={(e) => onSeoChange({ ...seo, metaDescription: e.target.value })} maxLength={320} />
      </Field>
      <Field label="Canonical URL" htmlFor="seo-canonical" optional hint="Only set this if the article was first published elsewhere.">
        <Input id="seo-canonical" value={seo.canonicalUrl} onChange={(e) => onSeoChange({ ...seo, canonicalUrl: e.target.value })} placeholder="https://" />
      </Field>
      <Checkbox
        label="Exclude from search engines (noindex)"
        description="Also removes the post from the sitemap."
        checked={seo.noindex}
        onChange={(e) => onSeoChange({ ...seo, noindex: e.target.checked })}
      />

      {/* Checks */}
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Content checks</p>
        <p className="mb-3 text-xs text-muted">Guidance on completeness and clarity. These are not a ranking score and repeating keywords does not help.</p>
        <ul className="divide-y divide-line rounded-lg border border-line">
          {checks.map((check) => {
            const { Icon, cls } = levelIcon[check.level];
            return (
              <li key={check.id} className="flex items-start gap-2.5 px-3 py-2.5">
                <Icon className={cn("mt-0.5 size-4 shrink-0", cls)} aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-ink">{check.label}</p>
                  <p className="text-xs text-muted">{check.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Social */}
      <div className="border-t border-line pt-6">
        <p className="mb-3 text-sm font-semibold text-ink">Social sharing</p>
        <div className="grid gap-4">
          <Field label="OG title" htmlFor="og-title" optional hint="Falls back to the SEO title.">
            <Input id="og-title" value={social.ogTitle} onChange={(e) => onSocialChange({ ...social, ogTitle: e.target.value })} maxLength={120} />
          </Field>
          <Field label="OG description" htmlFor="og-desc" optional>
            <Textarea id="og-desc" rows={2} value={social.ogDescription} onChange={(e) => onSocialChange({ ...social, ogDescription: e.target.value })} maxLength={320} />
          </Field>
          <Field label="OG image" htmlFor="og-image" optional hint="Falls back to the featured image, then a generated card.">
            <div className="flex gap-2">
              <Input id="og-image" value={social.ogImage} onChange={(e) => onSocialChange({ ...social, ogImage: e.target.value })} placeholder="https://" />
              <Button type="button" variant="secondary" size="sm" className="h-10 shrink-0" onClick={() => setPickerOpen(true)}>
                Choose
              </Button>
            </div>
          </Field>
        </div>
      </div>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => {
          onSocialChange({ ...social, ogImage: media.url });
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
