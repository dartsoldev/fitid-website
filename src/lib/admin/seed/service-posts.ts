import { md } from "./markdown-lite";
import type { SeedPost } from "./types";

/**
 * Articles for clothing stores that are choosing a try-on service.
 * The order and the full page list live in FYP/Tryonclick-100-Pages.xlsx.
 * Every price and number here was read on the source's own page on the date given
 * in the text. When you change one, check the source again and change the date.
 */
export const servicePosts: SeedPost[] = [
  {
    slug: "how-much-does-virtual-try-on-cost",
    title: "How Much Does Virtual Try-On Cost? 2026 Prices for Clothing Stores",
    excerpt:
      "Real 2026 prices for six Shopify try-on apps and two APIs, what 100, 300 and 1,000 try-ons a month cost on each one, and a simple way to check whether try-on will pay for itself in your store.",
    category: "For Merchants",
    tags: ["virtual try-on", "pricing", "Shopify", "merchants"],
    featuredImage: "/images/blog/try-on-cost.svg",
    featuredImageAlt: "Drawing of a price tag with a T-shirt on it next to three bars of rising height",
    publishedAt: "2026-12-19",
    focusKeyword: "virtual try on cost",
    content: md(`
Virtual try-on for a clothing store usually costs between $15 and $60 a month for a small store, and about $80 to $150 a month at 1,000 try-ons. Most Shopify apps charge a monthly fee that includes a set number of try-ons, then 7 to 19 cents for each extra one. If you have a developer, an API can cost 2 to 8 cents per try-on with no app fee.

> **The short answer:** for 100 try-ons a month, expect to pay $15 to $23. For 300, expect $29 to $58. For 1,000, expect $79 to $151. Several apps have a free plan with 10 to 20 try-ons, which is enough to test the quality on your own products.

We make a try-on tool ourselves, [Tryonclick](/business), so read this with that in mind. The competitor prices below come from each app's own Shopify App Store listing, read on 19 December 2026. Prices change, so check the listing before you decide.

## Virtual try-on app prices compared

These are clothing try-on apps with a public price on the Shopify App Store:

| App | Free plan | Cheapest paid plan | Extra try-ons |
|---|---|---|---|
| [GenLook](https://apps.shopify.com/genlook-virtual-try-on) | 10 a month | $19.99 for 100 | $0.17, down to $0.08 |
| [Antla](https://apps.shopify.com/antla) | None, 7-day trial | $19.99 for 100 | $0.16, down to $0.10 |
| [Icona](https://apps.shopify.com/icona) | 10 a month | $14.99 for 150 | $0.16, down to $0.10 |
| [TryOn: AI & AR](https://apps.shopify.com/virtualtryon) | 10 a month | $15 for 150 | $0.15, down to $0.07 |
| [AI Frame](https://apps.shopify.com/aiframe-virtual-tryon) | 10 a month | $19.99 for 80 | $0.16, down to $0.12 |
| [TryPoint](https://apps.shopify.com/trypoint) | 20 a month | $19.99 for 100 | $0.19, down to $0.10 |

The lower "extra" price only applies on the bigger plans. Some apps count "credits" or "sessions" instead of try-ons, so ask how many credits one picture uses before you compare.

## What you would really pay at 100, 300 and 1,000 try-ons

A cheap starting price can hide an expensive month. This table takes the cheapest way to reach each number, including extra try-on fees:

| App | 100 a month | 300 a month | 1,000 a month |
|---|---|---|---|
| GenLook | $19.99 | $29.00 | $79.00 |
| Antla | $19.99 | $49.99 | $109.99 |
| Icona | $14.99 | $36.49 | $99.99 |
| TryOn: AI & AR | $15.00 | $37.50 | $89.00 |
| AI Frame | $23.19 | $55.19 | $150.99 |
| TryPoint | $19.99 | $57.99 | $99.99 |

Two things stand out. The cheapest app at 100 try-ons is not the cheapest at 1,000. And the gap gets wide: at 1,000 try-ons, the highest price here is almost double the lowest.

## What an API costs

An API gives you the pictures, and you build the button, the photo upload and the privacy notice yourself. It suits custom shops and apps, not most Shopify stores.

- **GenLook API:** $0.04 per try-on when you pay as you go, or [$20 a month for 1,000](https://genlook.app/developers) and $0.02 after that.
- **FASHN API:** [$0.075 per credit](https://fashn.ai/pricing) with a $7.50 minimum purchase. Its v1.6 try-on model [uses one credit per picture](https://docs.fashn.ai/api-reference/tryon-v1-6).

The price per picture is lower, but a developer's time is not free. If building it takes three days, that can cost more than a year of a small app plan. Our [developer page](/developers) explains what there is to build.

## What Tryonclick costs

Tryonclick is **free for stores during early access**. With a free store key, each shopper can make three try-ons a day on your store. It works on Shopify, WooCommerce and any other website with [one line of code](/install).

Paid plans are planned but not on sale yet: $9.99 for 100 try-ons, $17.99 for 300 and $47.99 for 1,000 a month. Nobody is charged today, and the current details are always on the [pricing page](/pricing).

To be fair about the trade-off: Tryonclick is new, and it is not in the Shopify App Store yet. Apps like GenLook and Antla have dozens of store reviews, and we do not.

## Five costs that are easy to miss

- **Going over your limit.** One good ad or a holiday sale can double your try-ons. Check whether the app charges for extras or pauses the button.
- **Live video try-on.** It uses up your allowance much faster. On Antla's $19.99 plan, 10 seconds of live try-on counts as 10 try-ons.
- **Removing the app's branding.** This is often only on higher plans. On GenLook it starts at $29.
- **Size help.** A try-on picture shows the look, not the size. Size advice may need a higher plan or a second app. See [what a try-on image can't tell you](/blog/virtual-try-on-vs-fit-what-the-image-cant-tell-you).
- **Poor product photos.** If your photos are dark or cluttered, the pictures will look poor too, and you may need to take new ones.

## How many try-ons will you need?

Nobody can tell you exactly before you test, but this gives a fair first guess:

1. Find your monthly **product page visitors** in your store's analytics.
2. Guess the share who will try something on. Start low, at 3%.
3. Multiply by two, because people who try one item often try another.

A store with 5,000 product page visitors would plan for 5,000 × 3% × 2 = 300 try-ons. The 3% is our assumption, not a measured average, so replace it with your own number after two weeks.

## Will virtual try-on pay for itself?

Divide the monthly cost by the profit you make on one order. That is how many extra orders you need.

- Monthly cost: $30
- Profit on one order, after the product, shipping and fees: $15
- Extra orders needed: 30 ÷ 15 = **2 a month**

Two extra orders is a low bar for a busy shop and a high one for a shop with ten orders a month. Fewer returns can help as well, but do not count on it before you measure. We went through the studies in [does virtual try-on reduce returns](/blog/does-virtual-try-on-reduce-returns).

## How to choose without wasting money

1. **Test quality on a free plan first.** Use your five best sellers and include one hard item, such as a pattern or a long dress.
2. **Estimate your try-ons** with the steps above, then compare prices at that number and not at the starting price.
3. **Ask what happens at the limit,** and whether you can cap your spending.
4. **Ask about shopper photos:** where they go, and how soon they are deleted.
5. **Review after 30 days.** Keep it only if try-on users buy enough to cover the bill.

Our [checklist for Shopify stores](/blog/virtual-try-on-for-shopify-stores) covers the questions that are not about price.

## Common questions

### Is there a free virtual try-on for Shopify?

Yes. GenLook, Icona, AI Frame and TryOn: AI & AR each have a free plan with 10 try-ons or credits a month, and TryPoint has 20. Tryonclick is free during early access. Free plans are good for testing, but a live store will usually pass 10 try-ons quickly.

### Why do apps charge per try-on?

Every picture is made fresh by an AI model on a powerful computer, and the app pays for that each time. That is why unlimited plans are rare.

### Does it cost extra for each product?

Not with AI try-on apps, which work from your normal product photo. Older 3D and AR tools need a 3D model of each product, and that is a separate cost.

You can see what a shopper gets before paying anyone: try an outfit in our [demo store](/demo-store), or [test it on your own photo](/try-on).
`),
  },
  {
    slug: "does-virtual-try-on-reduce-returns",
    title: "Does Virtual Try-On Reduce Returns? What the Studies Really Show",
    excerpt:
      "Many pages promise 25 to 40% fewer returns with virtual try-on. We followed the numbers back to their sources. Here is what holds up, what does not, and how to test it in your own store.",
    category: "For Merchants",
    tags: ["returns", "virtual try-on", "research", "merchants"],
    featuredImage: "/images/blog/try-on-returns.svg",
    featuredImageAlt: "Drawing of a parcel with a return arrow next to a T-shirt and a check mark",
    publishedAt: "2026-12-19",
    focusKeyword: "does virtual try on reduce returns",
    content: md(`
Virtual try-on can reduce returns, but mostly when it helps shoppers choose the right **size**. The best study we found, a set of randomized experiments at a real online retailer, linked virtual fit information to lower return costs. Pictures that only show the look have much weaker evidence behind them, and one study found they can raise hopes too high.

> **The short answer:** expect try-on to help with "it did not look how I expected" returns. Do not expect it to fix "it did not fit" returns unless it comes with real size advice. Treat any promise of 40% fewer returns as a best case, not an average.

We make a try-on tool, [Tryonclick](/business), so we would love to quote a big number here. We do not have our own returns data yet, and we will not pretend we do.

## How big is the returns problem?

- **19.3% of online sales** were expected to be returned in 2025, across all products, according to the [National Retail Federation](https://nrf.com/media-center/press-releases/consumers-expected-to-return-nearly-850-billion-in-merchandise-in-2025).
- **24.4% of online clothing orders** were returned in the US, according to a 2023 [Coresight Research survey](https://coresight.com/research/the-true-cost-of-apparel-returns-alarming-return-rates-require-loss-minimization-solutions/) of 100 clothing brands and retailers. The report was sponsored by a body-scanning company.
- **About 50% of items** ordered from Zalando, the large European fashion store, [are sent back](https://corporate.zalando.com/en/about-us/what-we-do/returns-zalando).

The main reason is fit. In the Coresight survey, 53% named size or fit as the top reason for returns, then color (16%) and damage (10%). This matters for try-on, because a picture of a shirt on you does not measure the shirt.

## What the good evidence says

### Fit information lowered return costs in a real store

Researchers Santiago Gallino and Antonio Moreno ran [randomized field experiments](https://ideas.repec.org/a/inm/ormsom/v20y2018i4p767-787.html) with an online retailer, published in 2018. Some shoppers were shown a virtual fitting tool and others were not, purely by chance.

Shoppers with the tool bought more often and spent more. The store also spent less on returns and on people ordering several sizes of the same item. Because the groups were chosen by chance, the tool itself is the likely cause.

There is one catch. That tool gave **fit information**. It was not an AI photo of the shopper wearing the clothes.

### Zalando saw "up to" 40% in small tests

Zalando reported [up to a 40% reduction in return rates](https://corporate.zalando.com/en/technology/zalando-enhances-its-virtual-fitting-room-enabling-customers-create-3d-avatar-their-body) with its virtual fitting room. This is probably the most quoted number in the field, and the details are usually left out:

- It says "up to", so it is the best result and not the average.
- Zalando itself called the results limited, because the tool was still being tested.
- The tool is a 3D avatar fitting room made to show fit. It is not an AI photo of the shopper.

## What the other evidence says

### Try-on can raise hopes too high

A [2025 study from Erasmus University Rotterdam](http://proceedings.emac-online.org/pdfs/A2025-125566.pdf) combined store data with two lab experiments. Augmented reality try-on could reduce returns **when it showed the size accurately**. When it did not, shoppers expected too much, and the results were mixed.

### A bad experience hurts more

A [2025 study from the University of Göttingen](http://proceedings.emac-online.org/pdfs/A2025-126357.pdf) with 571 people found that when a virtual try-on let shoppers down, they blamed the store more and were less willing to come back.

## The number we could not find

Many try-on websites say McKinsey found **25 to 40% fewer returns**. We tried to trace it. The page given as the source did not mention McKinsey or that number at all, and we could not find an original report. It may exist, but until someone links to it, we would not plan a budget around it.

Be careful with "try-on users return less" as well. Shoppers who use a try-on tool are often more interested buyers to begin with, so comparing them with everyone else does not prove the tool did it.

## Which returns can try-on fix?

| Why the item came back | Can a try-on picture help? | What helps more |
|---|---|---|
| "It did not suit me" | Yes, this is its strongest use | Try-on on the shopper's own photo |
| "The color or style looked different" | Partly | Accurate photos in daylight |
| "Wrong size" or "did not fit" | Very little on its own | A clear size chart and size advice |
| "I ordered two sizes to compare" | Very little on its own | Size advice before checkout |
| "It arrived damaged" or "late" | No | Packing and delivery |

Look at your own return reasons first. If most say "too small" or "too big", start with [a better size chart](/blog/how-to-make-a-size-chart-for-your-clothing-brand), because it costs nothing. If many say "not what I expected", try-on is worth testing.

## How to test it in your own store

You do not need a data team. You need two groups and some patience.

1. **Write down your return rate today,** for each product and each reason.
2. **Pick two similar groups of products,** for example 20 dresses and 20 other dresses at similar prices.
3. **Add try-on to one group only.**
4. **Wait until the return window has closed** on those orders. Checking too early always makes returns look low.
5. **Compare the return rate of all orders in each group,** not only the shoppers who used try-on.

How many orders do you need? To be confident about a drop from 25% to 22%, you need roughly 3,000 orders in each group. With fewer orders, treat the result as a hint. A small shop will learn more by reading its return reasons than by watching the percentage.

## How to get the most from try-on

- **Show size advice next to the picture,** so nobody mistakes a nice image for a good fit. Our guide to [how size recommendation works](/blog/how-size-recommendation-systems-work) compares the options.
- **Say what the picture is.** One line such as "This shows the look, not the exact fit" keeps hopes realistic.
- **Use clear product photos.** A wrong color in the photo becomes a wrong color on the shopper.
- **Test hard items first.** Patterns, long dresses and loose cuts show you quickly where the tool struggles.

This is why Tryonclick can show a size suggestion from [your own size chart](/install) beside the try-on picture. For more ways to bring returns down, see [how to reduce clothing returns](/blog/reducing-returns-fashion-ecommerce).

## Common questions

### How much can virtual try-on reduce returns?

There is no reliable average. Zalando reported up to 40% in small tests with a 3D avatar fitting room. For AI photo try-on, we found no independent study that gives a number.

### Does virtual try-on increase sales?

The evidence is better here. In the 2018 field experiments, shoppers who were offered virtual fit information bought more often and spent more per order.

### Is it worth it if returns do not go down?

It can be. If try-on brings a few extra orders a month, it may pay for itself without changing returns at all. Our [cost guide](/blog/how-much-does-virtual-try-on-cost) shows how to work that out.

Want to judge the quality yourself? Open a product in our [demo store](/demo-store) and try it on your own photo.
`),
  },
];
