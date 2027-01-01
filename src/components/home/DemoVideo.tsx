"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The silent demo video. Its still picture loads when it is about a screen away, so it does not
 * compete with the top of the page. It only starts loading and playing once it scrolls into view, and
 * pauses when it leaves, so it costs nothing for visitors who never reach it. Visitors who
 * prefer reduced motion get the still picture with normal play controls instead.
 */
export function DemoVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        watcher.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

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
      poster={near ? poster : undefined}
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
