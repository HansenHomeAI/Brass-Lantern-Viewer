import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../3d/index.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../3d/index.css", import.meta.url), "utf8");
const tapDotsOverlay = source.match(/function TapDotsOverlay\([\s\S]*?\n}\n\n\/\/ components\/sogs-migrated-viewer\/TapPickFeedback\.tsx/)?.[0] || "";

if (!tapDotsOverlay) throw new Error("TapDotsOverlay source block was not found.");
if (!tapDotsOverlay.includes("__sogsProjectWorldPoint")) throw new Error("TapDotsOverlay must use the viewer projection bridge.");
if (tapDotsOverlay.includes("createOverlayPerspectiveCamera") || tapDotsOverlay.includes("syncOverlayCamera")) throw new Error("TapDotsOverlay must not use the old parent-side camera approximation.");
if (!source.includes("TAP_DOT_DEFAULT_MAX_VISIBLE_DISTANCE") || !source.includes("tapDotTargetOpacity")) throw new Error("TapDotsOverlay must include distance threshold behavior.");
if (!source.includes("var TAP_DOT_DEFAULT_MAX_VISIBLE_DISTANCE = 0.24;")) throw new Error("Tap dot default max visible distance must stay at 0.24.");
if ((source.match(/maxVisibleDistance: 0\.24/g) || []).length < 2) throw new Error("Bundled Brass Lantern tap dots must use explicit edited per-dot max visible distances.");
if (!source.includes("maxRadiusFromOrigin: 2")) throw new Error("Brass Lantern viewer radius cap must stay property-specific at 2.");
for (const folderName of ["Main House","Shop"]) {
  if (!source.includes(`caption: "${folderName}"`)) throw new Error(`Expected a Brass Lantern tap dot named after folder: ${folderName}`);
}
for (const expectedPosition of ["position: { x: -0.193602, y: -0.057, z: 0.341913 }","position: { x: 0.455091, y: -0.057, z: 0.414509 }"]) {
  if (!source.includes(expectedPosition)) throw new Error(`Missing edited tap dot position: ${expectedPosition}`);
}
if (!source.includes("9988ace7-373e-4364-ad1c-74662068cd74")) throw new Error("Expected Brass Lantern tap dots to use uploaded Brass Lantern project photo URLs.");
for (const otherProjectId of ["78659e97-7978-43f6-88b8-577e45f182de","97d978ad-6e40-4f4b-97cd-ed7e5d921da5"]) {
  if (source.includes(otherProjectId)) throw new Error(`Brass Lantern viewer should not include photos from other property project ${otherProjectId}.`);
}
const staticPhotoUrlMatches = source.match(/https:\/\/spcprt\.com\/spaces\/media\/users\/d8914320-9061-70dd-72d5-0e5878ed821c\/projects\/9988ace7-373e-4364-ad1c-74662068cd74\/photos\//g) || [];
if (staticPhotoUrlMatches.length !== 86) throw new Error(`Expected all 86 Brass Lantern public photo URLs to be attached to tap dots, found ${staticPhotoUrlMatches.length}.`);
if (!source.includes("var TAP_DOT_IDLE_PRELOAD_COUNT = 1;")) throw new Error("Tap dot layer should idle-preload only the first photo for each tap dot.");
if (!source.includes("var TAP_DOT_OPEN_PRELOAD_AHEAD = 3;")) throw new Error("Tap dot galleries should preload at least the next 3 photos when opened or advanced.");
if (!source.includes('function preloadTapDotImages(urls, startIdx = 0, count = TAP_DOT_OPEN_PRELOAD_AHEAD, priority = "auto")')) throw new Error("Tap dot gallery should have a reusable bounded image preloader.");
if (!source.includes('preloadTapDotImages(urls, idx + 1, TAP_DOT_OPEN_PRELOAD_AHEAD, "high")')) throw new Error("Tap dot gallery should preload the next 3 photos from the active image.");
if (!tapDotsOverlay.includes("requestIdleCallback") || !tapDotsOverlay.includes("TAP_DOT_IDLE_PRELOAD_COUNT")) throw new Error("Tap dot layer should lazy-preload each tap dot's first photo during idle time.");

const tapDotBubbleCss = css.match(/\.tapdot-label-bubble \{[\s\S]*?\n\}/)?.[0] || "";
const tapDotPhotoCss = css.match(/\.tapdot-popup \.tapdot-photo \{[\s\S]*?\n\}/)?.[0] || "";
const tapDotPhotoFadeCss = css.match(/\.tapdot-popup \.tapdot-photo\.fade \{[\s\S]*?\n\}/)?.[0] || "";
const tapDotDotsCss = css.match(/(?:^|\n)\.tapdot-carousel-dots \{[\s\S]*?\n\}/)?.[0] || "";
if (!tapDotBubbleCss.includes("gap: 6px;") || !tapDotBubbleCss.includes("padding: 7px 12px;")) throw new Error("Tap dot pills should keep compact spacing.");
if (!tapDotPhotoCss.includes("cubic-bezier(0.22, 1, 0.36, 1)") || !tapDotPhotoCss.includes("filter 240ms")) throw new Error("Tap dot photo transitions should keep premium easing.");
if (!tapDotPhotoFadeCss.includes("opacity: 0.18;") || !tapDotPhotoFadeCss.includes("translate3d(10px, 0, 0)") || !tapDotPhotoFadeCss.includes("blur(3px)")) throw new Error("Tap dot photo fade state should stay subtle.");
if (!tapDotDotsCss.includes("flex-wrap: wrap;") || !tapDotDotsCss.includes("max-width: 100%;") || !tapDotDotsCss.includes("row-gap: 8px;")) throw new Error("Tap dot carousel dots should wrap into rows.");
console.log("Brass Lantern tap dot overlay regression checks passed.");
