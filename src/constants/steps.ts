import type { Step } from "@/components/marketing/StepList";

/** The five-step Tryonclick flow, shared by Home and /how-it-works. */
export const tryonclickSteps: Step[] = [
  {
    title: "Create your Tryonclick profile",
    description: "Set up a profile in the Tryonclick app. This becomes the one fit identity you reuse everywhere.",
  },
  {
    title: "Add your fit information",
    description: "Add measurements and a photo. You control what you share and can update or delete it any time.",
  },
  {
    title: "Choose clothing",
    description: "Pick a garment from the app or from a supported store as integrations become available.",
  },
  {
    title: "Generate a virtual try-on",
    description: "Tryonclick produces an image that visualizes how the garment may look on you.",
  },
  {
    title: "Review size guidance",
    description: "See which size is the closest match for you, with the reasoning, where size data is available.",
  },
];
