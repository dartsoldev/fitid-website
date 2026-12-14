/**
 * Tryonclick browser extension (background service worker).
 *
 * Two ways to start a try-on on any store page:
 *   - click the toolbar button: the product photo is found automatically;
 *   - right-click a picture and choose "See this on me": that picture is used.
 *
 * The extension only touches a page when the shopper asks it to (the "activeTab"
 * permission), so it cannot read or change pages on its own. It then runs
 * widget.js, the same script stores use, which opens the Tryonclick panel.
 */
const BASE = "https://www.tryonclick.com";
const MENU_ID = "tryonclick-see-on-me";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: MENU_ID, title: "See this on me (Tryonclick)", contexts: ["image"] });
});

/** Runs inside the page. Returns true when the panel script was already there and has been asked to open. */
function prepare(base, image) {
  if (typeof window.__tryonclickOpen === "function") {
    window.__tryonclickOpen(image || undefined);
    return true;
  }
  window.__tryonclickExtension = { base: base, image: image || "", settings: {} };
  return false;
}

async function start(tab, image) {
  if (!tab || tab.id === undefined) return;
  const target = { tabId: tab.id };
  try {
    const [first] = await chrome.scripting.executeScript({ target, func: prepare, args: [BASE, image || ""] });
    if (!first || first.result !== true) await chrome.scripting.executeScript({ target, files: ["widget.js"] });
  } catch (error) {
    // Browser pages (settings, the extension store, new tab) do not allow extensions; nothing to do there.
    console.warn("Tryonclick cannot run on this page:", error && error.message);
  }
}

chrome.action.onClicked.addListener((tab) => start(tab, ""));

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === MENU_ID) start(tab, info.srcUrl || "");
});
