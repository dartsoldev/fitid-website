import { md } from "./markdown-lite";
import type { SeedPost } from "./types";

/**
 * Articles about virtual try-on, for clothing stores and for shoppers.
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
  {
    slug: "average-ecommerce-return-rate",
    title: "Average Ecommerce Return Rate by Category, With Sources",
    excerpt:
      "Return rates for clothing, shoes, electronics, beauty and more, each with its source. Plus why one site says 14% and another says 31%, and which one to compare your store with.",
    category: "For Merchants",
    tags: ["returns", "return rate", "research", "merchants"],
    featuredImage: "/images/blog/average-return-rate.svg",
    featuredImageAlt: "Drawing of a bar chart with a T-shirt above the tallest bar and a return arrow",
    publishedAt: "2026-12-31",
    focusKeyword: "average ecommerce return rate",
    content: md(`
The average ecommerce return rate in the US is about **19.3% of online sales**, according to the [National Retail Federation](https://nrf.com/media-center/press-releases/consumers-expected-to-return-nearly-850-billion-in-merchandise-in-2025) (NRF). That is its estimate for 2025, and we did not find a newer full-year number from them. Clothing is the category people send back most. Home goods and beauty come back far less.

> **The short answer:** for a US clothing store, published averages run from about 14% to 31%. The gap is that wide because each source counts returns in a different way. Compare your store only with a number that is counted the way you count.

We read every number below at its source on December 31, 2026. We make [Tryonclick](/business), a try-on tool for clothing stores, so returns matter to us. None of these numbers are ours.

## Average return rate by category

Two sources publish a rate for many categories. They do not agree, and that is useful to know.

| Category | ECDB, worldwide | Loop, Shopify stores |
|---|---|---|
| Clothing | 24.2% | 14.5% |
| Swimwear | Not listed | 21.6% |
| Shoes | 16.0% | 15.9% |
| Underwear | Not listed | 13.4% |
| Bags and accessories | 12.9% | 7.4% |
| Jewelry | Not listed | 9.8% |
| Electronics | 9.0% | 13.3% |
| Beauty and care | 5.6% | 3.4% |
| Furniture and home | 5.2% | 1.8% |
| DIY | 9.4% | Not listed |
| Groceries | 6.7% | Not listed |
| Hobby and leisure | 4.5% | Not listed |

**Where they come from:**

- [ECDB](https://ecdb.com/blog/e-commerce-return-rate-by-category/5252) is a company that sells online shopping data. It published these in September 2026. The article does not say exactly how a return is counted.
- [Loop](https://info.loopreturns.com/hubfs/2024%20Winter%20Benchmark%20Report.pdf) is a returns app for Shopify. It used 22 million returns from more than 4,000 stores, from January to October 2024. It counts the **dollar value** sent back, then adjusts it for returns made outside its app.

Loop's stores all use a returns app, so they may not look like a small new shop.

## Average return rate for online clothing stores

| Who | Return rate | What is counted |
|---|---|---|
| [Loop](https://info.loopreturns.com/hubfs/2024%20Winter%20Benchmark%20Report.pdf), 2024 | 14.5% | Dollar value, Shopify stores |
| [Coresight Research](https://coresight.com/research/the-true-cost-of-apparel-returns-alarming-return-rates-require-loss-minimization-solutions/), 2023 | 24.4% | Orders, from a survey of 100 US brands and retailers |
| [ECDB](https://ecdb.com/blog/e-commerce-return-rate-by-category/5252), 2026 | 31.2% | Orders, US shoppers |
| [Zalando](https://corporate.zalando.com/en/about-us/what-we-do/returns-zalando) | About 50% | Items, one large store in Europe |

The Coresight report was paid for by a body-scanning company, so keep that in mind.

### Which clothes come back most?

In the Coresight survey, stores said pants, shirts, dresses and jackets come back more often than suits, skirts and underwear. In Loop's data, swimwear had the highest rate of all.

You may see "dresses 38%, basics 12%" on other websites. We followed that one back, and the page does not name the study behind it. We would not plan with it.

## Why do the numbers disagree so much?

Because "return rate" can mean three different things. Here is one example store.

It sells 100 orders. Each order has two items at $50 each. Then 30 customers send back one item.

| How you count | The sum | Return rate |
|---|---|---|
| By order | 30 of 100 orders | 30% |
| By item | 30 of 200 items | 15% |
| By dollar value | $1,500 of $10,000 | 15% |

It is the same store in the same month, and one number is double the other. This is probably part of the reason why Loop's clothing rate is so much lower than ECDB's US one.

### Share of shoppers is not a return rate

Some articles mix in a fourth number: how many **people** returned something in the past year. ECDB publishes [that as well](https://ecdb.com/blog/behind-every-return-how-demographics-and-categories-shape-online-returns/5278), for US shoppers.

| Category | Buyers who sent something back in 12 months |
|---|---|
| Fashion | 34.8% |
| Groceries | 28.4% |
| Beauty and care | 24.7% |
| Electronics | 23.5% |
| Furniture and home | 16.5% |
| Hobby and leisure | 13.0% |
| DIY | 6.8% |

These are usually higher than the rates above. A person who buys ten things and returns one counts as a "yes" here. If a page says 23% of electronics are returned, check whether it means people or products.

### A mix-up to watch for

We saw Loop's clothing return rate quoted as 23.2%. In Loop's report, 23.2% is the share of return money that stores **kept** through exchanges and store credit. The return rate in the same report is 14.5%.

## What is a good return rate?

There is no single good number. Your own number last season is a better guide than any average. Three questions help more:

1. **Is it going down?** Compare the same season each year, because holiday orders behave differently.
2. **Which products are far above your own average?** A few items often cause a big part of the problem.
3. **What does a return cost you?** A 25% rate on $200 dresses is a different problem from 25% on $20 T-shirts.

Our free [return rate calculator](/tools/return-rate-calculator) gives you your rate and the monthly cost in about a minute.

## How to compare your store fairly

1. **Pick one way to count and keep it.** By order is the easiest for a small store.
2. **Use a month that is finished.** If customers have 30 days to return, wait until those days have passed.
3. **Split it by product type.** Shoes and T-shirts should not share one average.
4. **Write down the reason for each return.** The rate tells you how big the problem is. The reason tells you what to fix.

## What brings the rate down?

In the Coresight survey, 53% of clothing companies named size or fit as the top reason for returns. Color came next with 16%, then damage with 10%. So work in this order:

- **Size first.** Add a clear chart to every product page. You can make one with our free [size chart generator](/tools/size-chart-generator).
- **Then the look.** Use true-color photos, and let shoppers [see the clothes on themselves](/virtual-try-on-software) before they buy.
- **Then packing and delivery,** for items that arrive damaged.

A try-on picture shows the look, not the exact fit. We checked the studies in [does virtual try-on reduce returns?](/blog/does-virtual-try-on-reduce-returns), and the evidence is mixed. For the full list of steps, see [how to reduce clothing returns](/blog/reducing-returns-fashion-ecommerce).

## Common questions

### What is the average return rate for online shopping?

About 19.3% of online sales in the US, by the NRF's estimate for 2025. For all shopping, online and in stores together, it is 15.8%.

### What is the average return rate for clothing?

Between about 14% of dollar value and 31% of orders in the US, depending on the source and how it counts. A survey of 100 US clothing companies in 2023 put it at 24.4% of orders.

### Which products are returned least?

Home goods had the lowest rate in Loop's data, at 1.8%. Hobby and leisure had the lowest in ECDB's, at 4.5%.

### Is a 30% return rate bad for a clothing store?

Not always. Counted by order, it is close to ECDB's 31.2% average for US clothing. Counted by dollar value, it is about double Loop's 14.5%. Check how you count first.

### How do I work out my return rate?

Divide returned orders by all orders, then multiply by 100. If 45 of 300 orders came back, your rate is 15%.

Want to help shoppers see the look before they buy? Try it yourself in our [demo store](/demo-store), then [add it to your store](/add-to-store) free during early access.
`),
  },
  {
    slug: "best-size-chart-app-for-shopify",
    title: "Best Size Chart App for Shopify: 6 Compared by Real Cost",
    excerpt:
      "Kiwi, MP, BF, Jotly and two smaller apps, compared by what 3, 10 and unlimited size charts really cost. Plus the free way to do it with no app, and what to do if ESC stopped working.",
    category: "For Merchants",
    tags: ["size chart", "Shopify", "price comparison", "merchants"],
    featuredImage: "/images/blog/best-size-chart-apps.svg",
    featuredImageAlt: "Drawing of a size chart with one row marked in blue, next to a T-shirt with a measuring line across the chest",
    publishedAt: "2026-12-31",
    focusKeyword: "best size chart app for shopify",
    content: md(`
The best size chart app for Shopify depends on how many charts you need. For up to 10 charts, **BF Size Chart** costs the least of the well-reviewed apps, at $2.99 a month. For unlimited charts, **Jotly** is the cheapest of them at $6.99. If you also want the app to suggest a size, start with **MP Size Chart**, which lists size suggestions on its free plan.

> **The short answer:** if you need three charts or fewer, pay nothing. Four of these apps have a free plan with three charts and at least 80 reviews. Many Shopify stores do not need an app at all, and we show that way below.

Everything here comes from each app's own Shopify App Store page, read on December 31, 2026. We compared the listings. We did **not** install and test the apps. We make [Tryonclick](/business), a try-on tool for clothing stores. It is not a size chart app, so it is not in the ranking.

## 6 Shopify size chart apps compared

| App | Rating | Free plan | In the store since |
|---|---|---|---|
| [Kiwi Size Chart](https://apps.shopify.com/kiwi-sizing) | 4.7 (1,257) | 3 charts, with Kiwi's mark | 2018 |
| [MP Size Chart](https://apps.shopify.com/avada-size-chart) | 5.0 (871) | 3 charts | 2020 |
| [BF Size Chart](https://apps.shopify.com/best-fit-size-charts-size-guides) | 4.7 (134) | 3 charts, no mark | 2018 |
| [Jotly](https://apps.shopify.com/size-chart-guide-by-jotly) | 5.0 (86) | 3 charts, no mark | 2024 |
| [Image Size Chart Advanced](https://apps.shopify.com/image-size-chart) | 5.0 (6) | 7-day trial only | 2020 |
| [Storely](https://apps.shopify.com/storely-size) | 5.0 (2) | 3 charts, with Storely's mark | 2026 |

MP, BF and Jotly also carry Shopify's "Built for Shopify" badge. Shopify gives it to apps that meet its own standards for speed and design.

## What each app really costs

The free plans look the same. The difference starts at your fourth chart.

| App | Up to 10 charts | Up to 20 charts | Unlimited charts |
|---|---|---|---|
| BF Size Chart | $2.99 | $5.99 | $11.99 |
| Jotly | $6.99 | $6.99 | $6.99 |
| MP Size Chart | $6.95 | $12.95 | $12.95 |
| Kiwi Size Chart | $7.99 | $14.99 + order fee | $26.99 + order fee |
| Storely | $12.99 | $12.99 | $12.99 |

These are monthly prices in US dollars. Image Size Chart Advanced has one plan at $1.99 a month. It shows a picture of your chart, and its page does not give a limit.

### Watch the order fee on Kiwi

Kiwi's two bigger plans add a fee that grows with your orders. These totals are from [Kiwi's price page](https://www.kiwisizing.com/pricing):

| Your orders in a month | Plus plan, total | Ultimate plan, total |
|---|---|---|
| Under 100 | $14.99 | $26.99 |
| 100 to 500 | $19.99 | $36.99 |
| 500 to 2,000 | $34.99 | $66.99 |
| 2,000 to 6,000 | $74.99 | $146.99 |

The first month has no order fee, so your second bill can be higher than your first. The $7.99 plan has no order fee.

## The best app for each kind of store

### BF Size Chart: the lowest price for a few charts

BF gives you three charts free with no mark on them. Then it is $2.99 for up to 10 and $5.99 for up to 100. Charts switch between inches and centimeters.

- **Good for:** a small clothing store that only needs clear tables.
- **Check first:** its page does not mention size suggestions.

### Jotly: the lowest price for many charts

Jotly's first paid plan already has unlimited charts. The free plan has 123 templates and lets you add videos and pictures.

- **Good for:** stores with many brands or product types.
- **Check first:** translated charts start on the $12.99 plan. Its page does not mention size suggestions either.

### MP Size Chart: charts and size suggestions together

MP lists AI size suggestions on every plan, including the free one. It works in 20 languages and can also make a full size guide page. You may know it by an older name, because the web address still says Avada.

- **Good for:** stores that want a chart now and size help as well.
- **Check first:** how many suggestions you get. The listing says up to 800 on the $6.95 plan and 2,000 on the $12.95 plan. It gives no number for the free plan.

### Kiwi: the most reviews

Kiwi has the longest list of reviews by far. It imports charts from pictures and spreadsheets, and its size recommender starts on the $14.99 plan.

- **Good for:** stores that want an app used by many others, with under 100 orders a month.
- **Check first:** the order fee above. In December 2026, two long-time customers wrote in [its reviews](https://apps.shopify.com/kiwi-sizing/reviews) that their old yearly plan had ended and the new price was much higher. Kiwi replied that it should have explained the change more clearly.

### Image Size Chart Advanced and Storely

**Image Size Chart Advanced** is for you if your chart is already a picture. But text in a picture is hard to read on a phone, and Google cannot read it as well as a real table.

**Storely** is new, with two reviews. Its $19.99 plan suggests a size to each shopper, with 3,000 suggestions a month included.

## Did ESC Size Charts stop working?

[ESC Size Charts](https://apps.shopify.com/sizeguide) has been in the App Store since 2016, and it was still listed when we checked. But between June and October 2026, five store owners wrote in [its reviews](https://apps.shopify.com/sizeguide/reviews?sort_by=newest) that it had stopped working or that support did not answer. We cannot say what happened. If you use it, do this today:

1. **Open one product page on your phone** and check that the chart still shows.
2. **Save your charts.** Copy each table into a spreadsheet, or take a clear picture of it.
3. **Move to another app or to the free way below.** Kiwi and MP both say they move charts from another app for free.
4. **Remove the old app** only after the new chart is live.

## How to add a size chart to Shopify without an app

Shopify's free Dawn theme has a "Pop-up" block for product pages. It adds a small link, and the link opens any page you choose. Many other themes have something close to it.

1. **Make your chart.** Our free [size chart generator](/tools/size-chart-generator) makes one in inches and centimeters. Copy the HTML.
2. **Create a page** called "Size guide" in your Shopify admin. Switch the text box to its HTML view, paste, and save.
3. **Open the theme editor** and go to your product page.
4. **Add a block** in the product information part and choose **Pop-up**.
5. **Write the link text,** such as "Size guide", then pick your page and save.
6. **Check it on your phone.**

**Do you need a different chart for each product?** Shopify lets you connect that block to a page [saved on each product](https://shopify.dev/docs/storefronts/themes/architecture/settings/dynamic-sources), using a custom field called a metafield. It takes longer to set up, but it costs nothing. If that sounds like too much work, this is the moment when an app is worth a few dollars.

## Do you need an app or not?

| Your store | What to do |
|---|---|
| One size chart for everything | No app. Use a page and the Pop-up block |
| 2 or 3 charts | A free plan from BF or Jotly |
| 4 to 10 charts | BF at $2.99 |
| More than 10 charts | BF at $5.99 or Jotly at $6.99 |
| Shoppers often ask "what size am I?" | MP, or a tool that suggests a size |

## A size chart is only half the answer

A chart helps shoppers who know their measurements. Many do not. Size or fit is also the top reason for clothing returns: 53% of US clothing companies said so in a [2023 survey](https://coresight.com/research/the-true-cost-of-apparel-returns-alarming-return-rates-require-loss-minimization-solutions/), which was sponsored by a body-scanning company.

Two things help after the chart is in place:

- **Correct numbers.** The best app cannot fix a bad chart. Our guide on [how to make a size chart](/blog/how-to-make-a-size-chart-for-your-clothing-brand) shows how to measure your samples.
- **A suggestion and a picture.** Tryonclick asks the shopper a few short questions, suggests a size from your own chart and shows the clothes on their photo. You can keep any size chart app next to it. It is free for stores during early access, and you add it with [one line of code](/install).

Size advice is an estimate, so keep the chart on the page as well. You can check what wrong sizes cost you with our [return rate calculator](/tools/return-rate-calculator).

## Common questions

### What is the best free size chart app for Shopify?

BF and Jotly both give you three charts with no mark on them. MP also gives you three and lists size suggestions. Kiwi's free plan has three charts too, but shows Kiwi's mark.

### Does Shopify have a built-in size chart?

There is no ready-made size chart. But you can show a size guide page in a pop-up with the free Dawn theme, without an app.

### Which size chart app is the cheapest?

Of the apps with at least 80 reviews, BF is the cheapest for up to 100 charts, and Jotly is the cheapest for unlimited charts. Some new apps cost less, but have no reviews yet.

### Can I change to another size chart app later?

Yes. Keep your charts in a spreadsheet, so you never depend on one app. Kiwi and MP both offer to move your charts for free.

### Will a size chart app slow down my store?

It can, because every app adds something to your page. Test a product page before and after with Google's free [PageSpeed Insights](https://pagespeed.web.dev/).

Want to see size advice and try-on together? Open our [demo store](/demo-store) and pick any product.
`),
  },
  {
    slug: "virtual-try-on-clothes-no-sign-up",
    title: "Virtual Try-On With No Sign Up: How to Try Clothes on Free",
    excerpt:
      "Which tools let you try clothes on your own photo without an account, what each one gives you for free, and how to get a good picture on the first try.",
    category: "Virtual Try-On",
    tags: ["virtual try-on", "free tools", "shoppers", "privacy"],
    featuredImage: "/images/blog/try-on-no-sign-up.svg",
    featuredImageAlt: "Drawing of a crossed-out sign-up form next to a picture of a person wearing a blue T-shirt",
    publishedAt: "2026-12-20",
    focusKeyword: "virtual try on clothes no sign up",
    content: md(`
Yes, you can do a virtual try on of clothes with no sign up. Open a tool that allows guests, add a photo of yourself, add a photo of the clothing, and wait for the picture. Tryonclick, Magic Hour, Krea, Appointo and WaveSpeed all say you can start without an account. Google's try-on needs you to be signed in.

> **The short answer:** for a quick test on a phone, use any guest tool in the table below. For the most privacy, use one that runs on your own computer. If you want help with the size too, pick a tool that gives size advice, because a picture cannot tell you whether clothes fit.

We make one of these tools, [Tryonclick](/try-on), and it does not have the biggest free allowance here. The facts about the others come from their own pages, read on 20 December 2026. We have not tested their picture quality, so we do not rank it.

## Free try-on tools that need no account

| Tool | Free without an account | Watermark | What it says about your photo |
|---|---|---|---|
| [Tryonclick](/try-on) | 2 try-ons | Small tryonclick.com mark | Removed within 7 days |
| [Magic Hour](https://magichour.ai/products/virtual-try-on) | 3 a day, shared by people on the same network | None | No time given on that page |
| [Krea](https://www.krea.ai/apps/edit/change-clothes) | Says unlimited | Not stated | Not stated on that page |
| [Appointo](https://www.appointo.me/ai-tools/ai-clothes-changer) | Says free, no limit given | None | Says photos are not saved |
| [WaveSpeed Local](https://wavespeed.ai/free-tools/local-virtual-try-on) | No daily limit | None | Never leaves your computer |

All five let you use your own photo and your own picture of the clothing. Free limits change often, so check the page before you rely on one.

**WaveSpeed Local works differently.** It makes the picture on your own computer. It does not work on phones or tablets, it needs a graphics card with about 4 GB of memory, and the first run downloads about 740 MB.

## Well-known tools that do ask for an account

- **Google Shopping.** The "Try it on" button is free, but [Google's help page](https://support.google.com/googleshopping/answer/16253678?hl=en) says you must be logged in, be at least 18, have Search Services History turned on, and be in one of 18 listed countries. The US is on the list.
- **Try-on in Chrome.** You must be [signed into Chrome](https://support.google.com/chrome/answer/18507944?hl=en) and be 18 or older. School and work accounts do not qualify.
- **Fotor.** Its [try-on page](https://www.fotor.com/features/virtual-try-on-clothes/) gives free credits when you sign up.

If you already use a Google account, Google's tool is a good choice for clothes listed on Google Shopping. The tools in the first table suit you better when the item is from a small shop or a screenshot.

## How to try clothes on free, step by step

This is how it works on Tryonclick. Other guest tools are similar.

1. **Open the** [try-on page](/try-on). There is nothing to install.
2. **Add a photo of yourself.** You can take a new one or choose one from your phone.
3. **Add a photo of the clothing.** Save the product picture from the store, or take a screenshot and crop it to the item.
4. **Press the button and wait.** The picture is usually ready in under a minute.
5. **Save the picture if you like it.** It is removed within 7 days.

You can do this twice without an account. After that, signing in with Google gives you 10 more free try-ons, and no card is needed. Pictures made while signed in have no mark on them.

No clothing photo ready? Pick something from our [demo store](/demo-store), or start with one of the [sample dresses](/virtual-try-on-dresses).

## Make your free tries count

With only two or three free pictures, the photo matters more than the tool.

- **Stand facing the camera,** with your arms slightly away from your sides.
- **Show enough of your body.** For a top, go from your head to your hips. For pants or a dress, show your whole body down to the shoes.
- **Use daylight or a bright room.** Dark and blurry photos give poor results.
- **Wear something close to your body.** A big coat or hoodie hides your shape, so the tool has to guess it.
- **Choose a clear clothing photo.** One item, seen from the front, with nothing covering it.
- **Start with the item you are least sure about.** Do not spend a free try on a plain T-shirt you already know suits you.

## Is it safe to upload your photo without an account?

No account means the tool does not ask for your name or email. It does **not** mean the tool gets no data. Unless it runs on your own device, your photo is still sent to a server.

Look for three answers before you upload:

1. **How long is the photo kept?** A number of days is better than "we respect your privacy".
2. **Is it used to train AI?**
3. **Who else can see it?** Check whether your pictures go in a public gallery.

Here are our own answers. Tryonclick removes photos within 7 days and does not use them to train AI. We do not show your picture to anyone unless you share it. To save you time, our try-on page may send your photo and the clothing to our server as soon as you have added both, before you press the button. The details are in our [privacy policy](/privacy).

With any tool, use only your own photo, or one you have permission to use. Our guide to [photo safety in virtual try-on](/blog/virtual-try-on-privacy-body-photos) has the full list of questions.

## What a free try-on can't tell you

A try-on picture answers "does this style suit me?" It does not answer "will this size fit me?" The AI has not measured you or the clothing, so a medium and a large can look the same in the picture.

Before you buy:

- [Measure yourself](/blog/how-to-measure-yourself-for-clothes) once and save the numbers.
- Compare them with the store's own [size chart](/blog/how-to-read-a-size-chart).
- Or answer a few quick questions on our [size page](/size-recommendation) to get a suggestion.

Small details can also be wrong, such as printed text, buttons and the exact color. Trust the store's product photos for those. See [is virtual try-on accurate](/blog/virtual-try-on-vs-fit-what-the-image-cant-tell-you) for more examples.

## Common questions

### Can I try on clothes virtually for free without an app?

Yes. Every tool in the first table runs in a web browser, so there is no app to install. Only WaveSpeed Local says it does not work on phones and tablets.

### Why do most try-on sites ask you to sign up?

Each picture is made on a powerful computer, and the site pays for it. An account lets the site count how many you have used. It also gives the site your email address for marketing.

### Can I use a screenshot of clothes from any store?

Usually, yes. Crop it so only the clothing shows, and avoid pictures with text or other items on top.

### Is there a free try-on with no watermark and no sign up?

Magic Hour, Appointo and WaveSpeed Local say their guest pictures have no watermark. Tryonclick adds a small mark to guest pictures and none once you sign in.

Ready to see it on yourself? [Try your first outfit now](/try-on). Your first two pictures are free, with no account.
`),
  },
  {
    slug: "google-doppl-alternative",
    title: "Google Doppl Alternatives for Trying On Clothes (2026)",
    excerpt:
      "Google closed the Doppl app on April 30, 2026. Here is what replaces it, sorted by what you used it for: screenshots, videos, a phone app or shopping on Google.",
    category: "Virtual Try-On",
    tags: ["Google Doppl", "virtual try-on", "apps", "shoppers"],
    featuredImage: "/images/blog/google-doppl-alternative.svg",
    featuredImageAlt: "Drawing of a closed phone app with an arrow to a new phone that shows a person in a blue T-shirt",
    publishedAt: "2026-12-24",
    focusKeyword: "google doppl alternative",
    content: md(`
The best Google Doppl alternative depends on what you used Doppl for. To try on clothes you find while shopping on Google, use Google's own "Try it on" button. To try on any outfit from a photo or screenshot, use a web tool such as Tryonclick, Magic Hour or Krea. If you want an app or a short video, look at the phone apps below.

> **The short answer:** Doppl is gone. Google closed the app on April 30, 2026. No single tool copies all of it, so pick the one that does the part you miss.

We make one of these tools, [Tryonclick](/try-on), so keep that in mind. Facts about the others come from their own websites and App Store pages, read between December 20 and 24, 2026. We have not compared their picture quality, so this is not a ranking.

## What happened to Google Doppl?

Google launched [Doppl in June 2025](https://blog.google/innovation-and-ai/models-and-research/google-labs/doppl/) as a test app for iPhone and Android in the US. You added a photo of yourself, then a photo or screenshot of an outfit. Doppl made a picture of you wearing it and could turn it into a short video.

In March 2026, [Google Labs announced on X](https://x.com/GoogleLabs/status/2036188820128071786) that the app would shut down. The closing date was [April 30, 2026](https://jetstream.blog/en/google-doppl-shut-down-end-of-april-2026/). Google said its try-on would continue on product listings and image results across Google.

So if you see an app called Doppl in a store today, it is not a working Google app. Check who made it before you give it a photo.

## Doppl alternatives compared

| Tool | Where it runs | Any clothing photo or screenshot? | Free to start |
|---|---|---|---|
| [Google "Try it on"](https://support.google.com/googleshopping/answer/16253678?hl=en) | Google Search and Shopping | No, only items with the button | Yes, needs a Google account |
| [Tryonclick](/try-on) | Web browser | Yes | 2 try-ons, no account |
| [Magic Hour](https://magichour.ai/products/virtual-try-on) | Web browser | Yes | 3 a day, no account |
| [Krea](https://www.krea.ai/apps/edit/change-clothes) | Web browser | Yes | Says free, no account |
| [FitRoom](https://apps.apple.com/us/app/fitroom-virtual-tryon-clothes/id6739701827) | iPhone, Android, web | Yes | Free download, paid plans |
| [My Fitting Room](https://apps.apple.com/us/app/my-fitting-room/id6743954773) | iPhone | Yes | Free download, paid plans |
| [TryAnyOutfit](https://apps.apple.com/us/app/tryanyoutfit-virtual-try-on/id6762193744) | iPhone | Yes, you can import clothes | Free download, paid credits |

## Pick by what you used Doppl for

### "I took screenshots of outfits and tried them on"

This was Doppl's best trick, and Google's own replacement does not do it. The "Try it on" button only works on items that have it.

Use a tool that accepts any clothing picture. With [Tryonclick](/try-on), you add your photo, then the screenshot, and the picture is usually ready in under a minute. There is nothing to install. Your first 2 are free with no account, and signing in with Google gives you 10 more.

Magic Hour and Krea also work this way. We compared their free limits and watermarks in [virtual try-on with no sign up](/blog/virtual-try-on-clothes-no-sign-up).

### "I shopped for clothes on Google"

Stay with Google. Its help page says you can try on **tops, bottoms and dresses** in 18 countries, including the US. You must be signed in, be at least 18, and have Search Services History turned on.

It does not support underwear, swimwear or accessories, and sponsored products do not have the button.

### "I liked the moving video"

Most web tools make a still picture, and Tryonclick does too. We do not make videos.

TryAnyOutfit's App Store page says it can turn a try-on into a 5-second video. Remember that a video looks more real, but the movement is invented by AI. It does not show how the fabric really moves.

### "I want an app on my phone"

FitRoom is on both iPhone and Android. My Fitting Room and TryAnyOutfit are on iPhone.

Read the price before you start a trial. The App Store lists FitRoom at $4.99 a week or $29.99 to $39.99 a year, and My Fitting Room at $9.99 a week or up to $59.99 a year. A weekly plan sounds small, but $4.99 a week is about **$260 a year**. If you only try on a few things a month, a web tool may cost you much less.

### "I run a store and shoppers used Doppl"

Doppl never had a tool for stores. If you sell clothes online, you can put try-on on your own product pages instead. See [virtual dressing room for online stores](/virtual-dressing-room).

## How to move from Doppl in two minutes

1. **Find your full-length photo.** The one you used in Doppl will probably work well. Good light, plain background, arms a little away from your body.
2. **Find an outfit screenshot.** Crop it so only one outfit shows, with no text on top.
3. **Test one hard item.** A pattern or a long dress shows you quickly how good a tool is.
4. **Use the same two photos in two tools** and compare. Look at the face, the hands and the edges of the clothing.
5. **Save the pictures you like.** Doppl's end is a good reminder: do not leave your only copy in an app.

## Check these before you upload a photo

- **How long is your photo kept?** Tryonclick removes photos within 7 days. Google saves your photo so you can use it again, and you can delete it at any time.
- **Is it used to train AI?** We do not use yours for that. If a tool does not say, assume you do not know.
- **Is there a real company behind it?** Look for a name, a privacy page and a way to contact them.
- **Whose photo is it?** Use only your own, or one you have permission to use.

There is a longer list in our guide to [photo safety in virtual try-on](/blog/virtual-try-on-privacy-body-photos).

## What none of them can do

Doppl did not know your size, and neither does any picture made from a photo. A medium and an extra large can look the same on screen. Google says this too: its image does not guarantee the fit.

Use the picture to decide if you like the style. Then compare your measurements with the store's size chart, or answer a few questions on our [size page](/size-recommendation). More on this in [is virtual try-on accurate](/blog/virtual-try-on-vs-fit-what-the-image-cant-tell-you).

## Common questions

### Is Google Doppl still available?

No. Google shut the app down on April 30, 2026. Google's try-on now lives in Google Search and Google Shopping.

### Can I get my old Doppl looks back?

We found no way to do it. Google asked people to download their looks before the app closed, and the help page about that now opens Google's general help page. Check your phone's photo gallery, because saved pictures may still be there.

### What is the closest free alternative to Doppl?

For trying on screenshots, the closest are web tools that take any clothing photo, such as Tryonclick, Magic Hour and Krea. For shopping, it is Google's "Try it on" button.

### Does any Doppl alternative work outside the US?

Yes. Google's try-on works in 18 countries. Tryonclick runs in a web browser, so there is no app store or country list.

Have a screenshot ready? [Try it on now](/try-on). Your first two pictures are free, with no account.
`),
  },
  {
    slug: "how-to-try-on-clothes-with-google",
    title: "How to Try On Clothes With Google: Step by Step",
    excerpt:
      "Google can show clothes on your own photo, for free. Here are the exact steps in Search and in Chrome, the settings you need, and what to do when the button is missing.",
    category: "Virtual Try-On",
    tags: ["Google try-on", "virtual try-on", "shoppers", "how to"],
    featuredImage: "/images/blog/google-try-on.svg",
    featuredImageAlt: "Drawing of a search page with a T-shirt and a button, and an arrow to a person wearing the same T-shirt",
    publishedAt: "2026-12-26",
    focusKeyword: "how to try on clothes with google",
    content: md(`
To try on clothes with Google, sign in to your Google account and search for a top, bottom or dress. Open a product, click **Try it on**, and add a photo of yourself. Google then makes a picture of you wearing the item, and you can save or share it.

> **The short answer:** search, open a product, click "Try it on", add your photo. No button? The item is an ad, the product type is not supported, or a setting in your account is off. The fixes are below.

We make our own try-on tool, [Tryonclick](/try-on), so you know where we stand. The steps here come from Google's help pages and blog, read on December 26, 2026. Google says its settings are changing, so a name on your screen may be a little different.

## Three ways to try on clothes with Google

| | Search, Shopping and Images | Selfie try-on | Chrome |
|---|---|---|---|
| Best for | Clothes you find on Google | No full-length photo | Clothes on a store's own website |
| Photo | Full body | Selfie | Full body |
| Where | 18 countries | US only | Not every region or store |
| Where to start | "Try it on" on a product | g.co/shop/tryon | Gemini icon, or right-click the picture |

## Before you start

Google's [help page](https://support.google.com/googleshopping/answer/16253678?hl=en) asks for all of these:

- You are **signed in** to your Google account.
- You are **18 or older**.
- **Search Services History** and **Search Services Personalization** are turned on in your account.
- You are in a **supported country**: Argentina, Australia, Brazil, Canada, Chile, Colombia, Hong Kong, India, Indonesia, Japan, Malaysia, Mexico, New Zealand, Philippines, Singapore, South Korea, the UK or the US.

These history settings let Google save and use your search activity. If you do not want that, Google's try-on is not for you, and a tool that needs no account is a better choice.

## How to try on clothes in Google Search

1. **Search for one item.** Be exact: "green linen shirt" works better than "summer clothes".
2. **Click a product or its picture.** Skip the ones marked "Sponsored", because ads do not have the button.
3. **Click "Try it on".** If you do not see it, that item cannot be tried on. Pick another one.
4. **Add your photo.** Google saves it, so you do this only once.
5. **Look at the result, then save or share it.** Your past pictures are in the "Recently tried" row at the bottom.

The same steps work in Google Shopping and Google Images, on a phone or a computer.

### What you can try on

Google's help page lists **tops, bottoms and dresses**. It says no to underwear, swimwear and accessories.

Shoes are less clear. [Google's own guide](https://blog.google/products-and-platforms/products/shopping/how-to-use-google-shopping-try-it-on/) says you can try them on, but the help page does not list them. Look for the button on the shoe you want.

## How to use a selfie instead (US only)

No full-length photo? In the US, [Google can build one from a selfie](https://blog.google/products-and-platforms/products/shopping/studio-quality-digital-try-on/).

1. Go to **g.co/shop/tryon** and sign in.
2. Upload a selfie.
3. Choose your usual clothing size.
4. Pick the picture that looks most like you. It becomes your default try-on photo.

Remember that AI made the body in this picture. It is a guess from your face and the size you chose. A real full-length photo tells you more about how an outfit suits you.

## How to try on clothes in Chrome

This one works on the websites of some stores, not only on Google. [Google's Chrome help](https://support.google.com/chrome/answer/18507944) gives these steps for a computer:

1. Update Chrome and sign in to it.
2. Open a clothing item on a store's website. You must be on the page of one product.
3. Click the **Gemini icon with "Try it on"** in the address bar. You can also right-click the product picture and choose "Try it on".
4. Add a full-body photo if Chrome asks for one.

Chrome needs two more settings than Search: **Web & App Activity** and **Make Search and Browsing Better**. It does not work with a work or school account.

## Which photo works best

**Do this**

- Show your whole body, from head to toe.
- Stand straight, with your hands out of your pockets.
- Wear clothes that fit closely. A big hoodie hides your shape, and the result suffers.
- Use good light and a plain background.

**Avoid this**

- Other people in the photo
- Sitting or crouching
- A phone held too close, or a photo taken from far away
- Photos of children, which Google does not want uploaded

## "Try it on" is not showing? Check these

Go down the list in order. The first ones are the quickest to check.

1. **Is it an ad?** "Sponsored" products never have the button.
2. **Is it a top, bottom or dress?** Other types may not work.
3. **Are you signed in** to the right account? A work or school account does not work in Chrome.
4. **Are the history settings on?** See "Before you start" above.
5. **Are you in one of the 18 countries?**
6. **Try a different item.** Many products do not have it, even from the same store.

**Is the photo refused?** Use a brighter, sharper photo that shows your whole body. **Does the picture look wrong?** In Chrome, open the menu at the top right of the picture and choose "Regenerate". In Search, try a different photo or item.

## How to delete your photo from Google

Google keeps your photo until you remove it.

- **In Search:** click the camera icon at the top right of the try-on screen, then **Delete original photo**. Delete finished pictures from the "Recently tried" row.
- **For Chrome:** open google.com/saves, then **All Saves**, then **Try on photos**. Remove the photo there.

Google says it does not use your Search try-on photo to train AI and does not share it with other companies. It also says that people may review some results to check quality, with your account details removed.

## What Google's try-on cannot do

**It does not know your size.** Google says the picture does not guarantee the fit. A medium and a large can look the same on screen, so check the store's [size chart](/blog/how-to-read-a-size-chart) before you order.

**It cannot use your own screenshot.** In Search, you can only try on products that have the button. An outfit from Instagram or a small shop may not be there.

## Try on clothes Google does not support

If the button is missing, use a tool that accepts any clothing picture:

1. Take a screenshot of the item, or save its picture.
2. Open [Tryonclick](/try-on) in your browser.
3. Add your photo and the clothing picture.

The result is usually ready in under a minute. Your first 2 are free with no account, and signing in with Google gives you 10 more. Your photos are removed within 7 days. The free pictures without an account have a small tryonclick.com mark.

We are not the only choice. See [free tools with no sign up](/blog/virtual-try-on-clothes-no-sign-up), or [what replaced Google Doppl](/blog/google-doppl-alternative) if you came from that app.

## Common questions

### Is Google's virtual try-on free?

Yes. We found no price on Google's pages. They do not say if there is a daily limit.

### Can I try on clothes with Google on my phone?

Yes. Sign in to Google in your phone's browser and follow the Search steps. Google's Chrome steps are written for a computer.

### Can I use a photo of someone else?

Only with their permission, says Google. Do not upload photos of children.

### Is it the same as Google Doppl?

No. Doppl was a separate test app, and Google closed it on April 30, 2026. The "Try it on" button is part of Google Search and Shopping.

### Will the clothes fit like they do in the picture?

Not always. The picture shows style and color. For size, compare your own measurements with the store's chart. Our [measuring guide](/blog/how-to-measure-yourself-for-clothes) takes five minutes.

Found something without the button? [Try it on with Tryonclick](/try-on).
`),
  },
  {
    slug: "best-virtual-try-on-api",
    title: "Best Virtual Try-On API for Clothes: 7 Compared by Price",
    excerpt:
      "Seven virtual try-on APIs compared by price per picture, free tests, products and speed. Every price was read on the company's own page, with the cost of 1,000 try-ons side by side.",
    category: "For Merchants",
    tags: ["virtual try-on api", "developers", "pricing", "comparison"],
    featuredImage: "/images/blog/best-virtual-try-on-api.svg",
    featuredImageAlt: "Drawing of a person photo and a shirt photo going into an API box, and a picture of the person in the shirt coming out",
    publishedAt: "2027-01-01",
    focusKeyword: "best virtual try on api",
    content: md(`
There is no single best virtual try-on API. On price, **Genlook** is the lowest we found, from 2 to 4 cents a picture. **Google** costs 6 cents and fits teams that already use Google Cloud. **FASHN** costs 7.5 cents and has the most control for fashion photos.

> **The short answer:** pick two APIs, send the same five products and the same five people to both, and look at the pictures. Price differences are small. Bad pictures are expensive.

No developer on your team? Then you do not need an API. [Add a ready-made try-on button](/install) with one line of code.

**We make Tryonclick, and it has an API too.** It is in this list, so read the page with that in mind. We have not tested the picture quality of the others, so this is a price and feature comparison, not a ranking of quality.

## Virtual try-on API pricing compared

All prices are in US dollars and were read on January 1, 2027.

| API | One try-on | 1,000 try-ons | Smallest purchase |
|---|---|---|---|
| [Genlook](https://genlook.app/developers) | $0.04, or $0.02 on a plan | $40, or $20 on a plan | $5 pack |
| [Google](https://cloud.google.com/vertex-ai/generative-ai/pricing) | $0.06 | $60 | None stated |
| [FASHN](https://fashn.ai/pricing) | From $0.075 | From $75 | $7.50 |
| [FASHN on fal.ai](https://fal.ai/models/fal-ai/fashn/tryon/v1.6) | $0.075 | $75 | Not stated |
| [Photoroom](https://www.photoroom.com/api/pricing) | $0.10 | $100 | Monthly plan |
| [Pixelcut](https://www.pixelcut.ai/api) | $0.10 | $100 | $10 a month |
| [Tryonclick](/developers) (ours) | Not on sale yet | Not on sale yet | Free test keys |

FASHN can use 1, 2 or 3 credits for one picture, depending on size and quality. So the highest setting costs 22.5 cents. See our [FASHN pricing page](/compare/fashn-ai-pricing) for the full sum.

### APIs without a price we could read

- [FitRoom](https://fitroom.app/api-pricing): one try-on is 1 credit, but the price of a credit did not show on the page.
- [TryItOn](https://tryiton.now/for-developers): one picture is 1 credit. We could not see the price of its credit packs.
- Kling: its price page showed us no prices. The older [Kling try-on on fal.ai](https://fal.ai/models/fal-ai/kling/v1-5/kolors-virtual-try-on) is marked as deprecated, so do not start a new project on it.

## What each API can do

| API | Products | Speed it claims | Free test |
|---|---|---|---|
| Genlook | Clothes, shoes, glasses, jewelry, bags, hats | About 8 seconds | 10 credits |
| Google | Clothes | Not stated | None stated for try-on |
| FASHN (Try-On Max) | Clothes, shoes, hats, jewelry, bags | 10 to 55 seconds | No free API credits |
| Photoroom | Clothes | Not stated | 1,000 test calls a month, with a watermark |
| Pixelcut | Clothes, best with tops | Not stated | None stated |
| Tryonclick | Clothes | 10 to 25 seconds, longer after a quiet time | Test keys that return a sample picture |

These are the companies' own claims. Time it yourself, from your own server, before you promise a number to your shoppers.

## Which one should you choose?

- **You want the lowest price:** start with Genlook.
- **You already pay for Google Cloud:** use Google's virtual-try-on-001. It can return up to 4 pictures for each request, and the price is for each picture.
- **You make product photos for a brand:** look at FASHN. Its pictures can be very large, up to 4K.
- **You also need background removal and photo editing:** look at Photoroom or Pixelcut. Try-on is one tool of many there.
- **You want try-on and a size suggestion together:** look at [our API](/developers). The size call is free and can use your own size chart. It is a beta with a shared daily limit, so it is not ready for a very large store.
- **You want shoes, glasses or jewelry:** do not use ours, Google's or Photoroom's. They are made for clothes.

## The costs people forget

The picture is the cheap part. Plan for these too:

1. **Building the button.** You need an upload screen, a waiting screen, an error message and a phone version.
2. **Second tries.** Shoppers often test more than one photo or color. Count 2 or 3 pictures for each shopper, not one.
3. **People who abuse it.** Without a daily limit for each visitor, one person can spend your whole budget in a night.
4. **Photo privacy.** You are sending a photo of a real person to another company. Write it in your privacy policy, and say when the photo is deleted.
5. **Keeping the key secret.** Call the API from your server. If the key is in your web page, anyone can copy it and spend your credits.

If that is more work than you want, a ready-made button already includes these parts. Here is [what the finished tools cost](/blog/how-much-does-virtual-try-on-cost).

## How long is the shopper's photo kept?

Ask this before you sign up. Here is what we found on the companies' pages:

- **FASHN** keeps the result for three days as standard, and does not train on your content unless you agree.
- **Pixelcut** deletes photos and results after 24 hours at most.
- **Tryonclick** removes photos within 7 days and does not use them to train AI.
- **Google, Photoroom and fal.ai:** we did not find a clear answer on the pages we read. Ask them, or read their data terms.

## How to test a try-on API in one hour

1. Choose five of your own products: one plain shirt, one with a print, one dress, one pair of pants and one dark item.
2. Use five photos of people who said yes. Mix body types, skin tones and light.
3. Send all 25 pairs to two APIs, and save the results with the time each one took.
4. Check four things: is the color right, is the print right, is the length right, and is the face still the same person?
5. Count the pictures you would be happy to show a customer. Divide the total cost by that number. **That is your real price.**

An API at 4 cents that gets half of the pictures right costs more than one at 7 cents that gets nine out of ten right.

## Common questions

### How much does a virtual try-on API cost?

On January 1, 2027, the prices we could read were between $0.02 and $0.10 for one normal picture. Large, high quality pictures can cost more than 20 cents.

### How much is the Google virtual try-on API?

Google's price page lists virtual try-on at $0.06 for each picture. If you ask for 4 pictures in one request, you pay for 4.

### Is there a free virtual try-on API?

Not for real use, as far as we found. For testing, Genlook gives 10 free credits, Photoroom gives 1,000 test calls a month with a watermark, and Tryonclick gives free test keys that return a sample picture.

### Can I use a try-on API on Shopify or WooCommerce?

Yes, but a developer has to build the button and a small server part. If you only need the button, use an app or [one line of code](/install).

### Do I need 3D models of my clothes?

No. All the APIs in the price table work from normal photos of the product.

### Can an API tell the shopper their size?

Most only make the picture. A try-on picture shows the look and not the fit. For size you need a second tool, or an API with a size call.

Ready to build? [Get a free test key](/developers) and send your first request in a few minutes.
`),
  },
  {
    slug: "prom-dress-trends-2027",
    title: "Prom Dress Trends 2027: The Styles and Colors to Know",
    excerpt:
      "We compared five 2027 prom reports to see which trends they agree on. Corsets, slits, sparkle and full skirts, the colors that keep coming up, and the dates to buy and alter your dress.",
    category: "Virtual Try-On",
    tags: ["prom", "dress trends", "2027", "shoppers"],
    featuredImage: "/images/blog/prom-dress-trends-2027.svg",
    featuredImageAlt: "Drawing of a full corset prom dress and a fitted dress with a slit, next to six color dots",
    publishedAt: "2027-01-01",
    focusKeyword: "prom dress trends 2027",
    content: md(`
The biggest prom dress trends for 2027 are **corset tops, high slits, sparkle and full skirts**. For color, black, red, gold, pink and lilac are in every report we read. Light blue and aqua are strong too, and chocolate brown is the new one to watch.

> **The short answer:** if you want one safe 2027 dress, choose a corset top in a color that suits your face. Buy it about 10 weeks before prom, so there is time to change the fit.

Already found a dress online? [See it on your own photo](/virtual-try-on-formal-dresses) before you pay.

## Which trends do the reports agree on?

Many trend lists come from one shop that wants to sell its own dresses. So we compared five: one designer's runway report, the same designer's look at its full collection, two dress shops, and one prom guide.

| Trend | Named in | What it looks like |
|---|---|---|
| High slit | 5 of 5 | A long skirt, open on one leg |
| Beads, sequins, crystals | 5 of 5 | Sparkle all over, or only on top |
| Corset top | 4 of 5 | Fitted, with lines or lacing |
| Ball gown or overskirt | 4 of 5 | A big skirt, sometimes one you can take off |
| Fitted gown | 4 of 5 | Close to the body from top to bottom |
| Strapless | 4 of 5 | No straps, straight or heart shaped |
| Drop waist | 4 of 5 | The skirt starts lower, at the hips |
| Open back or cut-outs | 4 of 5 | Simple in front, a surprise behind |
| Short dress, two-piece or pantsuit | 4 of 5 | Easier to dance in |
| Bows | 3 of 5 | One big bow, often on satin |

Two of the five come from the same designer, Sherri Hill. So "5 of 5" is a strong sign, not proof.

## How common is each style, really?

Sherri Hill also counted the styles in its new collection. About two in three have a slit, and about six in ten are strapless. About four in ten have a corset top, and about half are fitted gowns. [Read the full count here](https://www.sherrihill.com/blogs/news/prom-dress-trends).

That is one brand, not every store. But it shows what you will meet when you start shopping.

## The prom colors of 2027

| Color | Why it is on the list |
|---|---|
| Black | About three in four new Sherri Hill styles come in it |
| Light blue | About two in three new styles come in it |
| Red | About half of the new styles, and in all five reports |
| Gold and silver | Gold is in all five reports |
| Pink and fuchsia | In all five reports |
| Lilac and orchid | In all five reports, and one guide says it is rising |
| Emerald | In all five reports |
| Aqua | In all five, but one guide says to wait and see |
| Chocolate brown | One guide calls it the new black |

Aqua is also close to Pantone's color of the year. You can hold it under your own face with our free [Aqua Splash color tool](/color-of-the-year-2027).

### What color prom dress should I wear?

Forget rules like "blondes wear blue". Do this instead:

1. Stand near a window, in daylight.
2. Hold a shirt or towel in the color under your chin.
3. Look at your face, not at the color. Do your eyes and skin look bright, or tired?
4. Try one light color, one dark color and one bright color. One of them will usually win.

Also ask what color the group is wearing, if you want photos that match.

## Trends you can skip

The guide from [Promsie](https://www.promsie.com/articles/prom-2027-dress-trends) puts these on its "wait" list, because it is not clear that they will last:

- Colors that fade from one to another (ombre)
- Leopard print and polka dots
- Feathers and big jewels

If you love one of them, wear it. Prom is one night, and it is your night.

## When should you buy your prom dress?

Jovani, a dress designer, says to buy **8 to 10 weeks before prom**, have the first fitting 4 to 6 weeks before, and pick the dress up about 2 weeks before. We put the earliest of those dates into a table for three Saturdays:

| Your prom | Buy by | First fitting | Pick up |
|---|---|---|---|
| April 24 | February 13 | March 13 | April 10 |
| May 15 | March 6 | April 3 | May 1 |
| June 5 | March 27 | April 24 | May 22 |

Is your prom on another day? Count back 10, 6 and 2 weeks. Popular sizes can sell out by late winter, so January and February give you the most choice. A dress made to order needs more time, so ask the shop for a delivery date in writing.

Source: [Jovani on alterations](https://www.jovani.com/blog/prom/prom-dress-alterations/) and [Jovani on when to buy](https://www.jovani.com/blog/prom/when-to-buy-a-prom-dress/).

## How much does a prom dress cost in 2027?

We did not find a recent US survey with a fair average, so be careful with any website that gives you one exact number. These are prices we could check:

- **Designer dress:** Promsie lists Sherri Hill's suggested prices as $399 to $1,999.
- **Shorter hem:** about $40 to $100, and more when the skirt has many layers.
- **Taking in the sides:** about $30 to $55.
- **Changing the straps:** about $20 to $50.

The alteration prices are from Jovani's article. Add them to the dress price before you decide. To spend less, look at rental, second-hand dresses and last year's styles.

## Before you order online

1. **Read your school's dress rules.** Some schools limit slits, open backs and cut-outs. All three are big trends this year.
2. **Measure yourself.** Prom dresses often use their own size chart. Start with our [dress size chart by height and weight](/blog/what-dress-size-am-i-based-on-height-and-weight), then [measure your chest, waist and hips](/blog/how-to-measure-yourself-for-clothes).
3. **Check the return rules.** Some shops do not take back formal dresses, or only for a few days.
4. **Look for real photos.** Reviews with photos show the true color and fabric.
5. **Sit, walk and dance in it.** A big skirt or a tight one can feel very different after three hours.

## See the dress on you first

A dress can look perfect on a model and wrong on you, or the other way around. With Tryonclick you add a photo of yourself and a photo of the dress, and see them together in under a minute. The first 2 pictures are free, with no account.

It shows the look, not the fit. Small beads and see-through parts may not look exactly right. Tryonclick is not for children under 16. If you are under 18, ask a parent before you upload a photo.

[Try a prom dress on your photo](/virtual-try-on-formal-dresses).

## Common questions

### What prom dress style is most popular in 2027?

High slits and sparkle are in all five reports we compared. Corset tops, ball gowns and fitted gowns are in four of them.

### What color is in for prom 2027?

Black, red, gold, pink, lilac, emerald and aqua are in all five reports. Light blue is very common in the new Sherri Hill collection.

### When is prom in 2027?

Every school chooses its own date. Jovani says proms run from March to June. Ask your school before you order, because the date decides everything else.

### Can you wear a short dress to prom?

Yes, at most schools. Short dresses, two-pieces and pantsuits are in four of the five reports. Check your invitation and your school's rules first.

### Is it too late to buy a prom dress in March?

Usually not. If your prom is in May, early March is still on time. If it is in April, choose a dress that is in stock and book the tailor the same day.

## How we made this list

On January 1, 2027 we read five reports: Sherri Hill's [runway trends](https://www.sherrihill.com/pages/spring-2027-trends) and [collection count](https://www.sherrihill.com/blogs/news/prom-dress-trends), [Terry Costa](https://www.terrycosta.com/blogs/blog/prom-trends-and-faqs), [Promsie](https://www.promsie.com/articles/prom-2027-dress-trends) and [Nora's Bridal Boutique](https://norasbridalboutiqueny.com/blogs/news/prom-2027-dress-trends-the-styles-westchester-girls-are-falling-for). We counted how many name each trend. Four of them come from companies that sell dresses, and Promsie earns money from shop links. We are Tryonclick. We make a try-on tool, and we do not sell dresses.
`),
  },
  {
    slug: "what-size-hoodie-should-i-get",
    title: "What Size Hoodie Should I Get? Height and Weight Charts",
    excerpt:
      "Find your height and weight and see your hoodie size, from S to 3XL. Separate charts for men and women, women's to unisex sizes, and when to size up for a baggy fit.",
    category: "Fit & Sizing",
    tags: ["hoodie size", "height and weight", "size chart", "shoppers"],
    featuredImage: "/images/blog/what-size-hoodie.svg",
    featuredImageAlt: "Drawing of a hoodie next to a height ruler, with a line across the chest and the sizes S, M and L with M chosen",
    publishedAt: "2027-01-02",
    focusKeyword: "what size hoodie should i get",
    content: md(`
A man who is 5'10" and 170 pounds usually wears a **medium** hoodie. At 5'10" and 200 pounds, it is usually a **large**. A woman who is 5'4" and 140 pounds usually wears a **small** in a unisex hoodie. Find your own height in the charts below.

> **The short answer:** find your height, then the box with your weight. That is your normal, comfortable size. Want it baggy? Go up one size. If you usually buy women's sizes, go **down** one size in a unisex hoodie.

These charts are for a standard unisex hoodie, the kind sold as merch, team hoodies and plain blanks. We built them on the size chart of the [Gildan 18500](https://www.sanmar.com/p/115/specSheetMeasurements), a very common plain hoodie.

## Men's hoodie size chart by height and weight

Find your height on the left. Each box shows the weights, in pounds, that usually wear that size.

| Height | S | M | L | XL | 2XL | 3XL |
|---|---|---|---|---|---|---|
| 5'4" | 120–⁠135 | 135–⁠160 | 160–⁠190 | 190–⁠220 | 220–⁠245 | 245–⁠275 |
| 5'5" | 120–⁠135 | 135–⁠160 | 160–⁠195 | 195–⁠225 | 225–⁠255 | 255–⁠285 |
| 5'6" | 120–⁠140 | 140–⁠165 | 165–⁠195 | 195–⁠230 | 230–⁠260 | 260–⁠290 |
| 5'7" | 125–⁠140 | 140–⁠170 | 170–⁠200 | 200–⁠235 | 235–⁠265 | 265–⁠300 |
| 5'8" | 125–⁠145 | 145–⁠175 | 175–⁠205 | 205–⁠240 | 240–⁠275 | 275–⁠305 |
| 5'9" | 130–⁠145 | 145–⁠175 | 175–⁠210 | 210–⁠245 | 245–⁠280 | 280–⁠315 |
| 5'10" | 130–⁠150 | 150–⁠180 | 180–⁠215 | 215–⁠250 | 250–⁠285 | 285–⁠320 |
| 5'11" | 135–⁠150 | 150–⁠185 | 185–⁠220 | 220–⁠255 | 255–⁠295 | 295–⁠330 |
| 6'0" | 135–⁠155 | 155–⁠185 | 185–⁠225 | 225–⁠260 | 260–⁠300 | 300–⁠335 |
| 6'1" | 140–⁠155 | 155–⁠190 | 190–⁠230 | 230–⁠270 | 270–⁠305 | 305–⁠345 |
| 6'2" | 140–⁠160 | 160–⁠195 | 195–⁠235 | 235–⁠275 | 275–⁠315 | 315–⁠350 |
| 6'3" | 140–⁠160 | 160–⁠195 | 195–⁠240 | 240–⁠280 | 280–⁠320 | 320–⁠360 |
| 6'4" | 145–⁠165 | 165–⁠200 | 200–⁠245 | 245–⁠285 | 285–⁠325 | 325–⁠370 |

Below the S column, look at XS.

## Women's chart for a unisex hoodie

This chart is for women buying a **unisex or men's** hoodie. It is not for hoodies made in women's sizes.

| Height | S | M | L | XL | 2XL | 3XL |
|---|---|---|---|---|---|---|
| 5'0" | 120–⁠135 | 135–⁠160 | 160–⁠185 | 185–⁠210 | 210–⁠235 | 235–⁠260 |
| 5'1" | 125–⁠140 | 140–⁠160 | 160–⁠190 | 190–⁠215 | 215–⁠245 | 245–⁠270 |
| 5'2" | 130–⁠140 | 140–⁠165 | 165–⁠195 | 195–⁠220 | 220–⁠250 | 250–⁠275 |
| 5'3" | 130–⁠145 | 145–⁠170 | 170–⁠200 | 200–⁠230 | 230–⁠255 | 255–⁠285 |
| 5'4" | 135–⁠150 | 150–⁠175 | 175–⁠205 | 205–⁠235 | 235–⁠265 | 265–⁠295 |
| 5'5" | 135–⁠155 | 155–⁠180 | 180–⁠210 | 210–⁠240 | 240–⁠270 | 270–⁠300 |
| 5'6" | 140–⁠155 | 155–⁠185 | 185–⁠215 | 215–⁠245 | 245–⁠280 | 280–⁠310 |
| 5'7" | 145–⁠160 | 160–⁠190 | 190–⁠220 | 220–⁠255 | 255–⁠285 | 285–⁠320 |
| 5'8" | 145–⁠165 | 165–⁠190 | 190–⁠225 | 225–⁠260 | 260–⁠295 | 295–⁠325 |
| 5'9" | 150–⁠165 | 165–⁠195 | 195–⁠230 | 230–⁠265 | 265–⁠300 | 300–⁠335 |
| 5'10" | 155–⁠170 | 170–⁠200 | 200–⁠235 | 235–⁠270 | 270–⁠310 | 310–⁠345 |
| 5'11" | 155–⁠175 | 175–⁠205 | 205–⁠240 | 240–⁠280 | 280–⁠315 | 315–⁠350 |
| 6'0" | 160–⁠175 | 175–⁠210 | 210–⁠250 | 250–⁠285 | 285–⁠325 | 325–⁠360 |

Below the S column, look at XS. For hoodies made in women's sizes, use [what size am I based on height and weight](/blog/what-size-am-i-based-on-height-and-weight).

## Women's size to unisex hoodie size

Unisex hoodies use men's sizes, so they are bigger. In most cases you go down one size.

| You wear in women's | Your bust | Your unisex hoodie size |
|---|---|---|
| S | 32.5 to 35.5 in | XS |
| M | 35.5 to 38 in | S |
| L | 38 to 41 in | M |
| XL | 41 to 44.5 in | L |
| XXL | 44.5 to 48.5 in | XL |

The women's sizes are from [Nike's women's tops chart](https://www.nike.com/size-fit/womens-tops-alpha). Like a loose hoodie? Then keep your usual letter. It will fit about one size big.

Not every shop sells XS in unisex hoodies. If S is the smallest, it will be a little loose on you.

## How big is each hoodie size?

These are the sizes of the hoodie itself, not of your body.

| Size | Fits a chest of | Hoodie, all the way around | Back length |
|---|---|---|---|
| S | 36 to 37 in | 40 in | 27 in |
| M | 38 to 40 in | 44 in | 28 in |
| L | 42 to 44 in | 48 in | 29 in |
| XL | 46 to 48 in | 52 in | 30 in |
| 2XL | 50 to 52 in | 56 in | 31 in |
| 3XL | 54 to 56 in | 60 in | 32 in |

Source: [SanMar's spec sheet for the Gildan 18500](https://www.sanmar.com/p/115/specSheetMeasurements), read on January 2, 2027. SanMar measures the chest flat, so we doubled it to get the number all the way around.

A hoodie in your size is about 3 to 6 inches bigger than your chest. That is the room you need for a T-shirt underneath.

## Should you size up in a hoodie?

One size up adds **4 inches** around the chest and **1 inch** to the length. So you get much more width, but only a little more length.

- **Normal fit:** take the size in the chart.
- **Baggy fit:** go up one size.
- **Very baggy:** go up two sizes. The shoulders will hang low and the sleeves will be long.
- **The hoodie is sold as "oversized":** take your normal size. The extra room is already there.
- **You are tall and slim:** do not size up only for length. Look for a tall size, such as "LT".

## Check it with a hoodie you own

This is the best test, and it takes one minute.

1. Take a hoodie that fits you well and lay it flat.
2. Measure straight across, one inch below the armpits.
3. Compare that number with the "chest" or "width" number on the shop's size chart.

About 22 inches is a medium in the Gildan chart, 24 is a large and 26 is an XL.

## Why the same size feels different

Each brand cuts its hoodies its own way. Here is the Gildan next to a heavier hoodie, the Independent Trading IND4000:

| Size | Gildan 18500 width | Independent IND4000 width |
|---|---|---|
| S | 20 in | 21 in |
| M | 22 in | 23 in |
| L | 24 in | 24.5 in |
| XL | 26 in | 26.5 in |
| 2XL | 28 in | 27.5 in |
| 3XL | 30 in | 28.5 in |

The second hoodie is wider in S and M, but narrower in 2XL and 3XL. Its numbers are from [Jupmode's size chart](https://www.jupmode.com/pages/independent-unisex-heavyweight-hooded-sweatshirt-ind4000-size-chart). So if you wear 2XL or more, always check the width first. Here is more on [why sizes vary between brands](/blog/why-clothing-sizes-vary-between-brands).

## How we made these charts

1. **We estimated the chest.** Our size tool has a simple formula that turns height and weight into a typical chest size.
2. **We matched it to the Gildan chart.** Where that chart leaves a gap between two sizes, we put the line in the middle.
3. **We rounded** the weights to the nearest 5 pounds.

This is an estimate, not a study of real shoppers. It is less exact for very light and very heavy people, and for people with a lot of muscle. We are Tryonclick, and we make size and try-on tools for online stores.

## See the hoodie on you first

The right size can still be the wrong hoodie. Before you order, you can [see it on your own photo](/try-on). The first 2 pictures are free, with no account. It shows the look, not the fit, so use it together with the chart.

## Common questions

### What size hoodie should I get if I'm 5'7"?

Your weight decides it. Men usually wear an M from about 140 to 170 pounds, an L up to 200, and an XL up to 235. Women in a unisex hoodie usually wear an S from about 145 to 160 pounds, an M up to 190, and an L up to 220.

### What size hoodie should I get if I'm 5'9"?

Your weight decides it. Men usually wear an M from about 145 to 175 pounds, an L up to 210, and an XL up to 245. Women in a unisex hoodie usually wear an S from about 150 to 165 pounds, an M up to 195, and an L up to 230.

### What size hoodie should I get if I'm 5'11"?

Your weight decides it. Men usually wear an M from about 150 to 185 pounds, an L up to 220, and an XL up to 255. Women in a unisex hoodie usually wear an S from about 155 to 175 pounds, an M up to 205, and an L up to 240.

### What size hoodie should I get if I'm 6 feet tall?

Your weight decides it. Men usually wear an M from about 155 to 185 pounds, an L up to 225, and an XL up to 260. Women in a unisex hoodie usually wear an S from about 160 to 175 pounds, an M up to 210, and an L up to 250.

### What size hoodie does a 200 pound man wear?

From 5'8" to 6'2" it is usually a large. At 5'6" and 5'7" it is an L or XL, and below that an XL.

### Is it better for a hoodie to be too big or too small?

Too big. A loose hoodie still looks normal, and there is room for a shirt under it. If you are between two sizes, take the bigger one.

For T-shirts and other shirts, see [men's shirt size by height and weight](/blog/mens-shirt-size-by-height-and-weight). For an answer with your exact numbers, use the free [size calculator](/tools/size-calculator-height-weight).
`),
  },
  {
    slug: "mens-shirt-size-by-height-and-weight",
    title: "Men's Shirt Size by Height and Weight: S to 3XL Chart",
    excerpt:
      "Find your height and see which weights usually wear S, M, L, XL and XXL. Plus answers for 180, 200, 250 and 300 pounds, when to buy a tall size, and how to check with one measurement.",
    category: "Fit & Sizing",
    tags: ["men's shirt size", "height and weight", "size chart", "shoppers"],
    featuredImage: "/images/blog/mens-shirt-size-height-weight.svg",
    featuredImageAlt: "Drawing of a shirt next to a height ruler, with a line across the chest and the sizes M, L and XL with L chosen",
    publishedAt: "2027-01-01",
    focusKeyword: "men's shirt size by height and weight",
    content: md(`
A man who is 5'10" and 170 pounds usually wears a **medium** shirt. At 5'10" and 200 pounds, it is usually a **large**. At 6'0" and 230 pounds, it is usually an **XL**. Find your own height in the chart below.

> **The short answer:** find your height, then the box with your weight. If you are within about 5 pounds of the next box, both sizes can fit. One chest measurement will settle it.

Want an answer for your exact numbers? Use our free [size calculator by height and weight](/tools/size-calculator-height-weight).

## Men's shirt size chart by height

Find your height on the left. Each box shows the weights, in pounds, that usually wear that size.

| Height | S | M | L | XL | XXL |
|---|---|---|---|---|---|
| 5'6" | 120–⁠140 | 140–⁠165 | 165–⁠190 | 190–⁠225 | 225–⁠265 |
| 5'7" | 120–⁠140 | 140–⁠170 | 170–⁠195 | 195–⁠230 | 230–⁠270 |
| 5'8" | 125–⁠145 | 145–⁠175 | 175–⁠200 | 200–⁠235 | 235–⁠280 |
| 5'9" | 125–⁠145 | 145–⁠175 | 175–⁠205 | 205–⁠240 | 240–⁠285 |
| 5'10" | 125–⁠150 | 150–⁠180 | 180–⁠205 | 205–⁠245 | 245–⁠290 |
| 5'11" | 130–⁠150 | 150–⁠185 | 185–⁠210 | 210–⁠250 | 250–⁠300 |
| 6'0" | 130–⁠155 | 155–⁠190 | 190–⁠215 | 215–⁠260 | 260–⁠305 |
| 6'1" | 135–⁠155 | 155–⁠190 | 190–⁠220 | 220–⁠265 | 265–⁠310 |
| 6'2" | 135–⁠160 | 160–⁠195 | 195–⁠225 | 225–⁠270 | 270–⁠320 |
| 6'3" | 135–⁠160 | 160–⁠200 | 200–⁠230 | 230–⁠275 | 275–⁠325 |
| 6'4" | 140–⁠165 | 165–⁠200 | 200–⁠235 | 235–⁠280 | 280–⁠330 |

Below the S column, look at XS. Above the XXL column, look at 3XL.

## Men's shirt size chart by weight

The same chart the other way around, with more sizes. "M or L" means you are close to the line between the two.

| Weight | 5'4" | 5'6" | 5'8" | 5'10" | 6'0" | 6'2" | 6'4" | 6'6" |
|---|---|---|---|---|---|---|---|---|
| 130 lb | S or M | S | S | XS or S | XS or S | XS or S | XS | XS |
| 140 lb | M | S or M | S or M | S | S | S | XS or S | XS or S |
| 150 lb | M | M | M | S or M | S or M | S | S | S |
| 160 lb | M or L | M | M | M | M | S or M | S or M | S |
| 170 lb | L | L | M or L | M | M | M | M | S or M |
| 180 lb | L or XL | L | L | M or L | M | M | M | M |
| 190 lb | XL | L or XL | L | L | M or L | M or L | M | M |
| 200 lb | XL | XL | L or XL | L | L | L | M or L | M |
| 210 lb | XL | XL | XL | L or XL | L | L | L | M or L |
| 220 lb | XXL | XL | XL | XL | XL | L or XL | L | L |
| 230 lb | XXL | XXL | XL | XL | XL | XL | L or XL | L |
| 240 lb | XXL | XXL | XXL | XL | XL | XL | XL | L or XL |
| 250 lb | XXL or 3XL | XXL | XXL | XL or XXL | XL | XL | XL | XL |
| 260 lb | 3XL | XXL | XXL | XXL | XL or XXL | XL | XL | XL |
| 270 lb | 3XL | 3XL | XXL | XXL | XXL | XL or XXL | XL | XL |
| 280 lb | 3XL | 3XL | XXL or 3XL | XXL | XXL | XXL | XL or XXL | XL |

Both charts are for T-shirts, polos, sweatshirts and casual shirts with letter sizes.

## Do you need a tall size?

Weight changes the width of a shirt. Height changes the length. Many shirts fit a tall man in the chest and still end too high.

In Nike's chart, regular sizes are for men from 5'7" to 6'0". Tall sizes are for men from 6'0" to 6'5". The chest is the same, but the body is **1.75 inches longer**, and the sleeves change too.

- **Under 5'7":** a regular shirt may be long. Look for "short" sizes or a shorter cut.
- **5'7" to 6'0":** regular sizes should be fine.
- **Over 6'0":** try a tall size first, such as "L Tall" or "LT".

Do not buy a bigger size only to get more length. The shoulders and the body will be too wide.

## Check with one measurement

Your chest decides your shirt size. It takes one minute.

1. Wrap a soft tape around the fullest part of your chest, under your arms.
2. Keep it level and let your arms hang down. Do not pull it tight.
3. Find the number here. These are Nike's sizes:

| Size | Chest | Waist |
|---|---|---|
| S | 35 to 37.5 in | 29 to 32 in |
| M | 37.5 to 41 in | 32 to 35 in |
| L | 41 to 44 in | 35 to 38 in |
| XL | 44 to 48.5 in | 38 to 43 in |
| XXL | 48.5 to 53.5 in | 43 to 47.5 in |
| 3XL | 53.5 to 58 in | 47.5 to 52.5 in |

Source: [Nike men's tops chart](https://www.nike.com/size-fit/mens_tops_alpha), read on January 1, 2027.

If your waist needs a bigger size than your chest, go with your waist. The shirt has to close over your stomach too.

## When the chart is wrong for you

- **You lift weights.** A big chest and wide shoulders can move you up a size.
- **You carry weight at your stomach.** Your chest may say L while your waist says XL.
- **The shirt is slim fit.** Slim shirts are cut closer. Many men go one size up.
- **The shirt is oversized.** It is already made big, so take your normal size.
- **The brand is different.** Every brand draws its own lines. Here is [why sizes vary between brands](/blog/why-clothing-sizes-vary-between-brands).

## What about dress shirts?

Many dress shirts do not use S, M and L. They use two numbers, such as **15.5 / 34**. The first is your neck and the second is your sleeve, both in inches.

Height and weight cannot tell you those numbers well, so please measure:

- **Neck:** put the tape where the collar sits. Keep one finger between the tape and your skin.
- **Sleeve:** measure from the middle of the back of your neck, over your shoulder, to your wrist.

## How we made these charts

1. **We estimated the chest.** Our size tool has a simple formula that turns height and weight into a typical chest size.
2. **We matched it to Nike's chart** for men's tops, the one you see above.
3. **We rounded.** Weights in the first chart are rounded to the nearest 5 pounds. In the second chart, we show two sizes when the estimate is within half an inch of the line.

This is an estimate, not a study of real shoppers. It is less exact for very light and very heavy men. We are Tryonclick, and we make size and try-on tools for online stores.

## See the shirt on you first

The right size can still be the wrong shirt. Before you order, you can [see it on your own photo](/try-on). The first 2 pictures are free, with no account. It shows the look, not the fit, so use it together with your chest size.

## Common questions

### What size shirt does a 200 pound man wear?

It depends on height. At 5'8" it is an L or XL, from 5'10" to 6'2" an L, and at 6'4" an M or L.

### What size shirt should a 180 pound man wear?

At 5'8" usually an L, at 5'10" an M or L, and at 6'0" or taller an M.

### What size shirt does a 250 pound man wear?

At 5'8" usually an XXL, at 5'10" an XL or XXL, and from 6'0" to 6'6" an XL.

### What size shirt does a 300 pound man wear?

At 5'10" usually a 3XL. At 6'0" it is an XXL or 3XL, and at 6'2" an XXL. Measure your chest to be sure, because our estimate is less exact at this weight.

### What size shirt should a 6 foot man wear?

Height alone cannot tell you. At 6'0", an M is usual from about 155 to 190 pounds, an L up to 215, and an XL up to 260.

### Is a men's medium the same as a women's large?

Almost, in the chest. In Nike's charts a men's medium is 37.5 to 41 inches and a women's large is 38 to 41 inches. The shoulders, length and sleeves are different.

Buying from another country? Our [men's size converter](/tools/mens-size-converter) changes US, UK and EU sizes. For women's charts, see [what size am I based on height and weight](/blog/what-size-am-i-based-on-height-and-weight).
`),
  },
  {
    slug: "what-dress-size-am-i-based-on-height-and-weight",
    title: "What Dress Size Am I Based on Height and Weight? US Chart",
    excerpt:
      "Find your height and weight in the chart and see your likely US dress size, from 0 to 24. Plus S, M and L in numbers, wedding dress sizes, and how to check before you order.",
    category: "Fit & Sizing",
    tags: ["dress size", "height and weight", "size chart", "shoppers"],
    featuredImage: "/images/blog/dress-size-height-weight.svg",
    featuredImageAlt: "Drawing of a dress between a height ruler and a scale, with an arrow to the sizes 6, 8 and 10 and 8 chosen",
    publishedAt: "2027-01-01",
    focusKeyword: "what dress size am i based on height and weight",
    content: md(`
Your height and weight can give you a good first guess at your dress size. For example, a woman who is 5'4" and 140 pounds is likely a **US size 8 or 10**. At 5'6" and 150 pounds, it is likely a **10**. Find your own numbers in the chart below.

> **The short answer:** use the chart to get close, then measure your chest, waist and hips. A dress has to fit all three, so two women with the same weight can wear different sizes.

Want an answer for your exact numbers? Use our free [size calculator by height and weight](/tools/size-calculator-height-weight). It gives you a letter size for dresses, tops and pants.

## Dress size chart by height and weight (US)

Find your weight on the left and your height at the top. "8 or 10" means you are close to the line, or your chest and hips may need different sizes.

| Weight | 5'0" | 5'2" | 5'4" | 5'6" | 5'8" | 5'10" |
|---|---|---|---|---|---|---|
| 110 lb | 4 | 2 or 4 | 0 or 2 | 0 or 2 | 0 or 2 | 0 or 2 |
| 120 lb | 6 or 8 | 4 or 6 | 4 | 2 or 4 | 0 or 2 | 0 or 2 |
| 130 lb | 10 | 8 | 6 | 4 or 6 | 4 | 2 or 4 |
| 140 lb | 12 | 10 | 8 or 10 | 6 or 8 | 6 | 4 or 6 |
| 150 lb | 14 | 12 | 10 or 12 | 10 | 8 or 10 | 6 or 8 |
| 160 lb | 16 | 14 | 12 or 14 | 12 | 10 or 12 | 8 or 10 |
| 170 lb | 16 or 18 | 16 | 14 or 16 | 14 | 12 | 10 or 12 |
| 180 lb | 18 or 20 | 16 or 18 | 16 | 14 or 16 | 14 | 12 or 14 |
| 190 lb | 20 or 22 | 18 or 20 | 18 | 16 | 14 or 16 | 14 |
| 200 lb | 22 or 24 | 20 or 22 | 18 or 20 | 18 | 16 or 18 | 14 or 16 |
| 210 lb | 24+ | 22 or 24 | 20 or 22 | 18 or 20 | 18 | 16 or 18 |

These are regular US women's sizes, not junior or plus sizes with a W. Shorter than 5'4"? Look at petite dresses too. The size number can be the same, but the length and waist sit higher.

## What are S, M and L in dress sizes?

Many dresses online come only in letters. This is how Nike turns US numbers into letters. Other brands can be one step different.

| Letter | US size | Chest | Waist | Hips |
|---|---|---|---|---|
| XS | 0 to 2 | 29.5 to 32.5 in | 23.5 to 26 in | 33 to 35.5 in |
| S | 4 to 6 | 32.5 to 35.5 in | 26 to 29 in | 35.5 to 38.5 in |
| M | 8 to 10 | 35.5 to 38 in | 29 to 31.5 in | 38.5 to 41 in |
| L | 12 to 14 | 38 to 41 in | 31.5 to 34.5 in | 41 to 44 in |
| XL | 16 to 18 | 41 to 44.5 in | 34.5 to 38.5 in | 44 to 47 in |
| XXL | 20 to 22 | 44.5 to 48.5 in | 38.5 to 42.5 in | 47 to 50 in |

Source: [Nike women's skirt and dress chart](https://www.nike.com/size-fit/womens-skirt-dress), read on January 1, 2027.

## Which number matters most for your dress?

It depends on the shape of the dress. Choose the size for the part where the dress is tight.

- **Loose at the bottom (A-line, wrap, skater):** go by your chest. The skirt has room for your hips.
- **Tight all the way (bodycon, pencil):** go by your biggest number, usually the hips.
- **Straight or shift:** check chest and hips, because there is no waist to help.
- **Stretchy knit:** if you are between two sizes, the smaller one often works.
- **Satin, linen or anything that does not stretch:** take the larger one. A tailor can make a dress smaller much more easily than bigger.

## What about a wedding dress?

Do not use this chart to order a wedding dress. Bridal brands often use their own, older charts, so the number on the label can be bigger than the dress size you usually wear. That is normal, and it says nothing about your body.

Ask the shop for its own chart, and let them measure you. If you want to see a style on yourself first, try our [wedding dress try-on](/virtual-wedding-dress-try-on).

## How we made this chart

We want you to know what these numbers are, so you can decide how much to trust them.

1. **We estimated chest and hips.** Our size tool has a simple formula that turns height and weight into typical body measurements.
2. **We matched them to real dress charts.** For sizes 4 to 18 we used the US sizes in the [Lands' End dress chart](https://www.landsend.co.uk/Dresses/co/size-chart-women-dresses.html). For the smallest and largest sizes we used Nike's chart. We read both on January 1, 2027.
3. **We showed both sizes when they differ.** If your estimated chest and hips point to different sizes, you see the two.

This is an estimate, not a study of real shoppers. It is less exact for very low and very high weights, and it does not work during pregnancy. We are Tryonclick, and we make size and try-on tools for online stores.

## Check your dress size in two minutes

You need a soft tape measure. A string and a ruler also work.

1. **Chest:** wrap the tape around the fullest part. Keep it level and not tight.
2. **Waist:** find the narrowest part, usually just above your belly button.
3. **Hips:** stand with your feet together and measure the widest part.
4. **Compare all three** with the store's own chart. If they give different sizes, use the list above.

Our [measuring guide](/blog/how-to-measure-yourself-for-clothes) has more help. Buying from the UK or Europe? Use the [size converter](/size-converter), because a US 8 is not a UK 8.

## The right size can still be the wrong dress

A dress can fit and still not look like you hoped. Before you order, you can [see the dress on your own photo](/virtual-try-on-dresses). The first 2 pictures are free, with no account. It shows the look, not the fit, so use it together with your measurements.

## Common questions

### What dress size is 150 pounds?

It depends on your height. At 5'2" it is likely a US 12, at 5'6" a 10, and at 5'10" a 6 or 8.

### What dress size is 180 pounds?

At 5'2" it is likely a US 16 or 18, at 5'6" a 14 or 16, and at 5'10" a 12 or 14.

### What dress size is 200 pounds?

At 5'4" it is likely a US 18 or 20, at 5'6" an 18, and at 5'8" a 16 or 18.

### Is a size 8 a medium or a small?

In Nike's chart, a US 8 is a medium. Some brands call it a small, so look at the inches and not only at the letter.

### Why is my dress size different from my jeans size?

Jeans go by your waist and hips. A dress also has to fit your chest and the length of your upper body. So it is common to wear two different numbers.

### I am between two dress sizes. Which one should I buy?

Take the larger one if the fabric does not stretch, or if the dress is tight at your hips. Take the smaller one for a stretchy knit or a loose shape.

Not sure about the rest of your clothes? See [what size am I based on height and weight](/blog/what-size-am-i-based-on-height-and-weight) for tops, for women and men.
`),
  },
  {
    slug: "what-size-am-i-based-on-height-and-weight",
    title: "What Size Am I Based on Height and Weight? Charts for Women and Men",
    excerpt:
      "Find your height and weight in the chart and see your likely top size, from XS to XXL. Plus how we made the charts, when they are wrong, and how to check your size in two minutes.",
    category: "Fit & Sizing",
    tags: ["clothing size", "height and weight", "size chart", "shoppers"],
    featuredImage: "/images/blog/height-weight-size.svg",
    featuredImageAlt: "Drawing of a person on a scale next to a height ruler, with an arrow to the sizes S, M and L and M chosen",
    publishedAt: "2026-12-26",
    focusKeyword: "what size am i based on height and weight",
    content: md(`
Your height and weight can tell you your likely clothing size, but not your exact one. For example, a woman who is 5'4" and 140 pounds is likely a **medium** in tops. A man who is 5'10" and 170 pounds is likely a **medium** too. Find your own numbers in the charts below.

> **The short answer:** use the chart to get close, then measure your chest to be sure. Two people with the same height and weight can wear different sizes, because weight does not show where your body is wider.

Want it done for you? Our free [size quiz](/size-recommendation) asks four quick questions. No tape measure and no account.

## Women's top size by height and weight

Find your weight on the left and your height at the top. "S or M" means you are close to the line between the two.

| Weight | 5'0" | 5'2" | 5'4" | 5'6" | 5'8" | 5'10" |
|---|---|---|---|---|---|---|
| 110 lb | S | XS or S | XS or S | XS | XS | XS |
| 120 lb | S or M | S | S | XS or S | XS or S | XS |
| 130 lb | M | S or M | S | S | S | XS or S |
| 140 lb | M or L | M | M | S or M | S | S |
| 150 lb | L | L | M or L | M | S or M | S or M |
| 160 lb | L or XL | L | L | M or L | M | M |
| 170 lb | XL | XL | L | L | M or L | M |
| 180 lb | XL or XXL | XL | XL | L or XL | L | L |
| 190 lb | XXL | XL or XXL | XL | XL | L or XL | L |
| 200 lb | XXL | XXL | XL or XXL | XL | XL | L or XL |

## Men's top size by height and weight

| Weight | 5'6" | 5'8" | 5'10" | 6'0" | 6'2" | 6'4" |
|---|---|---|---|---|---|---|
| 140 lb | S or M | S or M | S | S | S | XS or S |
| 150 lb | M | M | S or M | S or M | S | S |
| 160 lb | M | M | M | M | S or M | S or M |
| 170 lb | L | M or L | M | M | M | M |
| 180 lb | L | L | M or L | M | M | M |
| 190 lb | L or XL | L | L | M or L | M or L | M |
| 200 lb | XL | L or XL | L | L | L | M or L |
| 210 lb | XL | XL | L or XL | L | L | L |
| 220 lb | XL | XL | XL | XL | L or XL | L |
| 230 lb | XXL | XL | XL | XL | XL | L or XL |
| 240 lb | XXL | XXL | XL | XL | XL | XL |

Taller than 6'2"? Look for "tall" sizes. A normal shirt can fit your chest and still be too short.

## How we made these charts

We want you to know what these numbers are, so you can decide how much to trust them.

1. **We estimated the chest.** Our size tool has a simple formula that turns height and weight into a typical chest size.
2. **We matched it to a real chart.** We used Nike's US charts for [women's tops](https://www.nike.com/size-fit/womens-tops-alpha) and [men's tops](https://www.nike.com/size-fit/mens_tops_alpha), read on December 26, 2026.
3. **We marked the close calls.** If the estimate was within half an inch of the next size, the chart shows both.

This is an estimate, not a study of real shoppers. We are Tryonclick, and we make size and try-on tools for online stores.

### Why there is no chart for pants

Height and weight say less about your waist than about your chest. Two women with the same numbers can have waists that are inches apart.

We also could not check our waist estimate well. The [CDC averages for US adults](https://www.cdc.gov/nchs/fastats/body-measurements.htm) are measured at the top of the hip bone. Clothing charts use the narrowest part of your waist, which is smaller. So the two numbers cannot be compared directly.

Our size quiz does give a first guess for pants. For jeans and pants you plan to keep, measure your waist and hips.

## Why height and weight are not enough

- **Shape.** One person carries weight at the hips, another at the stomach. The scale shows the same number.
- **Muscle.** Broad shoulders and a big chest can move you up a size with no extra fat.
- **Brand.** Every brand draws its own lines between sizes. You can be a medium in one store and a large in the next. See [why clothing sizes vary](/blog/why-clothing-sizes-vary-between-brands).
- **Style.** An "oversized" shirt is made big. If you size up as well, it may be huge.

## Check your size in two minutes

A soft tape measure is best. No tape? Use a string and a ruler.

1. Wrap the tape around the fullest part of your chest. Keep it level, and do not pull it tight.
2. Write the number down in inches.
3. Find it in the brand's size chart. These are Nike's numbers:

| Size | Women's chest | Men's chest |
|---|---|---|
| XS | 29.5 to 32.5 in | 31.5 to 35 in |
| S | 32.5 to 35.5 in | 35 to 37.5 in |
| M | 35.5 to 38 in | 37.5 to 41 in |
| L | 38 to 41 in | 41 to 44 in |
| XL | 41 to 44.5 in | 44 to 48.5 in |
| XXL | 44.5 to 48.5 in | 48.5 to 53.5 in |

A women's medium and a men's medium are not the same, so make sure you read the right column. Our [measuring guide](/blog/how-to-measure-yourself-for-clothes) also covers waist, hips and legs.

## What if you are between two sizes?

- **You like a close fit:** take the smaller size.
- **You like room to move:** take the larger size.
- **Chest and waist give different sizes:** for a top, go with your chest. For pants, go with your hips or waist, whichever is tighter.
- **The fabric does not stretch:** the larger size is safer.
- **It is a gift:** choose the larger size and keep the receipt.

## Size is one half. Look is the other.

The right size can still be the wrong style. Before you order, you can see the item on your own photo with our [free try-on](/try-on). It shows how the clothes may look on you. It does not check the fit, so use it together with your measurements.

## Common questions

### What size am I if I am 5'4" and 140 pounds?

In women's tops, usually a medium. Our estimate for the chest is about 36 inches, which is a medium in Nike's chart. In a brand that cuts bigger, you may be a small.

### What size am I if I am 5'10" and 180 pounds?

In men's tops, between medium and large. Our estimate for the chest is about 41 inches, right on the line. Take the medium for a close fit and the large for more room.

### Is a size calculator accurate?

It is a good first guess. A calculator that uses only height and weight cannot see your shape. One that also uses your chest, waist and hips is much better.

### Does my dress size depend on my weight?

Partly. A dress has to fit your chest, waist and hips at the same time, so your measurements matter more than your weight.

### Which size should I buy if I have no tape measure?

Take a shirt that fits you well, lay it flat and measure across the chest just under the arms. Double that number. Compare it with the garment measurements, if the store shows them. Do not compare it with a body chart, because clothes are cut bigger than the body.

Still not sure? [Take the free size quiz](/size-recommendation).
`),
  },
  {
    slug: "best-virtual-try-on-clothes-app",
    title: "Best Virtual Try-On Clothes App: 10 Compared by Price and Privacy",
    excerpt:
      "Ten iPhone apps that show clothes on you, compared by rating, real yearly cost and privacy label. Plus which ones work on Android, and when you do not need an app at all.",
    category: "Virtual Try-On",
    tags: ["virtual try-on", "apps", "price comparison", "shoppers"],
    featuredImage: "/images/blog/best-try-on-apps.svg",
    featuredImageAlt: "Drawing of three phones side by side, with a person in a blue T-shirt on the middle one",
    publishedAt: "2026-12-28",
    focusKeyword: "best virtual try on clothes app",
    content: md(`
The best virtual try on clothes app for you depends on what you want to try on. For your own closet, start with **Alta**: it has the highest rating in our list, and its App Store page shows nothing to buy. For screenshots from any store, look at **My Fitting Room** or **ButtonUp**. If you only want to test one or two items, you may not need an app at all.

> **The short answer:** check the price before the pictures. Several of these apps charge by the week. A plan of $4.99 a week costs about $260 a year.

We make [Tryonclick](/try-on), a try-on tool that runs in the browser. It is not an app, so it is not in the table. We have **not** tested the picture quality of these apps, so we do not rank them by it. What you see here comes from their own App Store pages and websites, read on December 28, 2026.

## 10 virtual try-on apps compared

We listed iPhone apps that say they show clothes on you and had at least 100 US ratings. We may have missed some.

| App | US rating | Best for | Prices on the App Store |
|---|---|---|---|
| [Alta Daily](https://apps.apple.com/us/app/alta-daily-digital-ai-closet/id6481705400) | 4.9 (24,612) | Your own closet | None listed |
| [ButtonUp](https://apps.apple.com/us/app/buttonup/id6753327738) | 4.8 (793) | Screenshots | Pro, $7.99 to $39.99 |
| [dreamfits](https://apps.apple.com/us/app/dreamfits-try-on-any-clothes/id6744468259) | 4.8 (443) | Any clothing photo | $6.99 a week after a 3-day trial |
| [Gensmo](https://apps.apple.com/us/app/gensmo-ai-stylist-try-on/id6636520663) | 4.7 (1,774) | Finding clothes to buy | Credits, 10 for $5 |
| [Clothona](https://apps.apple.com/us/app/clothona-ai-clothes-changer/id6464028672) | 4.7 (214) | Trying new styles | $4.99 a week or $59.99 a year |
| [Fits](https://apps.apple.com/us/app/fits-outfit-planner-closet/id6447482321) | 4.6 (6,146) | Planning outfits | Pro from $9.99, 5 credits for $1.99 |
| [My Fitting Room](https://apps.apple.com/us/app/my-fitting-room/id6743954773) | 4.6 (426) | Screenshots | $9.99 a week or up to $59.99 a year |
| [FitRoom](https://apps.apple.com/us/app/fitroom-virtual-tryon-clothes/id6739701827) | 4.6 (257) | Shoppers and small sellers | $4.99 a week or $29.99 to $39.99 a year |
| [Dressly](https://apps.apple.com/us/app/dressly-capsule-wardrobe-plan/id6738174180) | 4.4 (34,291) | Style advice and colors | $7.99 to $11.99 a week |
| [Doji](https://apps.apple.com/us/app/doji-try-on-designer-fashion/id6737292650) | 4.2 (194) | Designer fashion | None listed |

All ten are free to download. That does not mean the try-on is free. A star rating also covers the whole app, so a closet app can score high for its closet and not for its try-on.

## Which app fits what you need?

### Try on clothes you already own

**Alta, Fits or Dressly.** These are closet apps first. You add photos of your clothes, and the app suggests outfits. The try-on is one feature among many.

Alta shows the outfit on an avatar that looks like you. Its website says it is free to use, but we found no try-on limit written there. Fits says unlimited items are free, and it sells AI credits separately.

These apps ask for more work at the start, because you have to add your clothes. They pay off if you plan outfits every week.

### Try on a screenshot from any store

**My Fitting Room, ButtonUp or dreamfits.** You add a photo of yourself, then a picture of the clothing.

Read the free part closely. ButtonUp says its free version lets you look at styles and your gallery, while Pro unlocks try-ons from your camera roll. dreamfits gives a 3-day trial, then charges $6.99 a week for 50 pictures.

### Discover and shop

**Gensmo or Doji.** Both mix try-on with shopping. Gensmo says it can also animate a look and dress two people in one picture. Doji makes an AI likeness from a few photos and has a browser extension.

### Sell clothes

**FitRoom** says it is for sellers too, with models for product pictures. If you want shoppers to see your clothes on *themselves*, you need a button on your own store instead. See [virtual dressing room for online stores](/virtual-dressing-room).

## What a weekly plan really costs

Weekly prices look small. Multiply by 52 before you agree.

| Weekly price | If you keep it for a year |
|---|---|
| $4.99 | About $260 |
| $6.99 | About $363 |
| $9.99 | About $520 |
| $11.99 | About $623 |

The same app is often far cheaper by the year. FitRoom lists $4.99 a week, but $29.99 to $39.99 for a whole year.

Starting a free trial? It usually turns into a paid plan by itself. On an iPhone, open **Settings, tap your name, then Subscriptions**, and cancel at least 24 hours before the trial ends.

## What the privacy labels say

You are giving these apps a photo of your body, so this matters as much as the price. Every App Store page has an **App Privacy** part, filled in by the app maker. Apple says it does not check it.

| App | Data used to track you in other apps? | Photos on the label? |
|---|---|---|
| Alta Daily | No | Yes, linked to you |
| ButtonUp | No | Yes, linked to you |
| Doji | No | Yes, linked to you |
| Gensmo | No | Yes, not linked to you |
| Clothona | Yes | Yes, linked to you |
| Dressly | Yes | Yes, linked to you |
| Fits | Yes | Yes, linked to you |
| dreamfits | Yes | Not listed |
| FitRoom | Yes | Not listed |

We could not read the label for My Fitting Room. "Not listed" does not prove anything is wrong. It means the label does not answer the question, so read the privacy policy or ask before you upload.

Look for how long photos are kept and whether they train AI. Our guide to [photo safety in virtual try-on](/blog/virtual-try-on-privacy-body-photos) has the full list of questions.

## Virtual try-on apps for Android

Two of the ten link to Google Play from their own websites:

- [FitRoom](https://play.google.com/store/apps/details?id=com.silverai.fitroom.virtualtryon)
- [Fits](https://play.google.com/store/apps/details?id=de.lhenne.fits)

Gensmo's website shows a Google Play badge too. For the others we did not find an Android version on the pages we read. Before you install one, check that the maker's name matches, because many try-on apps have nearly the same name.

A browser tool avoids the problem, since it works on any phone.

## When you do not need an app

- **You want to test one or two items.** A browser tool is quicker. [Tryonclick](/try-on) gives you 2 try-ons with no account, and 10 more after you sign in with Google. There is no app and no weekly plan. We compared more of these in [try clothes on with no sign up](/blog/virtual-try-on-clothes-no-sign-up).
- **You shop on Google.** Google's own "Try it on" button is free. Here is [how to try on clothes with Google](/blog/how-to-try-on-clothes-with-google).
- **You were looking for Doppl.** Google closed it in April 2026. See the [Google Doppl alternatives](/blog/google-doppl-alternative).

An app is the better choice if you want a saved closet, outfit planning or daily use. Tryonclick does not do those things.

## How to test an app in five minutes

1. **Use a photo you know.** Stand facing the camera in good light, with your arms a little away from your body.
2. **Try on something you own.** This is the best test. You already know how it really looks on you.
3. **Then try something hard.** A pattern, a long dress or a loose jacket shows the weak spots.
4. **Check the face and hands.** If they changed, do not trust the rest of the picture.
5. **Decide before the trial ends.** Would you use it next week? If not, cancel now.

## What no app can tell you

A try-on picture shows style, not size. The app has not measured you or the clothes, so a medium and a large can look the same. More on this in [is virtual try-on accurate](/blog/virtual-try-on-vs-fit-what-the-image-cant-tell-you).

For the size, compare your measurements with the store's chart, or take our free [size quiz](/size-recommendation).

## Common questions

### What is the best free virtual try-on app for clothes?

Of the ten here, Alta and Doji list nothing to buy on the App Store. Both are more than a simple try-on tool. If you want a quick picture without installing anything, a browser tool with free tries is easier.

### Is there an app that lets you try on clothes using your own photo?

Yes. My Fitting Room, ButtonUp, dreamfits and FitRoom all say they work from your photo. Alta and Doji build an avatar or likeness of you first.

### Are virtual try-on apps safe?

It depends on the app. Read the App Privacy part, check who made it, and use only your own photo. Do not upload a photo of a friend or a child.

### Do virtual try-on apps show the right size?

No. They show how the clothes may look. Use your measurements and the size chart for the size.

Want to try it before you install anything? [See an outfit on your own photo](/try-on). The first two are free, with no account.
`),
  },
  {
    slug: "best-virtual-try-on-app-for-shopify",
    title: "Best Virtual Try-On App for Shopify: 8 Compared for 2027",
    excerpt:
      "GenLook, Antla, AI Frame, Icona, TryPoint and three more, compared by real monthly cost, reviews, size help and photo privacy. With a clear pick for each kind of store.",
    category: "For Merchants",
    tags: ["virtual try-on", "Shopify", "price comparison", "merchants"],
    featuredImage: "/images/blog/best-shopify-try-on-apps.svg",
    featuredImageAlt: "Drawing of a shop with a striped roof next to three app tiles, with a blue T-shirt on the first one",
    publishedAt: "2026-12-31",
    focusKeyword: "best virtual try on app for shopify",
    content: md(`
The best virtual try-on app for Shopify depends on what you sell and how many try-ons you need. For most clothing stores, **GenLook** is a strong first test: it has a free plan, sales tracking and the lowest price of our eight apps at 300 try-ons a month. **Antla** has the most reviews. **AI Frame** is the one to look at if wrong sizes are your main problem.

> **The short answer:** start with a free plan and test your own products. Then compare prices at the number of try-ons you expect, not at the starting price. At 1,000 try-ons a month, the same job costs from $50 to $151.

We make [Tryonclick](/business), a try-on tool that is **not** in the Shopify App Store. So we left it out of the ranking and gave it its own part below. We have **not** tested the picture quality of these apps. Unless we link another page, everything here comes from their own App Store pages, read on December 31, 2026.

## The best app for each kind of store

| If you want | Look at | Why |
|---|---|---|
| A good first test for clothes | GenLook | Free plan, sales tracking, $29 for 300 |
| The most store reviews | Antla | 66 reviews, all 5 stars |
| Try-on and size help together | AI Frame | Size charts and size advice on the free plan |
| Prints, straps and swimwear | TryPoint | Says it is made for difficult clothes |
| Glasses, jewelry and clothes | TryOn Virtual | Live camera for glasses, photos for clothes |
| The lowest price for many try-ons | TryOnIA | $49.99 for 2,500, but no reviews yet |

## 8 Shopify virtual try-on apps compared

We read 13 listings. This table has the six with the most reviews, plus two newer apps with low prices.

| App | Rating | Free plan | Cheapest paid plan |
|---|---|---|---|
| [Antla](https://apps.shopify.com/antla) | 5.0 (66) | 7-day trial only | $19.99 for 100 |
| [GenLook](https://apps.shopify.com/genlook-virtual-try-on) | 5.0 (43) | 10 a month | $19.99 for 100 |
| [AI Frame](https://apps.shopify.com/aiframe-virtual-tryon) | 5.0 (41) | 10 a month | $19.99 for 80 |
| [Icona](https://apps.shopify.com/icona) | 4.8 (27) | 10 a month | $14.99 for 150 |
| [TryPoint](https://apps.shopify.com/trypoint) | 5.0 (15) | 20 a month | $19.99 for 100 |
| [TryOn Virtual](https://apps.shopify.com/virtualtryon) | 5.0 (8) | 10 a month | $15 for 150 |
| [Vensa](https://apps.shopify.com/vensa-ai-virtual-try-on) | 5.0 (2) | 10 a month | $14.99 for 100 |
| [TryOnIA](https://apps.shopify.com/tryonia) | None yet | 50 in 14 days, then 5 a month | $9.99 for 200 |

Do not choose by stars alone. Nearly every app here has 5.0, so the **number** of reviews tells you more. Two reviews tell you very little. Sixty-six tell you a lot more.

## What each app really costs a month

This is the cheapest way to reach each number, with extra try-on fees included:

| App | 100 try-ons | 300 try-ons | 1,000 try-ons |
|---|---|---|---|
| TryOnIA | $9.99 | $29.99 | $49.99 |
| GenLook | $19.99 | $29.00 | $79.00 |
| TryOn Virtual | $15.00 | $37.50 | $89.00 |
| Vensa | $14.99 | $35.99 | $99.00 |
| Icona | $14.99 | $36.49 | $99.99 |
| TryPoint | $19.99 | $57.99 | $99.99 |
| Antla | $19.99 | $49.99 | $109.99 |
| AI Frame | $23.19 | $55.19 | $150.99 |

Not sure how many you need? Our [virtual try-on cost guide](/blog/how-much-does-virtual-try-on-cost) shows how to guess it from your visitors.

## The apps, one by one

### GenLook: a good first test

GenLook shows which sales came after a try-on, collects shopper emails and works in many languages. An AI size assistant, still in beta, starts on the $29 plan. The same plan removes GenLook's own branding.

- **Good for:** clothing stores that want to see if try-on brings sales.
- **Check first:** prints and sleeves on your own products. One store owner wrote in a [TryPoint review](https://apps.shopify.com/trypoint/reviews) that GenLook did not copy theirs well. That is one opinion, so test it yourself.

We also have a full [GenLook vs Tryonclick](/compare/genlook) page.

### Antla: the most reviews

Antla has been in the App Store since August 2024, longer than the other five established apps here. It can give a discount to shoppers who try something on, and it has a live try-on.

- **Good for:** stores that want an app with a longer history.
- **Check first:** there is no free plan, only a 7-day trial. Live try-on also uses your allowance fast. On the $19.99 plan, 10 seconds counts as 10 try-ons.

### AI Frame: try-on with size help

AI Frame puts size charts, size advice and try-on in one app. The free plan includes 10 size charts and advice for 50 shoppers a month. It also covers shoes, bags and jewelry.

- **Good for:** stores where the wrong size causes most returns.
- **Check first:** the price. It costs the most of our eight at 1,000 try-ons.

### Icona: a simple plan for small stores

Icona gives you 150 try-ons for $14.99, and it collects emails on every plan, including the free one.

- **Good for:** small stores that need 100 to 150 try-ons a month.
- **Check first:** its listing names English as the only language.

### TryPoint: for difficult clothes

TryPoint uses Google's try-on technology and says it handles lingerie, swimwear, prints and straps well. It says shopper photos are deleted within 24 hours. You can also pay $0.29 for each try-on, with almost no monthly fee.

- **Good for:** patterns, straps and layers, or a store that is not busy yet.
- **Check first:** the jump between plans. There is nothing between 100 and 1,000 try-ons.

### TryOn Virtual: for glasses and jewelry too

This one has a live camera view for glasses, watches and jewelry, and photo try-on for clothes and shoes. It can build a 3D model from your product photos.

- **Good for:** stores that sell clothes and accessories together.
- **Check first:** 3D models cost extra after the first few.

### Vensa and TryOnIA: newer and cheaper

Both arrived in 2026. **TryOnIA** has the lowest prices in our table, but no store has reviewed it yet. **Vensa** has two reviews. A low price is a fair reason to test an app. It is not a reason to skip the test.

## What happens to shopper photos

Your shoppers are sending a photo of themselves, so ask this before you install anything.

- **TryPoint** says photos are deleted within 24 hours and never used to train AI.
- **GenLook** says photos and results are deleted after [7 days at most](https://genlook.app/privacy), and are not used to train AI.
- **The other six:** ask the company, or read the privacy policy linked on its App Store page. Look for the number of days, not only the word "secure".

Then tell your shoppers the answer, next to the button. Our guide to [photo safety in virtual try-on](/blog/virtual-try-on-privacy-body-photos) lists the questions they will ask.

## Where Tryonclick fits

Tryonclick is our own tool. It works on Shopify, but you add it with [one line of code](/install), not from the App Store.

- **It is free for stores in early access.** There is no monthly limit for your store, and each shopper gets 3 try-ons a day.
- **Size advice is included.** It uses your own size chart.
- **It works on any website,** so you can keep it if you leave Shopify.

Photos are removed within 7 days and are not used to train AI. What it does not do: it has no store reviews, it does clothes only, and it does not track sales or collect emails yet. If you need those today, choose one of the apps above. If you want to test try-on with real shoppers before paying anyone, [add it to your store free](/install).

## How to choose in one afternoon

1. **Pick five products.** Take three best sellers, one with a pattern and one long dress or coat.
2. **Install two apps with a free plan.** Test them one at a time, so shoppers never see two buttons.
3. **Use the same photo in both.** Do it on your phone, on mobile data.
4. **Look at the clothes, not the face.** Are the color, the length, the print and the neckline right?
5. **Set a limit.** Find out what happens when your try-ons run out, and whether you can cap the cost.
6. **Check again after 30 days.** Compare your orders and returns with the month before.

Remove the app you did not choose. Our [Shopify try-on checklist](/blog/virtual-try-on-for-shopify-stores) has more questions to ask each company.

## What none of these apps can promise

A try-on picture shows how clothes may look. It does not prove they will fit, so keep a clear size chart on the page. Nobody can promise fewer returns either. We checked the studies in [does virtual try-on reduce returns](/blog/does-virtual-try-on-reduce-returns), and the big numbers mostly come from companies that sell the software.

## Common questions

### What is the best free virtual try-on app for Shopify?

TryPoint has the biggest lasting free plan of our eight, with 20 try-ons a month. GenLook, AI Frame, Icona, TryOn Virtual and Vensa give you 10. Outside our table, [Try-On.AI](https://apps.shopify.com/try-on-ai-virtual-try-on) lists 25 a month, with four reviews. Tryonclick has no monthly limit in early access, but it is not an App Store app.

### Does Shopify have its own virtual try-on?

We did not find a clothing try-on made by Shopify. Stores add it with an app or a line of code.

### Is there a cheaper GenLook alternative?

At 100 try-ons a month, TryOnIA, Icona, Vensa and TryOn Virtual cost less. At 300, GenLook's $29 is the lowest of our eight. At 1,000, only TryOnIA costs less. Tryonclick is free during early access.

### Do I need 3D models of my clothes?

No. These apps work from your normal product photos. Live camera try-on for glasses or jewelry may need a 3D model.

### Will a try-on app slow down my store?

It can, because every app adds code to your page. Test your product page speed before and after with Google's free [PageSpeed Insights](https://pagespeed.web.dev/), and remove the app if the page gets clearly slower.

Want to see what your shoppers would see? Open our [demo store](/demo-store) and try something on.
`),
  },
];
