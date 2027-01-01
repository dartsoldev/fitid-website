/*!
 * Tryonclick store widget.
 *
 * Add one line to a product page:
 *
 *   <script src="https://www.tryonclick.com/widget.js" async></script>
 *
 * It adds a "See it on me" button. The button opens the Tryonclick try-on panel
 * for this product, and the finished picture is shown in place of the product photo.
 *
 * Optional settings on the script tag:
 *   data-image="CSS selector"    the product <img> to use (default: found automatically)
 *   data-target="CSS selector"   put the button after this element (default: floating button)
 *   data-key="tk_..."            your store key from the Tryonclick dashboard (counts try-ons for your store)
 *   data-label="See it on me"    the button text
 *   data-color="#243dff"         the button colour
 *   data-variants="CSS selector" the same product in other colours: <img> elements, or any
 *                                elements with a data-tryonclick-image="https://..." attribute.
 *                                Their pictures are made in the background so switching is instant.
 *   data-outfit="CSS selector"   products that go with this one ("wear it with"), given the same way.
 *                                After a try-on, one tap adds a piece to the same picture.
 *
 * Optional size chart: paste the <script type="application/json" data-tryonclick-sizes> line
 * from https://www.tryonclick.com/install into the page. Shoppers then get your real sizes.
 *
 * Sales after a try-on: put this on your thank-you (order confirmation) page instead. It shows
 * no button; it tells your dashboard about the order, so you can see sales made after a try-on.
 *   data-order="1001"            the order number
 *   data-total="59.90"           the order total
 *   data-currency="USD"          optional, default USD
 *   data-products="/products/a,/products/b"   optional: the products' page links
 * With a store key, the button keeps a random shopper id in this website's browser storage (no
 * name, email or card) so an order can be matched to a try-on by the same shopper.
 */
(function () {
  "use strict";
  if (window.__tryonclickWidget) return;
  window.__tryonclickWidget = true;

  // The Tryonclick browser extension runs this same file with its own settings instead of a script tag.
  var extension = window.__tryonclickExtension || null;
  var script = document.currentScript;
  if (!extension && (!script || !script.src)) return;
  var base = extension ? extension.base : new URL(script.src).origin;
  // The bare domain redirects to www; the panel must be opened on the address it really lives at.
  if (base === "https://tryonclick.com") base = "https://www.tryonclick.com";
  var settings = (extension ? extension.settings : script.dataset) || {};
  var validKey = settings.key && /^tk_[A-Za-z0-9_-]{20,40}$/.test(settings.key) ? settings.key : "";

  // A random id for this shopper on this store's website (only with a store key).
  function visitorId() {
    if (!validKey) return "";
    try {
      var id = localStorage.getItem("tryonclick_visitor");
      if (id && /^[A-Za-z0-9_-]{16,40}$/.test(id)) return id;
      var bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      id = Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      localStorage.setItem("tryonclick_visitor", id);
      return id;
    } catch {
      return "";
    }
  }
  var visitor = visitorId();

  /** Tell the store's dashboard about a visit or an order. Fire and forget. */
  function report(body) {
    if (!validKey) return;
    body.key = validKey;
    if (visitor) body.visitor = visitor;
    var url = base + "/api/stores/events";
    var text = JSON.stringify(body);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([text], { type: "text/plain" }))) return;
    } catch {
      // fall through to fetch
    }
    try {
      fetch(url, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: text });
    } catch {
      // nothing to do: the shopper must never notice
    }
  }

  // Thank-you page: report the order, show nothing.
  if (!extension && settings.order) {
    report({ type: "order", order: settings.order, total: settings.total, currency: settings.currency, products: settings.products });
    return;
  }

  // One visit per shopper per day, so the dashboard can compare buyers with and without a try-on.
  (function () {
    if (extension || !visitor) return;
    try {
      var today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem("tryonclick_seen") === today) return;
      localStorage.setItem("tryonclick_seen", today);
    } catch {
      return;
    }
    report({ type: "visit" });
  })();

  var label = settings.label || "See it on me";
  var color = settings.color || "#243dff";
  var FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  var overlay = null;
  var frame = null;
  var product = null; // { img, src, srcset, sizes }
  var tryOnUrl = null;
  var chip = null;
  var showingTryOn = false;
  var lastFocus = null;

  function css(element, styles) {
    for (var key in styles) element.style.setProperty(key, styles[key], "important");
    return element;
  }

  function absolute(url) {
    try {
      return new URL(url, location.href).href;
    } catch {
      return "";
    }
  }

  function visibleArea(img) {
    var rect = img.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 120) return 0;
    var style = getComputedStyle(img);
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) return 0;
    return rect.width * rect.height;
  }

  /** The product photo: the chosen selector, else the page's share image, else the largest picture. */
  function findProductImage() {
    if (settings.image) {
      var chosen = document.querySelector(settings.image);
      if (chosen && chosen.tagName === "IMG") return chosen;
    }
    var images = Array.prototype.slice.call(document.images);
    var meta = document.querySelector('meta[property="og:image"], meta[name="og:image"]');
    var shareName = meta && meta.content ? absolute(meta.content).split("?")[0].split("/").pop() : "";
    var best = null;
    var bestScore = 0;
    images.forEach(function (img) {
      var area = visibleArea(img);
      if (!area) return;
      var source = img.currentSrc || img.src || "";
      // Prefer the picture the store itself marks as the product's share image.
      var score = area * (shareName && source.indexOf(shareName) !== -1 ? 4 : 1);
      if (score > bestScore) {
        bestScore = score;
        best = img;
      }
    });
    return best;
  }

  function garmentUrl(img) {
    var url = absolute(img.currentSrc || img.src || "");
    return /^https?:\/\//.test(url) ? url : "";
  }

  /** Image links found by a selector setting (at most 4), without the main product image. */
  function linksFrom(selector, mainUrl) {
    if (!selector) return [];
    var urls = [];
    var nodes;
    try {
      nodes = document.querySelectorAll(selector);
    } catch {
      return [];
    }
    Array.prototype.forEach.call(nodes, function (node) {
      var raw = node.getAttribute("data-tryonclick-image") || (node.tagName === "IMG" ? node.currentSrc || node.src : "");
      var url = raw ? absolute(raw) : "";
      if (/^https?:\/\//.test(url) && url !== mainUrl && urls.indexOf(url) === -1 && urls.length < 4) urls.push(url);
    });
    return urls;
  }

  /** The store's own size chart, if the page carries one (made on tryonclick.com/install). */
  function sizeChart() {
    var node = document.querySelector("script[data-tryonclick-sizes]");
    if (!node) return null;
    try {
      return JSON.parse(node.textContent || "");
    } catch {
      return null;
    }
  }

  function makeButton(floating) {
    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-tryonclick-button", "");
    button.innerHTML =
      '<svg width="18" height="18" viewBox="6 6 68 68" aria-hidden="true" focusable="false" style="flex:none">' +
      '<path d="M10 24v-8a6 6 0 0 1 6-6h8M56 10h8a6 6 0 0 1 6 6v8M70 56v8a6 6 0 0 1-6 6h-8M24 70h-8a6 6 0 0 1-6-6v-8" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M31 22l-13 8 5 10 6-3v22h22V37l6 3 5-10-13-8c-2 6-16 6-18 0z" fill="currentColor"/></svg>';
    button.appendChild(document.createTextNode(label));
    css(button, {
      display: "inline-flex",
      "align-items": "center",
      "justify-content": "center",
      gap: "8px",
      height: "48px",
      padding: "0 20px",
      border: "0",
      "border-radius": "10px",
      background: color,
      color: "#fff",
      font: "600 16px/1 " + FONT,
      cursor: "pointer",
      "box-shadow": floating ? "0 8px 24px rgba(17,24,39,.25)" : "none",
      "-webkit-tap-highlight-color": "transparent",
    });
    if (floating) css(button, { position: "fixed", right: "16px", bottom: "16px", "z-index": "2147483000" });
    else css(button, { width: "100%", margin: "10px 0" });
    button.addEventListener("click", function () {
      open();
    });
    return button;
  }

  function remember(img, url) {
    return {
      img: img,
      url: url,
      src: img ? img.getAttribute("src") : null,
      srcset: img ? img.getAttribute("srcset") : null,
      sizes: img ? img.getAttribute("sizes") : null,
    };
  }

  /** The <img> on the page showing this picture, if there is one. */
  function imageByUrl(url) {
    var images = Array.prototype.slice.call(document.images);
    for (var i = 0; i < images.length; i++) {
      if (absolute(images[i].currentSrc || "") === url || absolute(images[i].src || "") === url) return images[i];
    }
    return null;
  }

  /**
   * Open the try-on panel. With no argument the product photo is found on the page.
   * `wantedUrl` (used by the browser extension) picks one particular picture instead.
   */
  function open(wantedUrl) {
    if (overlay) return;
    var wanted = typeof wantedUrl === "string" && wantedUrl ? absolute(wantedUrl) : "";
    if (wanted) {
      if (!product || product.url !== wanted) {
        if (showingTryOn) show(false);
        product = remember(imageByUrl(wanted), /^https?:\/\//.test(wanted) ? wanted : "");
        showingTryOn = false;
      }
    } else {
      // While a try-on is on the page, the product photo is the one we already swapped.
      var img = (showingTryOn && product && product.img) || findProductImage();
      if (img && (!product || product.img !== img)) {
        // Remember the original picture once, so "Show original" always goes back to it.
        product = remember(img, garmentUrl(img));
        showingTryOn = false;
      }
      if (!img) product = null;
    }
    var url = product ? product.url : "";
    if (!url) {
      window.alert("Sorry, we could not find the product photo on this page.");
      return;
    }
    lastFocus = document.activeElement;

    overlay = css(document.createElement("div"), {
      position: "fixed",
      inset: "0",
      "z-index": "2147483001",
      background: "rgba(17,24,39,.55)",
      display: "flex",
      "align-items": "flex-end",
      "justify-content": "center",
    });
    overlay.setAttribute("data-tryonclick-overlay", "");
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close();
    });

    frame = document.createElement("iframe");
    frame.title = "Tryonclick virtual try-on";
    frame.allow = "clipboard-write; web-share";
    frame.src =
      base +
      "/embed?garment=" +
      encodeURIComponent(url) +
      "&origin=" +
      encodeURIComponent(location.origin) +
      (validKey ? "&key=" + encodeURIComponent(validKey) : "") +
      (validKey && visitor ? "&visitor=" + visitor + "&page=" + encodeURIComponent(location.pathname) : "") +
      linksFrom(settings.variants, url)
        .map(function (other) {
          return "&more=" + encodeURIComponent(other);
        })
        .join("") +
      linksFrom(settings.outfit, url)
        .map(function (other) {
          return "&outfit=" + encodeURIComponent(other);
        })
        .join("");
    var wide = window.innerWidth >= 720;
    css(frame, {
      width: wide ? "min(760px, 94vw)" : "100%",
      height: wide ? "min(900px, 92vh)" : "92vh",
      border: "0",
      background: "#fff",
      "border-radius": wide ? "18px" : "18px 18px 0 0",
      "margin-bottom": wide ? "4vh" : "0",
      "box-shadow": "0 20px 60px rgba(0,0,0,.35)",
      "color-scheme": "light",
    });
    overlay.appendChild(frame);
    document.body.appendChild(overlay);
    document.documentElement.style.setProperty("overflow", "hidden");
  }

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    frame = null;
    document.documentElement.style.removeProperty("overflow");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function restore(attribute, value) {
    if (!product.img) return;
    if (value === null) product.img.removeAttribute(attribute);
    else product.img.setAttribute(attribute, value);
  }

  function show(tryOn) {
    // A picture chosen through the extension may not be an <img> we can swap; then only the panel shows it.
    if (!product || !product.img || !tryOnUrl) return;
    showingTryOn = tryOn;
    if (tryOn) {
      // srcset would win over src, so it is taken off while the try-on is shown.
      product.img.removeAttribute("srcset");
      product.img.removeAttribute("sizes");
      product.img.src = tryOnUrl;
      css(product.img, { "object-fit": "contain" });
    } else {
      restore("srcset", product.srcset);
      restore("sizes", product.sizes);
      restore("src", product.src);
      product.img.style.removeProperty("object-fit");
    }
    if (chip) chip.textContent = tryOn ? "Show original photo" : "Show my try-on";
  }

  function addChip() {
    if (chip) return;
    chip = document.createElement("button");
    chip.type = "button";
    chip.setAttribute("data-tryonclick-chip", "");
    css(chip, {
      position: "fixed",
      left: "16px",
      bottom: "16px",
      "z-index": "2147483000",
      height: "40px",
      padding: "0 16px",
      border: "1px solid #e5e7eb",
      "border-radius": "999px",
      background: "#fff",
      color: "#111827",
      font: "600 14px/1 " + FONT,
      cursor: "pointer",
      "box-shadow": "0 6px 18px rgba(17,24,39,.18)",
    });
    chip.addEventListener("click", function () {
      show(!showingTryOn);
    });
    document.body.appendChild(chip);
  }

  window.addEventListener("message", function (event) {
    // Only trust messages from the Tryonclick panel this widget opened.
    if (event.origin !== base || !frame || event.source !== frame.contentWindow) return;
    var data = event.data || {};
    if (data.type === "tryonclick:close") close();
    if (data.type === "tryonclick:ready") {
      var chart = sizeChart();
      if (chart) frame.contentWindow.postMessage({ type: "tryonclick:sizes", chart: chart }, base);
    }
    if (data.type === "tryonclick:result" && data.image instanceof Blob && /^image\//.test(data.image.type)) {
      if (tryOnUrl) URL.revokeObjectURL(tryOnUrl);
      tryOnUrl = URL.createObjectURL(data.image);
      if (product && product.img) {
        addChip();
        show(true);
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") close();
  });

  function start() {
    if (extension) {
      // No button on the page: the extension's toolbar button and right-click menu open the panel.
      window.__tryonclickOpen = open;
      open(extension.image);
      return;
    }
    var target = settings.target ? document.querySelector(settings.target) : null;
    if (target && target.parentNode) target.parentNode.insertBefore(makeButton(false), target.nextSibling);
    else document.body.appendChild(makeButton(true));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
