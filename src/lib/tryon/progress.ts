/**
 * What to show while a try-on picture is being made.
 *
 * The model server does not report progress, so the bar is an estimate from the time
 * waited: quick at first, slower later, and never full before the picture has arrived.
 * The words say only what we really know (sending, usual time, server starting up).
 */
export const PROGRESS_MAX = 95;

/** Estimated percentage after `seconds` of waiting: about 80% at the usual 12 seconds. */
export function estimateProgress(seconds: number): number {
  if (!(seconds > 0)) return 0;
  return Math.min(PROGRESS_MAX, Math.round(PROGRESS_MAX * (1 - Math.exp(-seconds / 7))));
}

/** `seconds` is the time spent in the current part: sending the photos, or making the picture. */
export function waitingText(sending: boolean, seconds: number): { title: string; detail: string } {
  if (sending) {
    return seconds < 8
      ? { title: "Sending your photo…", detail: "This takes a moment." }
      : { title: "Still sending your photo…", detail: "This is slower than usual, often because of a weak internet connection. Please keep this page open." };
  }
  if (seconds < 25) return { title: "Making your picture…", detail: "Usually about 15 seconds." };
  if (seconds < 40) return { title: "Still working on it…", detail: "A little longer than usual." };
  return { title: "Almost there…", detail: "The AI server was resting and is starting up. This can take about a minute." };
}
