import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../3d/index.js", import.meta.url), "utf8");
const tapDotsOverlay = source.match(/function TapDotsOverlay\([\s\S]*?\n}\n\n\/\/ components\/sogs-migrated-viewer\/TapPickFeedback\.tsx/)?.[0] || "";
assert.ok(tapDotsOverlay, "TapDotsOverlay source block should exist");
assert.match(source, /var TAP_DOT_DEFAULT_MAX_VISIBLE_DISTANCE = 0\.24;/, "Tap dots should keep the conservative default max visible distance");
assert.match(source, /var TAP_DOT_OPACITY_ANIMATION_MS = 400;/, "Tap dots should use a fixed 400ms opacity animation duration");
assert.match(source, /function tapDotMaxVisibleDistance\(tapDot\)/, "Tap dots should resolve per-dot max visible distance");
assert.match(source, /function tapDotTargetOpacity\(distance, minDistance, maxDistance\)/, "Tap dot distance should resolve to a binary threshold target opacity");
assert.match(source, /function tapDotAnimatedOpacity\(current, target, deltaMs\)/, "Tap dots should smooth opacity changes");
assert.match(tapDotsOverlay, /const maxDistance = tapDotMaxVisibleDistance\(td\);/, "TapDotsOverlay should use per-dot max visible distance");
assert.match(tapDotsOverlay, /const targetOpacity = tapDotTargetOpacity\(distance, minDistance, maxDistance\);/, "TapDotsOverlay should use a binary distance threshold");
assert.doesNotMatch(tapDotsOverlay, /fadeDistance/, "TapDotsOverlay should not make opacity proportional to distance inside a fade band");
for (const caption of ["Main House","Shop"]) {
  assert.match(source, new RegExp(`caption: "${caption}"[\\s\\S]*?maxVisibleDistance: 0\\.32`), `Brass Lantern ${caption} should have edited per-dot max visible distance`);
}
const constants = source.match(/var TAP_DOT_DEFAULT_MIN_DISTANCE[\s\S]*?var TAP_DOT_OPACITY_ANIMATION_MS = [^;]+;/)?.[0] || "";
const maxVisibleFn = source.match(/function tapDotMaxVisibleDistance\(tapDot\) \{[\s\S]*?\n\}/)?.[0] || "";
const targetOpacityFn = source.match(/function tapDotTargetOpacity\(distance, minDistance, maxDistance\) \{[\s\S]*?\n\}/)?.[0] || "";
const animatedOpacityFn = source.match(/function tapDotAnimatedOpacity\(current, target, deltaMs\) \{[\s\S]*?\n\}/)?.[0] || "";
const blurFn = source.match(/function tapDotBlurForOpacity\(opacity\) \{[\s\S]*?\n\}/)?.[0] || "";
assert.ok(constants && maxVisibleFn && targetOpacityFn && animatedOpacityFn && blurFn, "Tap dot distance helpers should be extractable");
const { tapDotMaxVisibleDistance, tapDotTargetOpacity, tapDotAnimatedOpacity, tapDotBlurForOpacity } = new Function(`${constants}\n${maxVisibleFn}\n${targetOpacityFn}\n${animatedOpacityFn}\n${blurFn}\nreturn { tapDotMaxVisibleDistance, tapDotTargetOpacity, tapDotAnimatedOpacity, tapDotBlurForOpacity };`)();
assert.equal(tapDotMaxVisibleDistance({ maxVisibleDistance: 1.2 }), 1.2);
assert.equal(tapDotMaxVisibleDistance({ maxDistance: 2.25 }), 2.25);
assert.equal(tapDotMaxVisibleDistance({}), 0.24);
assert.equal(tapDotTargetOpacity(1.2, 0.06, 1.2), 1);
assert.equal(tapDotTargetOpacity(1.21, 0.06, 1.2), 0);
assert.equal(tapDotAnimatedOpacity(1, 0, 200), 0.5);
assert.equal(tapDotBlurForOpacity(0), 6);
assert.equal(tapDotBlurForOpacity(1), 0);
console.log("Brass Lantern tap dot distance regression checks passed.");
