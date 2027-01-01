"use client";

import { useEffect, useRef } from "react";

/**
 * The silent demo video. It only starts loading and playing once it scrolls into view, and
 * pauses when it leaves, so it costs nothing for visitors who never reach it. Visitors who
 * prefer reduced motion get the still picture with normal play controls instead.
 */
export function DemoVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.controls = true;
      return;
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void element.play().catch(() => (element.controls = true));
        else element.pause();
      },
      { threshold: 0.35 },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      width={780}
      height={790}
      className="block h-auto w-full"
    />
  );
}
