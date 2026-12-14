"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

type Mode = "share" | "copy" | "none";

const SHARE_TEXT = "How does this look on me? Made with Tryonclick.";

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

/**
 * Send the try-on image to a friend. On phones this opens the system share
 * sheet with the picture attached; on computers it copies the picture so it can
 * be pasted into a chat. Nothing is uploaded by this button.
 */
export function ShareButton({ imageUrl, className }: { imageUrl: string; className?: string }) {
  const [mode, setMode] = useState<Mode>("none");
  const [note, setNote] = useState<"" | "copied" | "failed">("");

  useEffect(() => {
    const timer = setTimeout(() => setMode(canShareFiles() ? "share" : canCopyImages() ? "copy" : "none"), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 2500);
    return () => clearTimeout(timer);
  }, [note]);

  if (mode === "none") return null;

  async function send() {
    try {
      const blob = await (await fetch(imageUrl)).blob();
      if (mode === "share") {
        const file = new File([blob], "tryonclick-try-on.jpg", { type: "image/jpeg" });
        await navigator.share({ files: [file], text: SHARE_TEXT });
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": toPng(blob) })]);
      setNote("copied");
    } catch (error) {
      // Closing the share sheet is not an error worth showing.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNote("failed");
    }
  }

  const Icon = note === "copied" ? Check : mode === "share" ? Share2 : Copy;
  return (
    <button type="button" onClick={send} className={className}>
      <Icon className="size-4" aria-hidden="true" />
      <span aria-live="polite">
        {note === "copied" ? "Copied. Paste it in a chat" : note === "failed" ? "Could not share. Use Download" : mode === "share" ? "Share" : "Copy image"}
      </span>
    </button>
  );
}
