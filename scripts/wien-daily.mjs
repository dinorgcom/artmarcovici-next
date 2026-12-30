// node scripts/wien-daily.mjs [local GeoSphere GeoJSON]
// GeoSphere Austria, klima-v2-1d, Wien Hohe Warte (105), CC BY 4.0.
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const root = new URL("../public/wien-sonne-temperatur/", import.meta.url);
const years = JSON.parse((await readFile(new URL("data.js", root), "utf8")).split(" = ")[1].split(";")[0]);
const start = years[0][0] + "-01-01";
const end = years.at(-1)[0] + "-12-31";
const params = new URLSearchParams({ parameters: "tlmax,so_h,rr", start, end, station_ids: 105, output_format: "geojson" });
const source = "https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1d?" + params;
const payload = process.argv[2] ? JSON.parse(await readFile(process.argv[2], "utf8")) : await fetch(source).then(r => r.json());
const { station, parameters } = payload.features[0].properties;
assert.equal(Number(station), 105);
const series = ["tlmax", "so_h", "rr"].map(k => parameters[k].data);
let index = 0;
const output = {};
for (const [year, count, days, complete, sunshine, peak] of years) {
  const values = [];
  let pairs = 0, hours = 0, high = -Infinity;
  for (let d = 0; d < days; d++, index++) {
    const date = new Date(Date.UTC(year, 0, d + 1)).toISOString().slice(0, 10);
    assert.equal(payload.timestamps[index].slice(0, 10), date);
    const [t, s, r] = series.map(a => a[index]);
    assert.ok(t === null || (Number.isFinite(t) && t >= -50 && t <= 55));
    assert.ok(s === null || (Number.isFinite(s) && s >= 0 && s <= 24));
    assert.ok(r === null || (Number.isFinite(r) && (r === -1 || r >= 0)));
    if (t !== null && s !== null) {
      pairs++;
      hours += s;
      high = Math.max(high, t);
    }
    // One triple per calendar day, including leap days. rr=-1 dry, rr=0 trace.
    values.push(t, s, r);
  }
  assert.equal(pairs, count, String(year));
  if (complete) {
    assert.equal(Math.round(hours * 10) / 10, sunshine, String(year));
    assert.equal(high, peak, String(year));
  }
  output[year] = values;
}
assert.equal(index, payload.timestamps.length);
await writeFile(new URL("daily.json", root), JSON.stringify(output).replaceAll('],"', '],\n"') + "\n");
console.log(index + " days checked against " + years.length + " annual records");
