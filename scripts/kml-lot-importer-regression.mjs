import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../3d/index.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../3d/index.css", import.meta.url), "utf8");
const bridgeSource = fs.readFileSync(new URL("../supersplat-viewer/sogs-bridge.mjs", import.meta.url), "utf8");
const start = source.indexOf("var DEFAULT_LOT_LINE_STYLE");
const end = source.indexOf("var CANYON_VISTA_SOLD_HOTSPOTS");
assert.ok(start >= 0 && end > start, "Could not locate KML lot importer code in 3d/index.js");
const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(
  `${source.slice(start, end)}\n  globalThis.__kmlLotImporter = { parseKmlLotBoundary, buildLotFromKmlBoundary, createDefaultLotDots, createDefaultLotLines, getAdjacentLotVertexName, DEFAULT_INCOGNITO_KML_BOUNDARY, DEFAULT_INCOGNITO_KML_TRANSFORM, DEFAULT_LOT_LINE_STYLE };`,
  sandbox,
);
const { parseKmlLotBoundary, buildLotFromKmlBoundary, createDefaultLotDots, createDefaultLotLines, getAdjacentLotVertexName, DEFAULT_INCOGNITO_KML_BOUNDARY, DEFAULT_INCOGNITO_KML_TRANSFORM, DEFAULT_LOT_LINE_STYLE } = sandbox.__kmlLotImporter;

{
  const kml = `<?xml version="1.0"?><kml><Document><Placemark><LineString><coordinates>-111,45,0 -110.999,45,0 -110.998,45,0 -110.997,45,0 -110.996,45,0</coordinates></LineString></Placemark><Placemark><Polygon><outerBoundaryIs><LinearRing><coordinates>-111.001,45.001,0 -111.000,45.001,0 -111.000,45.000,0 -111.001,45.000,0 -111.001,45.001,0</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>`;
  const b = parseKmlLotBoundary(kml, "polygon-vs-line.kml");
  assert.equal(b.pointCount, 4, "polygon outer ring should win over longer LineString coordinates");
  assert.equal(b.sourceKind, "Polygon outerBoundaryIs");
}
{
  const kml = `<?xml version="1.0"?><kml:kml xmlns:kml="http://www.opengis.net/kml/2.2"><kml:Document><kml:Placemark><kml:Polygon><kml:outerBoundaryIs><kml:LinearRing><kml:coordinates>-111.002,45.002,0 -111.000,45.002,0 -111.000,45.000,0 -111.002,45.000,0 -111.002,45.002,0</kml:coordinates></kml:LinearRing></kml:outerBoundaryIs></kml:Polygon></kml:Placemark></kml:Document></kml:kml>`;
  assert.equal(parseKmlLotBoundary(kml, "namespaced.kml").pointCount, 4, "namespaced KML polygons should parse");
}
{
  const kml = fs.readFileSync(new URL("../3d/assets/brass_lantern_lot_line.kml", import.meta.url), "utf8");
  const parsed = parseKmlLotBoundary(kml, "brass_lantern_lot_line.kml");
  assert.equal(parsed.pointCount, 10, "Brass Lantern bundled KML should parse as the property fixture");
  assert.equal(parsed.sourceKind, "Polygon outerBoundaryIs");
  assert.equal(JSON.stringify(DEFAULT_INCOGNITO_KML_BOUNDARY.rawPoints), JSON.stringify(parsed.rawPoints), "Bundled fallback KML boundary should match parser orientation");
  assert.equal(DEFAULT_INCOGNITO_KML_BOUNDARY.pointCount, parsed.pointCount);
  assert.equal(JSON.stringify(DEFAULT_INCOGNITO_KML_TRANSFORM), JSON.stringify({"x":-0.006,"y":-0.057,"z":0.005,"scale":0.001,"rotation":0}));
  assert.equal(JSON.stringify(createDefaultLotDots()), JSON.stringify([{"name":"KML_V1","position":{"x":-0.029,"y":-0.057,"z":-0.491}},{"name":"KML_V2","position":{"x":0.297,"y":-0.057,"z":-0.49}},{"name":"KML_V3","position":{"x":0.294,"y":-0.057,"z":0.156}},{"name":"KML_V4","position":{"x":0.126,"y":-0.057,"z":0.159}},{"name":"KML_V5","position":{"x":0.087,"y":-0.057,"z":0.361}},{"name":"KML_V6","position":{"x":-0.068,"y":-0.057,"z":0.501}},{"name":"KML_V7","position":{"x":-0.137,"y":-0.057,"z":0.487}},{"name":"KML_V8","position":{"x":-0.235,"y":-0.057,"z":0.429}},{"name":"KML_V9","position":{"x":-0.272,"y":-0.057,"z":0.426}},{"name":"KML_V10","position":{"x":-0.309,"y":-0.057,"z":0.177}}]), "Default lot dots should be generated from the Brass Lantern KML transform");
  assert.equal(JSON.stringify(createDefaultLotLines()), JSON.stringify([{"start":"KML_V1","end":"KML_V2"},{"start":"KML_V2","end":"KML_V3"},{"start":"KML_V3","end":"KML_V4"},{"start":"KML_V4","end":"KML_V5"},{"start":"KML_V5","end":"KML_V6"},{"start":"KML_V6","end":"KML_V7"},{"start":"KML_V7","end":"KML_V8"},{"start":"KML_V8","end":"KML_V9"},{"start":"KML_V9","end":"KML_V10"},{"start":"KML_V10","end":"KML_V1"}]), "Default lot graph should close the Brass Lantern KML boundary");
  const rebuilt = buildLotFromKmlBoundary(parsed, DEFAULT_INCOGNITO_KML_TRANSFORM);
  assert.equal(JSON.stringify(rebuilt.dots), JSON.stringify(createDefaultLotDots()));
  assert.equal(JSON.stringify(rebuilt.lines), JSON.stringify(createDefaultLotLines()));
}
{
  const dots = [{ name: "KML_V1" }, { name: "KML_V2" }, { name: "KML_V3" }];
  const lines = [{ start: "KML_V1", end: "KML_V2" }, { start: "KML_V2", end: "KML_V3" }, { start: "KML_V3", end: "KML_V1" }];
  assert.equal(getAdjacentLotVertexName("KML_V2", 1, dots, lines), "KML_V3");
  assert.equal(getAdjacentLotVertexName("KML_V2", -1, dots, lines), "KML_V1");
}
assert.match(source, /var DEFAULT_INCOGNITO_KML_URL = "assets\/brass_lantern_lot_line\.kml";/, "Default Brass Lantern KML asset path should be explicit in the app");
assert.equal(JSON.stringify(DEFAULT_LOT_LINE_STYLE), JSON.stringify({ color: "#eaffdb", width: 0.004, height: 0.001, opacity: 0.72 }));
assert.match(source, /const \[showLotLines, setShowLotLines\] = \(0, import_react9\.useState\)\(true\);/, "Lot lines should be visible by default");
assert.match(source, /const \[lotLineEditorOpen, setLotLineEditorOpen\] = \(0, import_react9\.useState\)\(false\);/, "Lot line editor should not open just because lot lines are visible");
assert.match(source, /LotLinesOverlay[\s\S]*?enabled: viewerState === "ready" && showLotLines[\s\S]*?editable: lotLineEditorOpen/, "Lot line edit affordances should only show when the editor is open");
assert.match(css, /\.lot-line-editor-panel--collapsed > :not\(\.animation-editor-header\)[\s\S]*?display: none;/, "Collapsed lot line editor should hide heavy controls");
assert.match(source, /var LOT_LINE_KEYBOARD_Y_STEP = 0\.001;/, "Selected lot vertices should move on Y in small keyboard increments");
assert.match(bridgeSource, /window\.parent\.postMessage\(\{ type: "sogs:keyDown", key: event\.key \}, "\*"\)/, "SOGS bridge should forward iframe arrow-key presses");
assert.match(source, /function copyTextToClipboard\(text\)/, "Lot line JSON copy should use shared clipboard helper");
assert.match(source, /source: kmlBoundary \? \{ type: "kml", fileName: kmlBoundary\.fileName, coordinateMode: "relative_0_0" \}/, "Lot line JSON copy should include KML source metadata");
assert.match(bridgeSource, /window\.__sogsLotLineStyle = normalizeLotLineStyle\(d\.style\);/, "Iframe lot line renderer should accept posted style");
assert.match(bridgeSource, /m\.opacityDither = "none";/, "Lot line material should not use opacity dithering");
assert.match(bridgeSource, /m\.depthWrite = true;/, "Lot line material should write depth");
assert.match(bridgeSource, /m\.cull = LOT_LINE_CULL_NONE;/, "Lot line material should be double-sided");
console.log("Brass Lantern KML importer regression checks passed.");
