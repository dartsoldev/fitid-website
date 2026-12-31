import { NextResponse, type NextRequest } from "next/server";
import { adminFrameAncestors, cleanShopDomain, shopifyConfig } from "@/lib/shopify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The Tryonclick page inside the Shopify admin (the app's "App URL").
 *
 * It is a plain page rather than part of the website's layout because Shopify's App Bridge script
 * must load first, in <head>, and the page may only be shown inside this shop's admin.
 */
export function GET(request: NextRequest) {
  const config = shopifyConfig();
  const shop = cleanShopDomain(request.nextUrl.searchParams.get("shop"));
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdn.shopify.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "connect-src 'self' https://*.shopify.com https://*.shopifycloud.com",
    `frame-ancestors ${adminFrameAncestors(shop)}`,
    "base-uri 'self'",
    "object-src 'none'",
  ].join("; ");
  return new NextResponse(page(config?.apiKey ?? ""), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": csp,
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function page(apiKey: string): string {
  const key = apiKey.replace(/[^A-Za-z0-9_-]/g, "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="shopify-api-key" content="${key}">
<script src="https://cdn.shopify.com/shopifycloud/app-bridge.js"></script>
<title>Tryonclick</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f1f1f1; color: #303030; font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 24px 16px 48px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  h2 { font-size: 15px; margin: 0 0 8px; }
  p { margin: 0 0 8px; }
  .muted { color: #616161; }
  .card { background: #fff; border-radius: 12px; box-shadow: 0 1px 0 rgba(0,0,0,.07), 0 0 0 1px rgba(0,0,0,.06); padding: 16px 20px; margin-top: 16px; }
  .row { display: flex; gap: 16px; flex-wrap: wrap; }
  .stat { flex: 1 1 160px; }
  .stat b { display: block; font-size: 22px; }
  ol { margin: 0; padding-left: 20px; }
  li { margin: 4px 0; }
  .button { display: inline-block; margin-top: 12px; background: #303030; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font: inherit; font-weight: 600; cursor: pointer; text-decoration: none; }
  .badge { display: inline-block; border-radius: 8px; padding: 1px 8px; font-size: 12px; font-weight: 600; background: #cdfee1; color: #0c5132; }
  .badge.off { background: #ffe0db; color: #8e1f0b; }
  .error { color: #8e1f0b; }
  .plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 8px; }
  .plan { border: 1px solid #e3e3e3; border-radius: 10px; padding: 12px; }
  .plan.current { border-color: #303030; box-shadow: inset 0 0 0 1px #303030; }
  .plan b { display: block; font-size: 15px; }
  .plan .price { font-size: 18px; font-weight: 700; margin: 4px 0; }
  .plan .button { margin-top: 8px; width: 100%; }
  .plan .button[disabled] { background: #e3e3e3; color: #616161; cursor: default; }
  a { color: #005bd3; }
  code { background: #f1f1f1; border-radius: 4px; padding: 1px 5px; font-size: 13px; }
</style>
</head>
<body>
<main>
  <h1>Tryonclick virtual try-on</h1>
  <p class="muted">Shoppers upload a photo and see your clothes on themselves before they buy.</p>
  <div id="status" class="card"><p>Connecting your shop…</p></div>
  <div id="app" hidden>
    <div class="card">
      <h2>Your shop <span id="badge" class="badge">On</span></h2>
      <div class="row">
        <div class="stat"><span class="muted">Try-ons this month</span><b id="used">0</b></div>
        <div class="stat"><span class="muted">Plan</span><b id="plan">Free</b></div>
      </div>
    </div>
    <div class="card">
      <h2>Plan</h2>
      <p class="muted">Paid plans are added to your Shopify bill every 30 days. You can change or cancel at any time here.</p>
      <div id="plans" class="plans"></div>
      <p id="plan-error" class="error" hidden></p>
    </div>
    <div class="card">
      <h2>Add the button to your product page</h2>
      <ol>
        <li>Click <b>Add the button</b>. Your theme editor opens on a product page.</li>
        <li>The <b>Try it on</b> block is added under your product details. Move it where you like, for example under <b>Add to cart</b>.</li>
        <li>Click <b>Save</b>. The button now shows on every product that uses this page.</li>
      </ol>
      <a id="editor" class="button" target="_top" href="#">Add the button</a>
      <p class="muted" style="margin-top:12px">You can change the button's words and color in the block's settings. To remove it, delete the block or uninstall the app: nothing is left in your theme.</p>
    </div>
    <div class="card">
      <h2>Good to know</h2>
      <p>Your shop's Tryonclick key is set up for you. There is nothing to copy or paste.</p>
      <p>Shoppers' photos are used only to make their picture. See our <a href="https://www.tryonclick.com/privacy" target="_blank" rel="noopener">Privacy Policy</a> and <a href="https://www.tryonclick.com/terms" target="_blank" rel="noopener">Terms</a>.</p>
      <p>Questions? <a href="https://www.tryonclick.com/contact" target="_blank" rel="noopener">Contact us</a>.</p>
    </div>
  </div>
</main>
<script>
(function () {
  var statusBox = document.getElementById("status");
  function fail(message) {
    statusBox.innerHTML = "";
    var p = document.createElement("p");
    p.className = "error";
    p.textContent = message;
    statusBox.appendChild(p);
  }
  if (!window.shopify || !window.shopify.idToken) {
    fail("Please open Tryonclick from your Shopify admin (Apps > Tryonclick).");
    return;
  }
  function call(path, body) {
    return window.shopify.idToken().then(function (token) {
      return fetch(path, {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(body || {}),
      });
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data && data.error ? data.error : "Something went wrong. Please reload the page.");
        return data;
      });
    });
  }
  function money(cents) { return cents ? "$" + (cents / 100).toFixed(2) + " / 30 days" : "Free"; }
  function showPlans(plans) {
    var box = document.getElementById("plans");
    var planError = document.getElementById("plan-error");
    box.innerHTML = "";
    plans.forEach(function (plan) {
      var card = document.createElement("div");
      card.className = "plan" + (plan.current ? " current" : "");
      var name = document.createElement("b");
      name.textContent = plan.name;
      var price = document.createElement("div");
      price.className = "price";
      price.textContent = money(plan.priceCents);
      var limit = document.createElement("div");
      limit.className = "muted";
      limit.textContent = plan.monthlyTryOns ? plan.monthlyTryOns + " try-ons a month" : "No monthly cap while in early access";
      var button = document.createElement("button");
      button.className = "button";
      button.type = "button";
      button.textContent = plan.current ? "Your plan" : plan.priceCents ? "Choose " + plan.name : "Switch to free";
      button.disabled = plan.current;
      button.addEventListener("click", function () {
        if (!plan.priceCents && !window.confirm("Cancel your paid plan and switch to the free plan?")) return;
        button.disabled = true;
        button.textContent = "One moment…";
        planError.hidden = true;
        call("/api/shopify/billing", { plan: plan.id }).then(function (result) {
          // Shopify's own page asks the owner to approve the charge, then sends them back here.
          if (result.confirmationUrl) window.open(result.confirmationUrl, "_top");
          else load();
        }).catch(function (error) {
          planError.textContent = error.message;
          planError.hidden = false;
          load();
        });
      });
      card.appendChild(name);
      card.appendChild(price);
      card.appendChild(limit);
      card.appendChild(button);
      box.appendChild(card);
    });
  }
  function load() { return call("/api/shopify/session").then(show).catch(function (error) { fail(error && error.message ? error.message : "Something went wrong. Please reload the page."); }); }
  function show(data) {
    statusBox.hidden = true;
    document.getElementById("app").hidden = false;
    document.getElementById("used").textContent = String(data.tryOnsThisMonth) + (data.monthlyTryOns ? " of " + data.monthlyTryOns : "");
    document.getElementById("plan").textContent = data.store.planName;
    document.getElementById("editor").href = data.themeEditorUrl;
    showPlans(data.plans || []);
    if (data.store.status !== "active") {
      var badge = document.getElementById("badge");
      badge.textContent = "Paused";
      badge.className = "badge off";
    }
  }
  load();
})();
</script>
</body>
</html>`;
}
