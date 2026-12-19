import type { Step } from "@/components/marketing/StepList";

/** The four-step Tryonclick flow, shared by Home and /how-it-works. Every step works today. */
export const tryonclickSteps: Step[] = [
  {
    title: "Choose clothing",
    description: "Press 'See it on me' on a store's product page, or pick any garment photo here on tryonclick.com.",
  },
  {
    title: "Add one photo",
    description: "Use a clear photo of yourself facing the camera. Your first 2 try-ons need no account.",
  },
  {
    title: "See it on you",
    description: "AI makes a picture of you wearing it, in under a minute.",
  },
  {
    title: "Get a size",
    description: "Answer four short questions. If the store added its size chart, you get one of its real sizes.",
  },
];
