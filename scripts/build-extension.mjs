/**
 * Build the Tryonclick browser extension into ./dist-extension (ready to load in Chrome
 * with "Load unpacked", or to zip for the Chrome Web Store).
 *
 *   npm run build:extension
 *
 * The extension ships its own copy of public/widget.js, because store rules do not
 * allow an extension to download its code from a website.
 */
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "extension");
const out = path.join(root, "dist-extension");

// Same mark as the site favicon: blue tile, white frame and shirt.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="28" fill="#243DFF"/>
  <g transform="translate(18 18) scale(1.15)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 24v-8a6 6 0 0 1 6-6h8M56 10h8a6 6 0 0 1 6 6v8M70 56v8a6 6 0 0 1-6 6h-8M24 70h-8a6 6 0 0 1-6-6v-8"/>
    <path d="M31 22l-13 8 5 10 6-3v22h22V37l6 3 5-10-13-8c-2 6-16 6-18 0z" fill="#fff" stroke="none"/>
  </g>
</svg>`;

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "icons"), { recursive: true });

await copyFile(path.join(source, "manifest.json"), path.join(out, "manifest.json"));
await copyFile(path.join(source, "background.js"), path.join(out, "background.js"));
await copyFile(path.join(root, "public", "widget.js"), path.join(out, "widget.js"));
for (const size of [16, 32, 48, 128]) {
  await sharp(Buffer.from(icon)).resize(size, size).png().toFile(path.join(out, "icons", `icon-${size}.png`));
}

const manifest = JSON.parse(await readFile(path.join(out, "manifest.json"), "utf8"));
await writeFile(path.join(out, "README.txt"), `Tryonclick browser extension ${manifest.version}\n\nTo try it: open chrome://extensions, turn on "Developer mode", choose "Load unpacked" and pick this folder.\n`);
console.log(`Extension ${manifest.version} built in ${out}`);
