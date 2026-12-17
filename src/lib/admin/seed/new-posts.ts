import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import { md } from "./markdown-lite";
import type { SeedPost } from "./types";

/**
 * Initial research-driven articles (see docs/seo/research.md and
 * docs/seo/content-roadmap.md). Original writing; no statistics, no
 * customer claims, no competitor wording.
 */
export const newPosts: SeedPost[] = [
  {
    slug: "what-is-a-virtual-fitting-room",
    title: "What Is a Virtual Fitting Room? AR, 3D Avatars and AI Try-On Compared",
    excerpt:
      "“Virtual fitting room” covers three very different technologies. Here is what each one actually does, what it needs from you, and which questions it can answer.",
    category: "Virtual Try-On",
    tags: ["virtual fitting room", "virtual try-on", "AR", "3D avatar"],
    publishedAt: "2026-09-22",
    focusKeyword: "virtual fitting room",
    metaDescription:
      "A virtual fitting room can mean AR overlay, a 3D avatar, or AI image try-on. Learn how each works, what it needs from shoppers, and what it can and cannot tell you about fit.",
    content: md(`
A “virtual fitting room” sounds like one thing. In practice the term is used for at least three technologies that work differently, need different inputs, and answer different questions. If you are a shopper deciding whether to trust one, or a store deciding which to add, the distinction matters more than the label.

This guide explains the three main approaches, then shows where a reusable fit profile such as Tryonclick sits among them.

## The three things people call a virtual fitting room

### 1. Augmented-reality overlay

AR try-on uses your phone or laptop camera to place a product on you in real time. It works well for items that sit on a rigid part of the body: glasses, watches, hats, jewellery, and to some degree shoes. The camera tracks your face or wrist and the product follows.

For clothing, AR overlay struggles. Fabric has to drape, stretch and fold around a moving body, and a flat overlay cannot simulate that convincingly. Most AR fitting rooms you will meet are therefore in eyewear and accessories rather than apparel.

**What it needs from you:** a live camera feed. **What it answers:** how a rigid product looks on your face or wrist, at roughly the right scale.

### 2. 3D avatar

Avatar-based fitting rooms build a digital body from your measurements or a scan, then dress that body in a 3D model of the garment. Because the garment is a true 3D object with fabric properties, the system can show where it pulls tight or hangs loose.

The catch is on the supply side. Every garment needs a 3D pattern with fabric data, which most brands do not have for their whole catalogue. The avatar is also a simplified body; it can approximate your proportions, but it is not a photograph of you.

**What it needs from you:** measurements or a body scan. **What it answers:** approximate fit and tension on a stylised body; less about how you personally look in it.

### 3. AI image try-on

Image-based try-on takes a photo of you and a photo of a garment and generates a new image showing the garment on your body. It respects your pose and proportions and reproduces colour, pattern and rough length. This is the approach most consumer “AI try-on” tools use, and it is the approach [Tryonclick's virtual try-on](/virtual-try-on) uses.

Its strength is realism of appearance: it is a picture of you, not an avatar. Its limitation is that it works from pixels, not measurements. A generated image can look convincing at any size, so it cannot tell you which size to order.

**What it needs from you:** one clear photo. **What it answers:** how the garment is likely to look on you.

## A quick comparison

- **Best for rigid products:** AR overlay.
- **Best for simulating tension and drape:** 3D avatar, when the brand has 3D garment data.
- **Best for seeing colour, pattern and length on your own body:** AI image try-on.
- **Answers “which size?”:** none of the three on their own. That needs measurements and the brand's size chart.

That last point is the one most fitting-room marketing skips. Seeing a garment on you and knowing which size fits are separate problems.

## Where size guidance comes in

Size guidance compares your body measurements with the garment's size chart and, where available, its fit notes and fabric. It does not produce a picture; it produces a recommendation and, ideally, the reasoning behind it. We explain the mechanics in [how size recommendation systems work](/blog/how-size-recommendation-systems-work).

A complete virtual fitting room, then, is really two tools: something that shows you the look, and something that reasons about the fit. Tryonclick is built on exactly that split. The [try-on](/virtual-try-on) answers “how might this look on me?” and the [size guidance](/size-recommendation) answers “which size should I order?”, both from one profile you set up once.

## Why “set up once” matters

Almost every fitting room today lives inside a single store. You enter measurements or upload a photo there, and that data stays there. Shop somewhere else and you start again.

A reusable fit profile flips this. Your measurements and photo live with you, and stores you choose to connect to can request a try-on or a size recommendation for their products without ever receiving your photo. That is the model Tryonclick is building towards across the app, a browser extension and merchant integrations; the [integrations page](/integrations) shows what exists today and what is still planned.

## Questions worth asking any virtual fitting room

1. Is it AR, avatar or image-based? That tells you what it can and cannot show.
2. Does it use a size chart, or only a picture? If only a picture, it is not a fit tool.
3. What happens to my photo or measurements, and can I delete them?
4. Does it work in one store or travel with me?

Whatever tool you use, treat the image as a visualisation and the size as guidance. Neither replaces a good return policy, and a fitting room that claims otherwise is overselling.
`),
  },
  {
    slug: "virtual-try-on-vs-fit-what-the-image-cant-tell-you",
    title: "Try-On vs Fit: What an AI Try-On Image Can and Can't Tell You",
    excerpt:
      "An AI try-on image shows how a garment may look on you. It cannot tell you whether it fits. Here is why, and what to use instead for the size decision.",
    category: "Virtual Try-On",
    tags: ["virtual try-on", "fit", "size guidance", "AI"],
    publishedAt: "2026-09-23",
    focusKeyword: "AI try-on fit",
    metaTitle: "AI Try-On vs Fit: What the Image Can't Tell You",
    metaDescription:
      "AI virtual try-on shows look, not fit. Learn why a generated image can't tell you which size to order, what it is genuinely good for, and how measurements fill the gap.",
    content: md(`
Most AI try-on tools show you a convincing image of a garment on your body within seconds. It is easy to look at that image and conclude that the garment will fit. It might. But the image is not evidence of that, and understanding why will save you a return.

## What an image try-on actually does

Image-based try-on starts from two pictures: one of you and one of the garment. A model identifies your body outline and pose, isolates the garment from its product photo, warps it to your shape and renders the result with plausible shadows and folds.

Notice what is missing from that list: measurements. The system never learns that your chest is 98 cm or that the garment's chest width is 52 cm. It works with pixels. It makes the garment *look right* on your outline, whatever size that garment is.

That is why a generated image of a size S and a generated image of a size XL of the same shirt can look almost identical on you. The model is drawing what a shirt looks like on a body, not simulating what a specific size does to yours.

## What the image is genuinely good for

This is not a reason to dismiss try-on. It answers questions product photos cannot:

- **Colour and pattern on you.** Does that shade work against your skin and hair? Does the print look busy at your scale?
- **Length and proportion.** Where is the hem likely to sit? Does the jacket length suit your torso?
- **Overall look.** Is this your style, or only the model's?
- **Comparing options.** Two similar items side by side, on you, before you buy either.

These are exactly the hesitations that stop people ordering from a brand they have never worn. Removing them is valuable. It is just a different job from choosing a size.

## What it cannot tell you

- **Tightness.** The image cannot feel the shoulders pulling or the waistband digging in.
- **Drape and stretch.** Fabric weight, elastane content and how a knit behaves when you move are approximated, not simulated.
- **Which size to order.** Because it does not use your measurements, it has no basis for a size.
- **Small details.** Generative models sometimes misplace a seam, a pocket or a logo. Treat details as indicative.

Photo quality also matters. A clear, front-facing photo in fitted clothing produces a much better result than a dim mirror selfie in a coat; we cover this on the [virtual try-on page](/virtual-try-on).

## What answers the size question

Fit is a measurement problem. The reliable inputs are your body measurements, the garment's own measurements or size chart, and any fit notes the brand publishes (slim, regular, relaxed). Comparing those per measurement, and paying attention to the one that matters most for the garment type, is what a size recommendation actually does. We walk through the process in [how size recommendation systems work](/blog/how-size-recommendation-systems-work), and if you have never measured yourself, start with [how to measure yourself for clothes](/blog/how-to-measure-yourself-for-clothes).

Even good size guidance is advisory. Brands cut differently, sizes drift over time, and you may simply prefer a looser fit than the chart assumes. The guidance narrows the choice; it does not remove your judgement.

## Using both together

The practical workflow is simple: use the try-on to decide *whether* you want the garment, then use size guidance to decide *which* one to order. Tryonclick keeps the two separate on purpose. The [try-on](/virtual-try-on) uses your photo; the [size guidance](/size-recommendation) uses your measurements and the store's chart, and shows its reasoning so you can size up or down deliberately.

Tools that blur the line, showing an image and implying it proves fit, are the ones to be careful with. A picture can tell you a lot about look. Only measurements can tell you about fit.
`),
  },
  {
    slug: "how-size-recommendation-systems-work",
    title: "How Size Recommendation Systems Work: Quiz, Measurements or Scan?",
    excerpt:
      "Size recommendation tools take very different inputs, from a five-question quiz to a body scan. Here is how each approach reasons about your size, and the trade-offs.",
    category: "Fit & Sizing",
    tags: ["size recommendation", "fit finder", "size chart", "measurements"],
    publishedAt: "2026-09-24",
    focusKeyword: "size recommendation",
    metaDescription:
      "How do clothing size recommendation systems work? Compare quiz-based fit finders, measurement-based guidance and body scans, and learn how a size chart becomes a recommendation.",
    content: md(`
If you have shopped online recently you have probably met a “find your size” widget. Some ask five quick questions. Some want a tape measure. A few ask you to scan your body with your phone. They all produce a size, but they reach it in different ways, and the differences explain why one tool feels accurate for you and another does not.

This article explains the three main input models, then walks through what happens between your inputs and the size on screen.

## Three ways to collect fit data

### The quick quiz

Quiz-based tools ask for height, weight, age and sometimes a body-shape picture, then a fit preference (tighter or looser). They avoid asking for measurements because many shoppers do not have a tape measure to hand and drop out when asked.

Behind the scenes the quiz maps your answers to a statistical estimate of your measurements, often by comparing you with other shoppers who answered similarly and kept a particular size. It is fast and low-friction, and for garments with forgiving fit it is often good enough. Its weakness is that two people with the same height and weight can have very different chest, waist and hip measurements, and the quiz cannot see that.

### Measurements

Measurement-based tools ask for the numbers that actually drive fit: chest or bust, waist, hips, sometimes inseam, shoulder width and sleeve length. Each garment type uses a different subset.

The trade-off is effort. Measuring takes a few minutes and a little care ([our measuring guide](/blog/how-to-measure-yourself-for-clothes) covers the common mistakes). The benefit is precision: the recommendation is comparing your real dimensions with the garment's, not an estimate of them. This is the model Tryonclick's [size guidance](/size-recommendation) is built on, with the important twist that you measure once and reuse the profile rather than repeating the exercise in every store.

### Body scan

Scan-based tools use a phone camera, sometimes with depth sensing, to estimate dozens of measurements from a few photos or a short video. Done well, this captures shape as well as size. Done less well, lighting, clothing and pose introduce error, and the shopper has no easy way to know which measurements came out wrong.

Scans are the richest input but also the most demanding, both for the shopper and for privacy, since they involve body imagery.

## From inputs to a size

Whatever the input, a recommendation engine has to do roughly the same four things.

1. **Get the garment's sizing data.** Usually the brand's size chart, ideally per product line rather than one chart for the whole store. Some charts describe the body the size is meant for; others describe the garment laid flat. The engine has to know which, because garment measurements already include ease (the room between body and fabric).
2. **Decide which measurements matter.** Chest drives shirts and jackets; hips drive skirts and fitted dresses; waist and inseam drive trousers. A good engine weights measurements by garment type instead of averaging everything.
3. **Compare, per measurement, per size.** For each size, how far is each of your measurements from that size's range? Fabric stretch and the intended fit widen or narrow the acceptable range.
4. **Choose and explain.** Pick the closest size, show the neighbours, and say which measurement drove the decision. That last step is the difference between guidance you can act on and a black box.

Simpler tools skip step four and show a single letter. If you are between sizes, that letter hides the very information you need to decide whether to go up or down.

## Why the same measurements give different sizes in different stores

Because there is no universal size standard. Each brand designs around its own fit model and adds its own ease, and labels drift over time. A tool that works from the brand's chart handles this naturally; a tool that outputs one generic size for you does not. If you have wondered why you are a medium in one shop and a large in the next, [why clothing sizes vary between brands](/blog/why-clothing-sizes-vary-between-brands) goes deeper.

## What to expect from any recommendation

- It is guidance, not a guarantee. Cut, fabric and personal preference still vary.
- It is only as good as the chart behind it. When a store has no chart, honest tools say so rather than guessing confidently.
- It should show its reasoning. If it will not tell you why, be cautious.

For stores, the practical implication is that publishing accurate, product-specific size charts does more for recommendation quality than any algorithm choice. We cover that from the merchant side in [reducing returns in fashion ecommerce](/blog/reducing-returns-fashion-ecommerce), and Tryonclick's merchant integrations are designed to use your charts directly; see [Tryonclick for Business](/business).
`),
  },
  {
    slug: "virtual-try-on-for-shopify-stores",
    title: "Virtual Try-On for Shopify Stores: What to Check Before You Install an App",
    excerpt:
      "Shopify has a growing set of virtual try-on apps, most of them young. A practical checklist for evaluating them, from product categories to photo handling and what happens on the product page.",
    category: "For Merchants",
    tags: ["Shopify", "virtual try-on", "ecommerce", "merchants"],
    publishedAt: "2026-09-25",
    focusKeyword: "virtual try-on Shopify",
    metaTitle: "Virtual Try-On for Shopify: A Merchant's Checklist",
    metaDescription:
      "Thinking about a virtual try-on app for your Shopify store? Use this checklist to evaluate try-on type, categories, product-page integration, photo privacy, size guidance and pricing.",
    content: md(`
Search the Shopify App Store for virtual try-on and you will find a growing list of apps, many of them new and with only a handful of reviews. That is not a reason to avoid the category; apparel try-on has only recently become good enough to be useful. It is a reason to evaluate carefully rather than install the first listing with a promising headline.

This checklist is written for stores selling clothing. It applies to any app you are looking at, including Tryonclick: our try-on button already works on Shopify with one line in your theme, and a one-click [Shopify app](/integrations/shopify) is planned.

## 1. Which kind of try-on is it?

“Virtual try-on” covers augmented-reality overlays, 3D avatars and AI image generation, and they suit different products. AR is strong for eyewear and accessories and weak for clothing. Image generation is the approach that works for apparel today. If an app's examples are all sunglasses and watches, ask how it handles a dress. Our [virtual fitting room explainer](/blog/what-is-a-virtual-fitting-room) walks through the differences.

## 2. Does it cover your categories?

Tops and dresses are the easiest for image try-on. Trousers, outerwear, layered looks and swimwear are harder, and some apps quietly exclude them. Check the supported list against your catalogue before you plan a full rollout, and test with your own product photos rather than the app's demo images.

## 3. What does it need from your product data?

Image try-on works from your product images. Clean, front-facing garment photos on a plain background give far better results than lifestyle shots. If your catalogue is mostly on-model photography, ask whether the app can isolate the garment or whether you will need flat-lay images. This is often the biggest hidden cost of adoption.

## 4. How does it appear on the product page?

Look for a theme app extension or app block you can position yourself, rather than a script that injects a button wherever it likes. Check that it degrades gracefully on mobile, does not slow the page down for shoppers who never use it, and does not interfere with your variant selector or add-to-cart.

## 5. What happens to the shopper's photo?

This is the question Shopify's own guidance flags as unresolved, and the one your customers will ask. Find out where photos are stored, for how long, whether the vendor uses them for anything other than generating the try-on, and how a shopper deletes them. Ask whether *you* as the merchant receive the photo (you probably should not want to). The answers belong in your privacy policy.

With Tryonclick, the shopper's photo goes to Tryonclick, not to your store's server, and the shopper sees the result and a size suggestion. The [security page](/security) explains how.

## 6. Does it help with size, or only with look?

A generated image shows how a garment looks. It does not know which size the shopper should order, because it works from pixels rather than measurements ([try-on vs fit](/blog/virtual-try-on-vs-fit-what-the-image-cant-tell-you) explains why). If sizing returns are a bigger problem for you than “didn't look how I expected” returns, a try-on app alone will not move the number you care about. Look for size guidance that uses your size charts, or plan for both.

## 7. Who has to set up a profile, and where does it live?

Most apps ask the shopper to upload a photo (and sometimes measurements) in your store, and that data stays in your store. It is friction the shopper repeats everywhere they shop. A reusable fit profile, where the shopper sets up once and connects to stores they choose, removes that step; it is the model Tryonclick is built around, and it changes what your integration has to collect: almost nothing.

## 8. Pricing model

Common models are a monthly subscription, credits per generated image, or a combination. Estimate how many try-ons a typical product page visit generates before you commit; a small allowance can disappear quickly on a busy store. Be wary of listings that lead with uplift figures. Those are the vendor's numbers, from other stores, under conditions you cannot check.

## 9. How will you measure it?

Decide before launch. Sensible signals are try-on usage per product view, add-to-cart rate for sessions with and without a try-on, and return reasons by product over time. Keep “wrong size” and “not as expected” as separate reasons so you can see which tool is doing what.

## A staged rollout

1. Pick ten products with clean photography across two or three categories.
2. Install on those products only and check the product page on real phones.
3. Watch usage and return reasons for a few weeks.
4. Expand category by category, fixing product photography as you go.

If you want to try this on your own store, the [install page](/install) has the one line to copy, and the [demo store](/demo-store) shows what shoppers will see. It is free while Tryonclick is in early access.
`),
  },
  {
    slug: "virtual-try-on-privacy-body-photos",
    title: "Your Body Photo and Virtual Try-On: How Fit Data Should Be Handled",
    excerpt:
      "Virtual try-on needs a photo of you; size guidance needs your measurements. Here are the questions to ask any tool about how that data is stored, shared and deleted, and how Tryonclick answers them.",
    category: "Product",
    tags: ["privacy", "virtual try-on", "data", "security"],
    publishedAt: "2026-09-26",
    focusKeyword: "virtual try-on privacy",
    metaTitle: "Virtual Try-On Privacy: How Your Photo Should Be Handled",
    metaDescription:
      "Virtual try-on and size guidance use body photos and measurements. Learn what to ask about storage, sharing and deletion, and how Tryonclick is designed to keep that data yours.",
    content: md(`
Virtual try-on is only useful if you give it a photo of yourself. Size guidance is only useful if you give it your measurements. Both are personal in a way that a shipping address is not, and the tools asking for them are often new companies you have never heard of. It is reasonable to want to know what happens next.

This article lists the questions worth asking any try-on or sizing tool, explains what good answers look like, and states how Tryonclick is designed to answer them. Where a policy is the authoritative source, we say so; this is an explainer, not a substitute for the [Privacy Policy](/privacy).

## Why this data is different

A photo used for try-on shows your body in fitted clothing. Measurements describe it precisely. Combined with an account, they can identify you and say something about you that most people consider private. Depending on where you live, some of this may fall under stricter rules than ordinary personal data. Treating it casually, on either side, is a mistake.

## Six questions to ask

### 1. Who receives my photo?

The obvious answer is “the try-on tool”. The less obvious one is whether the *store* you are shopping in also receives it. Many store-installed widgets upload your photo through the store's site, and it is not always clear where it lands.

**Tryonclick's answer:** the store does not receive your photo. When you use the Tryonclick button on a store, your photo goes to Tryonclick, which makes the image and shows it to you. Our [security page](/security) describes the flow step by step.

### 2. Is it used for anything other than my try-on?

Photos are valuable training data for the models that power try-on. Some services reserve the right to use uploads that way. That is a choice you should get to make explicitly, not one buried in terms.

**Tryonclick's answer:** your photos are used to generate results for you. We do not train models on them without separate, explicit consent.

### 3. How long is it kept, and can I delete it?

Look for a clear retention statement and a delete control you can find without emailing support.

**Tryonclick's answer:** on tryonclick.com and on stores, your recent try-on results are saved in your own browser and expire after 7 days. In the app, you can delete a photo, a try-on or your whole account yourself. The [privacy policy](/privacy) sets out exactly what is kept and for how long.

### 4. Can I revoke a store's access?

If you connected a store once, you should be able to disconnect it later.

**Tryonclick's answer:** today there is nothing to disconnect. Using the Tryonclick button on a store does not link your account to that store or give the store any of your data.

### 5. Is the data encrypted?

In transit (while it travels) and at rest (while it is stored). This is table stakes, but it is still worth confirming.

**Tryonclick's answer:** all traffic uses TLS (the padlock in your browser). The [privacy policy](/privacy) describes how stored data is protected.

### 6. What do they do if something goes wrong?

Every service can have a security incident. Ask whether there is a way to report a vulnerability and whether the company commits to telling you if your data is affected.

**Tryonclick's answer:** we publish a security contact and a responsible-disclosure process on the [security page](/security), and we do not currently claim certifications we do not hold.

## What a good photo policy looks like from the shopper's side

- One clear photo is enough. A tool that asks for many angles or a video should explain why.
- You should be able to use size guidance without uploading any photo at all; measurements are enough for that. Tryonclick works this way.
- You should never be asked for a photo of someone who has not consented.

## For stores: the questions your customers will ask you

If you add try-on to your store, shoppers will ask *you* the questions above, and your privacy policy will need answers. The simplest position to defend is one where your store never holds body photos at all. That is a large part of why Tryonclick separates the shopper's profile from the store integration, and why it is worth checking any app's data flow before installing it ([our Shopify checklist](/blog/virtual-try-on-for-shopify-stores) includes this).

## The short version

Body photos and measurements are yours. A try-on or sizing tool should use them for the job you asked it to do, keep them for as long as you want, show them to no one you did not choose, and let you delete them. If a tool cannot answer those points plainly, that is the answer.
`),
  },
  {
    slug: "how-to-make-a-size-chart-for-your-clothing-brand",
    title: "How to Make a Size Chart for Your Clothing Brand (Free Template)",
    excerpt:
      "A step-by-step way to build a size chart shoppers can trust: measure your samples, set the steps between sizes, turn garment numbers into body ranges, and publish it on Shopify or any store.",
    category: "For Merchants",
    tags: ["size chart", "clothing brand", "Shopify", "merchants"],
    featuredImage: "/images/blog/make-size-chart.svg",
    featuredImageAlt: "Drawing of a T-shirt with a measuring line across the chest, next to a blank size chart table",
    publishedAt: "2026-12-14",
    focusKeyword: "how to make a size chart",
    metaTitle: "How to Make a Size Chart for a Clothing Brand",
    metaDescription:
      "Build a size chart for your clothing brand in 6 steps: measure samples, set size steps, add ease, publish on Shopify. Free size chart template included.",
    content: md(`
A size chart is the one page every shopper checks before choosing between two sizes. When it is vague, copied from another brand, or missing, people guess, and guessing is how fit returns start. The good news is that a small brand can make a reliable chart in an afternoon with a tape measure and its own samples.

This guide walks through how to make a size chart for your clothing brand step by step, with a free template you can copy at the end.

## Step 1: Decide which kind of chart you are making

There are two kinds, and mixing them up is the most common mistake.

- **A body chart** lists the body measurements each size is made for: "M fits a 94 to 102 cm chest". This is what shoppers compare their own measurements with.
- **A garment chart** lists the measurements of the clothing itself, laid flat: "M measures 54 cm across the chest". This helps shoppers compare with a piece they already own.

A body chart is the one most shoppers need. If you can, publish both: a body chart for choosing, and two or three garment measurements (chest width, length, sleeve or inseam) for checking. Our guide on [how to read a size chart](/blog/how-to-read-a-size-chart) explains the difference from the shopper's side.

## Step 2: Measure your samples, not someone else's chart

Copying a big brand's chart is tempting, but your patterns, fabrics and fit are not theirs. Measure your own finished garments, one of each size, laid flat on a table and smoothed out without stretching.

- **Chest:** straight across, 2.5 cm (1 in) below the armholes, then double it.
- **Waist:** straight across the narrowest point or the waistband, then double it.
- **Hips:** across the widest point of the seat, then double it.
- **Length:** from the highest point of the shoulder down to the hem.
- **Sleeve:** from the shoulder seam to the cuff.
- **Inseam:** from the crotch seam down the inside leg to the hem.

Measure two pieces per size if you can. If they differ, you have learned something about your production tolerance, and your chart should use ranges rather than single numbers.

## Step 3: Check the steps between sizes

The difference from one size to the next is called the grade. Look at your measurements in order: the steps between S, M, L and XL should be even and sensible. Your manufacturer's grading specification is the best source here; if your numbers do not match it, measure again before you publish.

Uneven steps are a warning sign. If M is 3 cm bigger than S but L is 8 cm bigger than M, shoppers who sit between sizes will get very different results depending on where they land.

## Step 4: Turn garment numbers into body ranges

A garment is always bigger than the body it fits. The extra room is called ease, and it depends on the style: a fitted shirt has little, an oversized hoodie has a lot. To make a body chart, take away the ease from the garment measurement.

The honest way to find your ease is to try the samples on real people of known measurements and note which size they prefer. Even three or four people per size will tell you more than any formula. Write the result as a range, for example "chest 94 to 102 cm", so that each size starts where the last one ends.

## Step 5: Build the table

Use one row per size and one column per measurement that matters for that garment. Show both centimetres and inches if you sell to the US, UK and Europe. Here is a template for tops. The numbers are example values only; replace every one with your own.

| Size | Chest (cm) | Chest (in) | Waist (cm) | Waist (in) |
|---|---|---|---|---|
| S | 86 to 94 | 34 to 37 | 72 to 80 | 28 to 31.5 |
| M | 94 to 102 | 37 to 40 | 80 to 88 | 31.5 to 34.5 |
| L | 102 to 110 | 40 to 43.5 | 88 to 96 | 34.5 to 38 |
| XL | 110 to 118 | 43.5 to 46.5 | 96 to 104 | 38 to 41 |

And one for trousers and jeans:

| Size | Waist (cm) | Hips (cm) | Inseam (cm) |
|---|---|---|---|
| 30 | 76 to 80 | 94 to 98 | 81 |
| 32 | 81 to 85 | 99 to 103 | 81 |
| 34 | 86 to 90 | 104 to 108 | 81 |
| 36 | 91 to 95 | 109 to 113 | 81 |

Under the table, add one or two plain lines of fit advice: "Slim fit. If you are between sizes, choose the larger size." Only say it if it is true for that product.

## Step 6: Publish it where shoppers decide

A chart helps only if people see it at the moment they choose a size.

- **On Shopify:** in your admin go to Online Store, then Pages, and create a "Size guide" page. The page editor has a table button, so you can paste the table straight in. Then add a "Size guide" link next to the size selector or in the product description, so shoppers do not have to leave the product page to find it.
- **On WooCommerce or any other site:** the same idea works. Make one size guide page per product type, and link to it from every product page of that type.
- **Per product, when fit differs:** if one product runs small, give it its own chart. A single store-wide chart is only right when every product shares the same fit.

## Make your chart do the work for shoppers

Most shoppers will not get the tape measure out, even with a perfect chart. A size tool can do the comparison for them: they answer a few quick questions and get a size in your own labels.

Tryonclick can read your chart for exactly this. On the [install page](/install#builder), paste your chart as simple rows (the size, then the lowest and highest chest or waist number, as in the example on that page) and it becomes one extra line for your product page. Shoppers then see a size suggestion in your sizes, such as M or 32, next to a virtual try-on of the product. It is free while Tryonclick is in early access, and nothing you paste on that page is sent to us.

## Common mistakes

- Copying another brand's chart instead of measuring your own samples.
- Mixing body and garment measurements in one table without saying which is which.
- Single numbers instead of ranges, which leaves shoppers between sizes with no answer.
- One chart for every product when some styles fit very differently.
- Hiding the chart in the footer, far from the size selector.
- Forgetting to update the chart when a new production run changes the fit.

## How to make a size chart: quick checklist

1. Choose body chart, garment chart, or both.
2. Measure one or two finished samples of every size, laid flat.
3. Check the steps between sizes are even.
4. Remove ease to get body ranges, and test on real people.
5. Build the table in centimetres and inches, with a fit note.
6. Link it right next to the size selector on every product page.

A clear chart will not remove every return, but it gives shoppers a real answer instead of a guess. For more ways to cut fit-related returns, see our guide on [reducing clothing returns](/blog/reducing-returns-fashion-ecommerce).
`),
  },
  {
    slug: "virtual-try-on-for-woocommerce",
    title: "Virtual Try-On for WooCommerce: A Plugin or One Line of Code?",
    excerpt:
      "Two ways to add virtual try-on to a WooCommerce store, what each one really involves (API keys, hosting, shopper photos), and step-by-step instructions for adding a try-on button in a few minutes.",
    category: "For Merchants",
    tags: ["WooCommerce", "WordPress", "virtual try-on", "merchants"],
    featuredImage: "/images/blog/woocommerce-try-on.svg",
    featuredImageAlt: "Drawing of a product page with a try-on button under the add to cart button",
    publishedAt: "2026-12-14",
    focusKeyword: "virtual try on for woocommerce",
    content: md(`
If you sell clothes on WooCommerce, adding virtual try-on lets shoppers see a product on a photo of themselves before they buy. Search the WordPress plugin directory and you will find a growing list of try-on plugins. Before you install one, it helps to know that there are really two ways to add virtual try-on for WooCommerce, and they work very differently behind the scenes.

## Two ways to add virtual try-on for WooCommerce

- **A try-on plugin** that you install in WordPress. The plugin adds the button and the upload screen to your product pages, and sends each try-on to an AI service to make the picture.
- **A hosted try-on button** that you add with one line of code. The service runs the AI on its own servers, and the line only adds the button and the try-on window to your page.

Both can work well. The difference is in who runs the AI, who pays for each picture, and where your shoppers' photos go.

## What a try-on plugin usually involves

Making a try-on picture needs a large AI model and a powerful graphics card (GPU). Ordinary WordPress hosting does not have one, so most try-on plugins do not make the pictures on your server. Instead they connect to an outside AI service. Read the plugin's description for these points:

- **Your own API key.** Many plugins ask you to create an account with an AI provider and paste in a key. Each try-on is then billed to you by that provider, on top of any price for the plugin itself.
- **Where photos go.** Your shopper's photo is sent to the plugin's service or to the AI provider. Check what they keep, for how long, and whether it can be used for training. Your privacy policy will need to say this.
- **Speed and load.** A plugin that loads its scripts on every page, or waits for the AI on your own server, can slow your store down. Look for one that only loads on product pages.
- **Updates.** A plugin is code running inside your WordPress site, so it needs to be kept up to date like any other plugin.

## What a one-line try-on button involves

A hosted button works like an embedded video: one script line loads it, and everything heavy happens on the service's own servers.

- **No API key and no GPU.** The service runs the model, so there is nothing to configure on your hosting.
- **Photos stay off your server.** The shopper uploads their photo into the try-on window, which belongs to the service, so it never touches your WordPress site or database.
- **Easy to remove.** Delete or switch off the line and the button is gone.

The trade-off is that you rely on the service for the AI, and the button looks like the service's own design rather than a fully custom part of your theme. Our [Shopify checklist](/blog/virtual-try-on-for-shopify-stores) covers the questions to ask any try-on tool, and they apply to WooCommerce too.

## How to add a try-on button to WooCommerce, step by step

This is how to add Tryonclick, which works as a one-line button. It takes about five minutes and needs no changes to your theme files.

1. **Get your line.** Open the [install page](/install#builder) and copy the script line. If you have a size chart, paste it there too; you get a second line that lets shoppers see a size suggestion in your own sizes.
2. **Install a snippet plugin.** In WordPress admin go to Plugins, then Add New, and install a free code snippet plugin such as WPCode. This is safer than editing your theme, because theme updates will not remove your line.
3. **Add a footer snippet.** Create a new HTML snippet, paste the line (and the size chart line, if you have one), and set it to load in the site footer on single product pages only.
4. **Turn it on and test.** Activate the snippet, open a product page, and press the "See it on me" button. Check it on your phone as well as your computer.

By default the button floats in the corner of the product page. To place it right under your Add to cart button instead, add \`data-target="form.cart"\` to the script line, which works on most WooCommerce themes. The button finds your main product photo by itself; if it picks the wrong picture, add \`data-image=".woocommerce-product-gallery__image img"\` so it uses the gallery's main image.

## Tips for good try-on results

- **Use clean product photos.** A garment on a plain background, or worn by a model facing the camera, gives the best results. Busy lifestyle photos give the AI less to work with.
- **Start with the right categories.** Tops, trousers, skirts and dresses work best today. Shoes, bags and jewellery are not supported.
- **Add your size chart.** A try-on shows how something looks, not which size fits. Our guide on [how to make a size chart](/blog/how-to-make-a-size-chart-for-your-clothing-brand) shows how to build one, and the install page turns it into a line in a minute.
- **Tell shoppers what happens to their photo.** Add a sentence to your product page or privacy policy. Shoppers are more willing to upload a photo when they know where it goes.

## What it costs

Tryonclick is free while it is in early access: with a free store key, each shopper can make ${TRYON_STORE_PER_DAY} try-ons a day on your store, and you pay nothing. Paid plans with higher limits will come later, with prices published before anyone is charged. A one-click WooCommerce plugin is also [planned](/integrations/woocommerce); until then, the line above is the way to add it. You can see exactly what shoppers get on our [demo store](/demo-store) before you add anything to your own.
`),
  },
  {
    slug: "how-to-find-your-clothing-size",
    title: "How to Find Your Clothing Size: 4 Ways to Answer \"What Size Am I?\"",
    excerpt:
      "Four practical ways to find your clothing size for online shopping: from clothes you already own, from your measurements, from your height and weight, and from the brand's own chart.",
    category: "Fit & Sizing",
    tags: ["clothing size", "size guide", "online shopping", "fit"],
    featuredImage: "/images/blog/find-your-size.svg",
    featuredImageAlt: "Drawing of a clothing label with a question mark next to a size scale from S to XL",
    publishedAt: "2026-12-14",
    focusKeyword: "how to find your clothing size",
    content: md(`
There is no single answer to "what size am I?", because a medium in one brand can be a large in another. Your real size is a few numbers: your chest, waist, hips and leg length. Once you know them, you can find your size in any brand. Here is how to find your clothing size in four ways, from the quickest to the most accurate.

> **The short answer:** measure your chest, waist and hips with a soft tape, then compare the numbers with the brand's own size chart. No tape? Measure a piece of clothing that fits you well, or start from a height and weight estimate.

## 1. Start from clothes that already fit you

The quickest way needs no tape measure on your body at all. Pick a top or a pair of trousers that fits the way you like, and lay it flat on a table.

- **For tops:** measure straight across the chest, just below the armholes, and double it. Measure the length from the top of the shoulder to the hem.
- **For trousers:** measure across the waistband and double it, then measure the inside leg from the crotch seam to the hem.

Many brands publish a garment chart (the size of the clothes themselves) as well as a body chart. Compare your numbers with the garment chart and choose the size closest to the piece you already like. The size printed on the label of your favourite piece is a useful hint, but only for that brand. Our guide on [why clothing sizes are so inconsistent](/blog/why-clothing-sizes-vary-between-brands) explains why the same label can mean different sizes.

## 2. Measure your body once

Body measurements are the most reliable way to find your size, because every brand's body chart is built from them. You only need a soft tape measure and five minutes. Which numbers matter depends on what you are buying:

| You are buying | Measurements that decide the size |
|---|---|
| Shirts, T-shirts, jackets | Chest, then shoulder width |
| Trousers and jeans | Waist, hips, inseam |
| Skirts | Waist and hips |
| Dresses and jumpsuits | Bust or chest, waist and hips |

Our step-by-step guide on [how to measure yourself for clothes](/blog/how-to-measure-yourself-for-clothes) shows where to place the tape for each one, and what to do if you do not have a tape measure.

## 3. Get an estimate from your height and weight

If you do not want to measure at all, your height, your weight and the fit you like are enough for a reasonable starting point. A height and weight estimate works out typical body measurements for someone of your build and matches them to a general size chart.

It is an estimate, not a measurement. Two people with the same height and weight can have very different shapes, so treat the result as a place to start, then check it against the brand's chart before you order.

You can try this on our [size recommendation page](/size-recommendation): answer four quick questions (women's or men's sizes, height, weight and the fit you like) and get a size straight away. There is no account, and your answers stay in your browser.

## 4. Read the brand's own size chart and fit notes

Whichever way you found your numbers, the final step is always the same: compare them with the chart for the brand, and ideally for the exact product you are buying.

- **Check which chart it is.** A body chart lists the body each size is made for; a garment chart lists the size of the clothes. Our guide on [how to read a clothing size chart](/blog/how-to-read-a-size-chart) explains the difference.
- **Read the fit notes.** Lines such as "runs small", "oversized fit" or "model is 178 cm and wears M" tell you how the brand expects it to fit.
- **Look at reviews about fit.** Several reviewers saying "size up" is worth listening to.

## What if you are between two sizes?

This happens to most people, because sizes are steps and bodies are not. A few simple rules help:

- **Fitted clothes:** choose the size that fits your largest measurement. A jacket that fits your chest can be taken in at the waist; one that is too tight across the chest cannot be let out.
- **Stretchy fabrics:** knits and jersey can usually go to the smaller size.
- **Your preference wins:** if you like room to move, take the larger size; if you like a close fit, take the smaller one.
- **Check the returns policy** before you order, especially when trying a new brand.

## How to find your clothing size faster next time

Write your measurements down with the date, and add the brands and sizes that fit you well. Next time you shop, you only need to compare, not measure again. A try-on can help with the other half of the decision: our free [virtual try-on](/try-on) shows how a garment looks on a photo of you, while your measurements tell you which size to order.
`),
  },
];
