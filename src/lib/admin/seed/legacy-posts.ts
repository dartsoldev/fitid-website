import type { LegacyBlock } from "@/lib/content/convert-legacy";

/** Shape of the PART 1 static articles, kept only for seeding. */
export interface LegacyPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  author: { name: string; role?: string };
  publishedAt: string;
  updatedAt?: string;
  status: "published" | "draft";
  image: { src: string; alt: string; width: number; height: number };
  tags?: string[];
  content: LegacyBlock[];
}

/**
 * Seed content. In PART 2 these documents move to MongoDB and are managed
 * from the admin dashboard; the shape stays the same.
 *
 * Editorial rules: no invented statistics, no fake quotes, practical advice.
 */

const brandTeam: LegacyPost["author"] = { name: "Tryonclick Team", role: "Product & Fit Research" };

export const legacyPosts: LegacyPost[] = [
  {
    slug: "how-to-measure-yourself-for-clothes",
    title: "How to Measure Yourself for Clothes at Home (Chest, Waist, Hips, Inseam)",
    description:
      "A step-by-step guide to taking accurate body measurements for online clothes shopping, with the common mistakes that throw sizing off.",
    category: "Fit & Sizing",
    author: brandTeam,
    publishedAt: "2026-08-12",
    updatedAt: "2026-09-10",
    status: "published",
    image: {
      src: "/images/blog/measure-yourself.svg",
      alt: "Abstract illustration of a measuring tape wrapping around a torso outline",
      width: 1200,
      height: 675,
    },
    tags: ["measurements", "size guide", "online shopping"],
    content: [
      {
        type: "paragraph",
        text: "Most sizing problems start before you ever open a size chart: the measurements you compare against it are slightly off. A tape held too tight, measured over a thick sweater, or taken at the wrong spot can move you a full size. This guide covers the six measurements that matter for most garments and how to take each one reliably.",
      },
      { type: "heading", level: 2, text: "What you need" },
      {
        type: "list",
        items: [
          "A soft, flexible tape measure (not a metal construction tape).",
          "Light, fitted clothing or underwear — measure over what you would wear under the garment.",
          "A mirror, or a second person to check the tape is level.",
          "Somewhere to write results down in both centimeters and inches.",
        ],
      },
      { type: "heading", level: 2, text: "No tape measure? How to measure without one" },
      {
        type: "paragraph",
        text: "Use anything long and soft that does not stretch: a piece of string, a ribbon, a shoelace or a phone charger cable. Wrap it around the body exactly as you would a tape, pinch or mark the point where it meets, then lay it flat and measure that length with a ruler or a metal tape. For trousers and shirts there is a second way: lay a pair that fits you well flat on a table and measure across the waistband or the chest, then double the number. That gives the garment's size, which you can compare with a garment chart.",
      },
      {
        type: "callout",
        title: "Keep the tape snug, not tight",
        text: "The tape should sit flat against the body and you should be able to slide one finger underneath it. Pulling it tight is the single most common reason people size down and end up with garments that pull across the chest or hips.",
      },
      { type: "heading", level: 2, text: "Chest / bust" },
      {
        type: "paragraph",
        text: "Wrap the tape around the fullest part of your chest, keeping it level across your back and under the arms. Breathe normally and take the reading at the end of a relaxed exhale. For bust measurements, do not pull the tape tight across the front — it should follow the body's contour.",
      },
      { type: "heading", level: 2, text: "Natural waist" },
      {
        type: "paragraph",
        text: "Your natural waist is the narrowest part of your torso, usually a little above the belly button and below the ribcage. Bend gently to one side; the crease that forms is your natural waistline. Measure there with the tape level, without sucking in.",
      },
      { type: "heading", level: 2, text: "Low waist (for trousers and jeans)" },
      {
        type: "paragraph",
        text: "Many trousers sit below the natural waist. If a brand's chart lists a \"waist\" for jeans, it usually refers to where the waistband sits — often at or just below the hip bones. Measure where you actually like your trousers to sit and note which of the two waist numbers you are using.",
      },
      { type: "heading", level: 2, text: "Hips" },
      {
        type: "paragraph",
        text: "Stand with your feet together and measure around the fullest part of your hips and seat. Check in a mirror that the tape is level at the back — it tends to drift downward. This measurement drives fit for skirts, trousers and any dress that is fitted through the hip.",
      },
      { type: "heading", level: 2, text: "Inseam" },
      {
        type: "paragraph",
        text: "Measure from the top of the inner thigh (the crotch seam of a well-fitting pair of trousers) down to where you want the hem to finish. The easiest method is to lay a pair of trousers that fit well flat on a table and measure along the inside leg seam.",
      },
      { type: "heading", level: 2, text: "Shoulder width and sleeve length" },
      {
        type: "paragraph",
        text: "For shirts, jackets and blazers, shoulder width is measured across the back from the edge of one shoulder to the other. Sleeve length runs from the shoulder edge, over a slightly bent elbow, to the wrist bone. These two matter more than chest for tailored garments.",
      },
      { type: "heading", level: 2, text: "Common mistakes" },
      {
        type: "list",
        items: [
          "Measuring over bulky clothing, which adds several centimeters.",
          "Letting the tape sag or ride up at the back.",
          "Holding your breath or standing unnaturally straight.",
          "Rounding numbers before comparing them to a chart — keep the decimal.",
          "Using a measurement from years ago. Bodies change; re-measure every few months if you shop online often.",
        ],
      },
      { type: "heading", level: 2, text: "Recording your measurements" },
      {
        type: "paragraph",
        text: "Write down each measurement with the date and the unit. If you save them in a fit profile such as Tryonclick, you only need to do this once and can reuse the same numbers across every store you shop, rather than re-measuring for each size chart.",
      },
    ],
  },
  {
    slug: "why-clothing-sizes-vary-between-brands",
    title: "Why Clothing Sizes Vary Between Brands (And What To Do About It)",
    description:
      "A medium in one store is a large in another. Here is why sizing is inconsistent across brands and how to shop around it.",
    category: "Fit & Sizing",
    author: brandTeam,
    publishedAt: "2026-08-26",
    status: "published",
    image: {
      src: "/images/blog/sizes-vary.svg",
      alt: "Abstract illustration of three differently sized garment outlines labeled with the same size letter",
      width: 1200,
      height: 675,
    },
    tags: ["sizing", "vanity sizing", "fit"],
    content: [
      {
        type: "paragraph",
        text: "If you have ever ordered your usual size from a new brand and received something that fits nothing like you expected, you are not imagining it. Clothing sizes are not standardized in any meaningful way. Two garments labeled \"M\" can differ by several centimeters at the chest, and neither brand is technically wrong.",
      },
      { type: "heading", level: 2, text: "There is no universal size standard" },
      {
        type: "paragraph",
        text: "Various national and international bodies have published sizing guidance over the decades, but none of it is mandatory and brands are free to define their own charts. A size label is a brand's internal category, not a measurement. That is why a size chart, when the brand publishes one, is far more useful than the letter or number on the tag.",
      },
      { type: "heading", level: 2, text: "Each brand designs for a different fit model" },
      {
        type: "paragraph",
        text: "Brands develop patterns around a fit model or a target body shape that reflects the customer they expect. A brand aimed at athletic wear may cut broader through the shoulder; a brand focused on tailoring may run narrow. The same nominal size is then scaled up and down from that base, so differences compound at the ends of the range.",
      },
      { type: "heading", level: 2, text: "Ease: the gap between body and garment" },
      {
        type: "paragraph",
        text: "\"Ease\" is the difference between your body measurement and the garment's measurement. A slim-fit shirt may have only a few centimeters of ease at the chest; an oversized one may have twenty or more. Two brands can use the same body measurement chart and still produce garments that feel completely different because their intended ease is different.",
      },
      { type: "heading", level: 2, text: "Vanity sizing and label drift" },
      {
        type: "paragraph",
        text: "Over time, some brands have shifted their labels so that a given measurement corresponds to a smaller size number than it once did. This happens gradually and unevenly across the industry, which means an older brand and a newer one can be several sizes apart for the same body.",
      },
      { type: "heading", level: 2, text: "Fabric, stretch and construction" },
      {
        type: "paragraph",
        text: "A garment with elastane will accommodate a wider range of bodies than a rigid cotton one at the same nominal size. Knit versus woven, the direction of the grain, and how the garment is finished all change how it fits, even when the flat measurements match.",
      },
      { type: "heading", level: 2, text: "Manufacturing tolerance" },
      {
        type: "paragraph",
        text: "Garments are cut in stacks and sewn quickly. Small tolerances are normal, so two items of the same style and size from the same brand can differ slightly. This is rarely the main cause of fit problems, but it explains why a replacement of the \"same\" item can feel different.",
      },
      { type: "heading", level: 2, text: "What you can actually do" },
      {
        type: "list",
        ordered: true,
        items: [
          "Know your measurements and keep them current. Compare numbers, not letters.",
          "Look for the garment measurement chart, not just the body chart. If a brand lists chest width of the garment itself, you can see how much ease it has.",
          "Read the fit description — \"relaxed\", \"slim\", \"true to size\" — and treat it as a hint about ease.",
          "Check the fabric composition. Stretch content changes how forgiving a size will be.",
          "When you find a brand that fits, note the size and the specific style. Brands are usually consistent within a product line even when they differ from each other.",
          "Use tools that translate your measurements to a brand's chart for you. This is the problem Tryonclick's size guidance is built to solve, using your profile together with the store's own size chart.",
        ],
      },
      {
        type: "callout",
        title: "Sizing will never be perfect",
        text: "Even the best guidance narrows the choice; it does not eliminate personal preference. Someone who likes a roomy fit and someone who likes a close fit can both be \"right\" about different sizes of the same garment. Treat recommendations as a strong starting point and keep an eye on return policies.",
      },
    ],
  },
  {
    slug: "what-is-virtual-try-on",
    title: "What Is Virtual Try-On? A Plain-English Guide to How It Works",
    description:
      "Virtual try-on lets you see clothing visualized on you before buying. Learn how AI try-on works, what it is good at, and where its limits are.",
    category: "Virtual Try-On",
    author: brandTeam,
    publishedAt: "2026-09-04",
    status: "published",
    image: {
      src: "/images/blog/virtual-try-on-guide.svg",
      alt: "Abstract illustration of a person silhouette with a garment outline overlaid",
      width: 1200,
      height: 675,
    },
    tags: ["virtual try-on", "AI", "online shopping"],
    content: [
      {
        type: "paragraph",
        text: "Virtual try-on is a family of technologies that let you see what a garment may look like on you without physically putting it on. Some approaches use augmented reality on a live camera feed; others generate a still image from a photo. Tryonclick uses the image-based approach, which is what this guide focuses on.",
      },
      { type: "heading", level: 2, text: "The basic idea" },
      {
        type: "paragraph",
        text: "You provide a photo of yourself and choose a garment. A model then produces a new image in which the garment appears on your body, attempting to respect your pose, proportions and the garment's shape, color and pattern. The output is a visualization — a best estimate of appearance, not a measurement of fit.",
      },
      { type: "heading", level: 2, text: "How image-based try-on works, step by step" },
      {
        type: "list",
        ordered: true,
        items: [
          "Person understanding: the system identifies your body outline, pose and the regions that clothing would cover.",
          "Garment understanding: the product image is analyzed to isolate the garment from its background and understand its shape.",
          "Warping and placement: the garment is deformed to match your pose and proportions.",
          "Synthesis: a generative model renders the final image, filling in folds, shadows and areas where the garment overlaps your body.",
          "Review: you look at the result, compare options, and decide.",
        ],
      },
      { type: "heading", level: 2, text: "What it is good for" },
      {
        type: "list",
        items: [
          "Judging whether a color or pattern suits you.",
          "Getting a sense of length — where a hem, sleeve or neckline is likely to sit.",
          "Comparing two similar items side by side before choosing.",
          "Reducing the \"I cannot picture this on me\" hesitation that stops many purchases.",
        ],
      },
      { type: "heading", level: 2, text: "What it cannot tell you" },
      {
        type: "paragraph",
        text: "A generated image is not a fitting room. It cannot feel tightness across the shoulders, show how a fabric drapes when you move, or confirm that a specific size will fit. Results also depend heavily on the input photo: a clear, front-facing photo in fitted clothing gives a far better result than a blurry one in a bulky coat.",
      },
      {
        type: "callout",
        title: "Visualization versus fit",
        text: "This distinction matters. Virtual try-on answers \"how might this look on me?\". Size guidance answers \"which size should I order?\". Tryonclick treats these as separate questions and answers them with different inputs — a try-on uses your photo; size guidance uses your measurements and the merchant's size chart.",
      },
      { type: "heading", level: 2, text: "Privacy considerations" },
      {
        type: "paragraph",
        text: "Try-on requires a photo of you, so it is worth asking any service how that photo is stored, who can see it and how to delete it. Tryonclick is designed so that your photos are used to generate results for you and are not handed to the stores you shop with. Our Privacy Policy and Security page describe this in more detail.",
      },
      { type: "heading", level: 2, text: "Getting the best result" },
      {
        type: "list",
        items: [
          "Use a well-lit, front-facing photo with your full torso visible.",
          "Wear fitted, plain clothing so the system can read your outline.",
          "Stand against a simple background.",
          "Keep your arms slightly away from your body.",
        ],
      },
    ],
  },
  {
    slug: "how-to-read-a-size-chart",
    title: "How to Read a Clothing Size Chart Correctly",
    description:
      "Body charts, garment charts, ease and fit notes explained, so you can pick the right size from any brand's size chart with confidence.",
    category: "Fit & Sizing",
    author: brandTeam,
    publishedAt: "2026-09-15",
    status: "published",
    image: {
      src: "/images/blog/read-size-chart.svg",
      alt: "Abstract illustration of a size chart grid with one row highlighted",
      width: 1200,
      height: 675,
    },
    tags: ["size chart", "sizing", "how to"],
    content: [
      {
        type: "paragraph",
        text: "Size charts are the most useful sizing information a store publishes, and the most misread. Once you know which kind of chart you are looking at and how to compare it to your own measurements, most sizing decisions become straightforward.",
      },
      { type: "heading", level: 2, text: "Two kinds of charts" },
      {
        type: "paragraph",
        text: "A body measurement chart tells you which size is intended for a given body — for example, \"size M: chest 96–101 cm\". A garment measurement chart tells you the dimensions of the item itself, laid flat — \"size M: chest width 54 cm\". They are not interchangeable. Garment charts already include ease; body charts do not.",
      },
      {
        type: "table",
        headers: ["Chart type", "What the numbers describe", "How to use it"],
        rows: [
          ["Body chart", "Your body measurements", "Find the row that contains your measurement"],
          ["Garment chart", "The item laid flat", "Compare to a garment you own that fits well"],
        ],
      },
      { type: "heading", level: 2, text: "Reading a body chart" },
      {
        type: "list",
        ordered: true,
        items: [
          "Take your measurements as described in our measuring guide.",
          "Find the row where your chest (or the most important measurement for the garment) falls.",
          "Check the other measurements in that row. If they disagree, the garment's cut decides which one matters most — chest for tops, hips for skirts, waist for trousers.",
          "If you fall between sizes, read the fit description. Size up for a relaxed cut, down for a close cut, unless the fabric stretches.",
        ],
      },
      { type: "heading", level: 2, text: "Reading a garment chart" },
      {
        type: "paragraph",
        text: "Lay a garment you already own and like the fit of flat on a table. Measure it the way the chart describes — chest width is usually measured from armpit to armpit, and \"pit to pit\" means the same thing. Compare that number to the chart and pick the closest size. This is often more reliable than a body chart because it removes guesswork about ease.",
      },
      { type: "heading", level: 2, text: "Doubling flat measurements" },
      {
        type: "paragraph",
        text: "Garment charts usually give half measurements because the item is measured flat. A chest width of 54 cm means a circumference of about 108 cm. If your chest measures 100 cm, that garment has roughly 8 cm of ease — a regular, comfortable fit for a shirt, and a loose fit for a t-shirt.",
      },
      { type: "heading", level: 2, text: "Watch for unit and region differences" },
      {
        type: "paragraph",
        text: "Charts may be in centimeters or inches, and a brand may publish separate US, UK and EU size labels for the same measurements. Always compare measurements, and confirm the unit before you convert. A mismatch here is a common cause of ordering one size too large or small.",
      },
      { type: "heading", level: 2, text: "When the chart is missing or vague" },
      {
        type: "paragraph",
        text: "Some stores publish only generic charts that do not match the actual product. Look for product-specific measurements in the description, check whether the model's size and height are listed, and read fit-related reviews. If none of that is available, treat the size as a guess and confirm the return policy before ordering.",
      },
      {
        type: "callout",
        title: "Where Tryonclick fits in",
        text: "Tryonclick's size guidance does this comparison for you. It takes your saved measurements, the garment's information and the merchant's chart where available, and shows which size is the closest match along with the reasoning — so you can still apply your own preference.",
      },
    ],
  },
  {
    slug: "reducing-returns-fashion-ecommerce",
    title: "Reducing Returns in Fashion Ecommerce: A Practical Guide for Online Stores",
    description:
      "Fit-related returns are expensive and avoidable. Practical steps fashion stores can take to help customers choose the right size and product the first time.",
    category: "For Merchants",
    author: brandTeam,
    publishedAt: "2026-09-20",
    status: "published",
    image: {
      src: "/images/blog/reduce-returns.svg",
      alt: "Abstract illustration of a package with a return arrow crossed out",
      width: 1200,
      height: 675,
    },
    tags: ["returns", "ecommerce", "merchants", "conversion"],
    content: [
      {
        type: "paragraph",
        text: "Every online fashion retailer knows the shape of the problem: a customer cannot try the item on, orders two sizes to be safe or guesses, and sends back what does not work. Each return costs shipping, handling, inspection and sometimes the resale value of the item. Much of this is driven by uncertainty that better product information can reduce.",
      },
      { type: "heading", level: 2, text: "Understand why your customers return" },
      {
        type: "paragraph",
        text: "Before changing anything, read your return reasons. Stores typically see a mix of \"wrong size\", \"did not look as expected\", \"quality not as expected\" and \"changed my mind\". The first two are the ones that product page improvements can address directly, and they are usually the largest categories for apparel.",
      },
      { type: "heading", level: 2, text: "Publish product-specific size charts" },
      {
        type: "paragraph",
        text: "A single brand-wide chart is better than nothing, but a chart per product or per fit block is far more useful. Include garment measurements (chest width, length, sleeve length) alongside body measurements, and state the ease or the intended fit. This is the single highest-value piece of information for a sizing decision.",
      },
      { type: "heading", level: 2, text: "Show garments on real bodies, with context" },
      {
        type: "list",
        items: [
          "List the model's height and the size they are wearing.",
          "Show the garment on more than one body type where possible.",
          "Photograph movement — a raised arm or a turn reveals how a garment behaves.",
          "Include a flat lay or a close-up of the fabric so texture and weight are visible.",
        ],
      },
      { type: "heading", level: 2, text: "Describe fit in words, consistently" },
      {
        type: "paragraph",
        text: "Use a small, consistent vocabulary — for example \"slim\", \"regular\", \"relaxed\", \"oversized\" — and define each term once in your size guide. Inconsistent fit language across products is a hidden cause of sizing mistakes because customers cannot transfer what they learned from one purchase to the next.",
      },
      { type: "heading", level: 2, text: "Add fit tools to the product page" },
      {
        type: "paragraph",
        text: "Size recommendation tools convert a customer's measurements into a suggestion for your specific chart, which removes the mental arithmetic that leads to guesses. Virtual try-on addresses the other big reason for returns — \"it did not look how I expected\" — by letting customers visualize the item on themselves before buying. Tryonclick is designed to provide both through a single integration, with the shopper's fit profile reused across stores so they are not asked to enter measurements every time.",
      },
      {
        type: "callout",
        title: "Be honest about what tools can do",
        text: "A size recommendation is guidance, not a guarantee, and a try-on image is a visualization, not a fitting. Presenting these tools honestly builds more trust than overpromising, and trust is what reduces the \"order two, return one\" behavior.",
      },
      { type: "heading", level: 2, text: "Use the feedback loop" },
      {
        type: "paragraph",
        text: "Ask returning customers whether the item ran large, small or true to size, and show that aggregate on the product page. Feed the same information back into your size charts — if a product is consistently returned as \"too small\", the chart for that product may be wrong.",
      },
      { type: "heading", level: 2, text: "Measure what you change" },
      {
        type: "paragraph",
        text: "Track return rate by product and by return reason before and after each change. Improvements to size information tend to show up as a drop in \"wrong size\" returns specifically; try-on tends to show up in \"not as expected\". Measuring by reason tells you which investment is working.",
      },
    ],
  },
];
