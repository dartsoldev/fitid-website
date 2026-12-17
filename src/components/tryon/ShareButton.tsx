"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, Link2, Mail, Send, Share2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { track } from "@/lib/tracking/client";
import { cn } from "@/lib/utils";

const SHARE_TEXT = "How does this look on me? I tried it on with Tryonclick. Try clothes on yourself, free:";

/** Can this browser hand an image file to the system share sheet (WhatsApp, Messages, ...)? */
function canShareFiles(): boolean {
  try {
    const probe = new File([new Blob(["x"], { type: "image/jpeg" })], "probe.jpg", { type: "image/jpeg" });
    return typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

function canCopyImages(): boolean {
  return typeof ClipboardItem !== "undefined" && typeof navigator.clipboard?.write === "function";
}

/** The clipboard only takes PNG, so redraw the JPEG result as one. */
async function toPng(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((png) => (png ? resolve(png) : reject(new Error("no png"))), "image/png"));
}

/** Links that open each app's own "share" page with our text and link filled in. */
function shareLinks(link: string, image: string) {
  const text = `${SHARE_TEXT} ${link}`;
  const e = encodeURIComponent;
  return [
    { id: "whatsapp", label: "WhatsApp", color: "bg-[#25D366]", href: `https://wa.me/?text=${e(text)}` },
    { id: "facebook", label: "Facebook", color: "bg-[#1877F2]", href: `https://www.facebook.com/sharer/sharer.php?u=${e(link)}` },
    { id: "x", label: "X", color: "bg-black", href: `https://x.com/intent/post?text=${e(SHARE_TEXT)}&url=${e(link)}` },
    { id: "pinterest", label: "Pinterest", color: "bg-[#E60023]", href: `https://pinterest.com/pin/create/button/?url=${e(link)}&media=${e(image)}&description=${e(SHARE_TEXT)}` },
    { id: "telegram", label: "Telegram", color: "bg-[#229ED9]", href: `https://t.me/share/url?url=${e(link)}&text=${e(SHARE_TEXT)}` },
  ] as const;
}

/**
 * Share a try-on picture. "Send picture" hands the picture itself to the phone's share sheet
 * (WhatsApp, Instagram, Messages...). With a `jobId`, there are also links for WhatsApp,
 * Facebook, X, Pinterest, Telegram and email, which open a page with the picture and a
 * "Try it free" button. Nothing is posted anywhere until the shopper presses send in that app.
 */
export function ShareButton({ imageUrl, jobId, className }: { imageUrl: string; jobId?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [can, setCan] = useState({ files: false, copy: false });
  const [note, setNote] = useState<"" | "link" | "image" | "failed">("");
  const box = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    const timer = setTimeout(() => setCan({ files: canShareFiles(), copy: canCopyImages() }), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 2500);
    return () => clearTimeout(timer);
  }, [note]);

  // Close on a click outside or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const link = jobId ? `${siteConfig.url}/share/${jobId}` : null;
  if (!link && !can.files && !can.copy) return null;

  async function sendPicture() {
    try {
      const blob = await (await fetch(imageUrl)).blob();
      const file = new File([blob], "tryonclick-try-on.jpg", { type: "image/jpeg" });
      await navigator.share({ files: [file], text: link ? `${SHARE_TEXT} ${link}` : `${SHARE_TEXT} ${siteConfig.url}` });
      track("try_on_shared", { method: "picture" });
      setOpen(false);
    } catch (error) {
      // Closing the share sheet is not an error worth showing.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNote("failed");
    }
  }

  async function copyPicture() {
    try {
      const blob = await (await fetch(imageUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": toPng(blob) })]);
      track("try_on_shared", { method: "copy_image" });
      setNote("image");
    } catch {
      setNote("failed");
    }
  }

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${link}`);
      track("try_on_shared", { method: "copy_link" });
      setNote("link");
    } catch {
      setNote("failed");
    }
  }

  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] text-ink hover:bg-surface";
  const label = note === "link" ? "Link copied" : note === "image" ? "Picture copied" : note === "failed" ? "Could not share. Use Download" : "Share";

  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((v) => !v)} className={className}>
        {note === "link" || note === "image" ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
        <span aria-live="polite">{label}</span>
      </button>
      {open ? (
        <div id={menuId} className="absolute top-full left-0 z-20 mt-2 w-64 rounded-xl border border-line bg-white p-1.5 shadow-float">
          {can.files ? (
            <button type="button" onClick={sendPicture} className={cn(item, "font-semibold")}>
              <span className="flex size-8 items-center justify-center rounded-full bg-primary-500 text-white" aria-hidden="true">
                <Send className="size-4" />
              </span>
              Send picture
            </button>
          ) : null}
          {link
            ? shareLinks(link, `${siteConfig.url}/api/tryon/${jobId}/image`).map((app) => (
                <a
                  key={app.id}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track("try_on_shared", { method: app.id });
                    setOpen(false);
                  }}
                  className={item}
                >
                  <span className={cn("flex size-8 items-center justify-center rounded-full text-xs font-bold text-white", app.color)} aria-hidden="true">
                    {app.label[0]}
                  </span>
                  {app.label}
                </a>
              ))
            : null}
          {link ? (
            <a
              href={`mailto:?subject=${encodeURIComponent("How does this look on me?")}&body=${encodeURIComponent(`${SHARE_TEXT} ${link}`)}`}
              onClick={() => {
                track("try_on_shared", { method: "email" });
                setOpen(false);
              }}
              className={item}
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-surface text-ink" aria-hidden="true">
                <Mail className="size-4" />
              </span>
              Email
            </a>
          ) : null}
          {link ? (
            <button type="button" onClick={copyLink} className={item}>
              <span className="flex size-8 items-center justify-center rounded-full bg-surface text-ink" aria-hidden="true">
                <Link2 className="size-4" />
              </span>
              Copy link
            </button>
          ) : null}
          {can.copy ? (
            <button type="button" onClick={copyPicture} className={item}>
              <span className="flex size-8 items-center justify-center rounded-full bg-surface text-ink" aria-hidden="true">
                <Copy className="size-4" />
              </span>
              Copy picture
            </button>
          ) : null}
          {link ? <p className="px-3 pt-1 pb-1.5 text-xs text-muted">Anyone with the link can see this picture for 7 days.</p> : null}
        </div>
      ) : null}
    </div>
  );
}
