// Run from the project root with node scripts/check-erfinder.mjs (Node 22+).
// Exercise the real map decoder and both entry points without a web server.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

const root = new URL("../public/erfinder/", import.meta.url);
const atlas = new URL("orte/", root);
const close = (x, y, label) => assert.ok(Math.abs(x - y) < 0.0001, label + " " + x + " vs " + y);
const total = a => a.reduce((x, y) => x + y, 0);
const text = async path => (await readFile(new URL(path, root), "utf8")).replace(/^\uFEFF/, "");
const rows = async path => (await text(path)).trimEnd().split(/\r?\n/).slice(1).map(s => s.split(";"));

globalThis.fetch = async url => {
  assert.ok(url.href.startsWith(atlas.href));
  const compressed = await readFile(new URL(url.pathname.slice(atlas.pathname.length), atlas));
  return new Response(gunzipSync(compressed));
};

const annualCheck = new Map((await rows("orte/pruefung.csv")).map(row => [+row[0], row.map(Number)]));
const landCheck = await rows("orte/international/laender.csv");
const historical = await rows("orte/register.csv");
const page = await text("weltkarte.html");
const include = n => assert.ok(page.includes(n.toLocaleString("de-DE")), "Stale page count " + n);
for (const global of [false, true]) {
  globalThis.location = new URL(global ? "https://biest.com/erfinder/weltkarte?quelle=international" : "https://biest.com/erfinder/weltkarte");
  const { load, read, choices, chooseTags, trend, rankCities, maskTest } =
    await import(new URL("daten.js?check=" + Number(global), atlas));
  const { unpack } = await import(new URL("personen.js", atlas));
  const [m, places, masks, data] = await Promise.all(["index","staedte","masken","themen/alle"].map(load));
  assert.equal(!!m.international, global);
  const filters = choices(m);
  const tags = name => chooseTags(m, filters.origin.find(t => t.id === name));
  const all = tags("alle");
  const n = trend(m, data, all, "n").years;
  const w = trend(m, data, all, "w").years;
  const additional = global && trend(m, data, tags("neu"), "w").years;
  const overlap = global && trend(m, data, tags("treffer"), "w").years;
  const mask = maskTest(m, masks, "alle");
  const city = new Map();
  let eligible = 0;
  for (const [j, [y, count, share, located, local]] of m.annual.entries()) {
    assert.equal(n[j].total, count, "all " + y);
    assert.equal(n[j].located, located, "countries " + y);
    assert.equal(n[j].city, local, "cities " + y);
    close(w[j].total, share, "shares " + y);
    for (const [cc, v] of Object.entries(m.coverage[y])) {
      if (cc === "welt") continue;
      const k = m.countries.indexOf(cc);
      assert.equal(n[j].by[k], v[0], y + " " + cc);
      assert.equal(n[j].towns[k], v[1], y + " " + cc);
    }
    if (global) {
      const qa = annualCheck.get(y);
      assert.equal(qa[1], share);
      assert.equal(qa[1], qa[2] + qa[3]);
      assert.equal(qa[3], qa[4] + qa[5]);
      assert.equal(qa[7], count);
      close(additional[j].total, qa[2], "no overlap " + y);
      close(overlap[j].total, qa[3], "overlap " + y);
      for (let c = 0; c < m.countries.length; c++)
        close(additional[j].by[c] + overlap[j].by[c], w[j].by[c], "balance " + y);
    } else if (located) {
      const find = unpack(await read("top/" + y), y);
      const full = find(255);
      if (full) {
        eligible += full.eligible;
        assert.ok(full.eligible <= located);
        assert.equal(full.rows.length, Math.min(10, full.profiles));
        assert.equal(total(m.countries.map((_, c) => find(c)?.eligible ?? 0)), full.eligible);
        for (const r of full.rows) assert.ok(r.name && r.n > 0 && r.url.startsWith("https://"));
        if (y === 2019) assert.deepEqual([full.rows[0].name,full.rows[0].n], ["Tao Luo",913]);
      }
    }
    if (local) {
      const layer = await load("jahre/" + y);
      const towns = rankCities(layer, places, mask, all, "n");
      assert.equal(total(towns.map(r => r.v)), local);
      close(total(layer.w), w[j].city, "weighted cities " + y);
      if (global && y === 2006) for (const t of towns) city.set(t.id, t.cc + "/" + t.name);
    }
  }
  for (const [i,[key]] of m.topics.entries()) {
    const layer = await load("themen/" + key);
    assert.equal(total(layer.n), m.counts[i], key);
    if (key !== "alle") assert.ok(layer.n.every(v => v > 0));
    if (global) {
      const part = trend(m,layer,all,"n").years;
      const selected = ["direkt","gleich","folge"].map(t=>trend(m,layer,tags(t),"n").years);
      for (let j = 0; j < part.length; j++)
        assert.equal(total(selected.map(s => s[j].total)), part[j].total, "source " + key);
    }
  }
  if (global) {
    for (const [y, code, , count, extra, hits, points, own, equiv, later, fields, weighted] of landCheck) {
      const [a,b,c,d,e,f] = m.coverage[y][code];
      assert.deepEqual([a,b,c,d,e,f], [+count,+points,+fields,+own,+extra,+hits]);
      assert.equal(a, +own + +equiv + +later);
      close(w[+y - 1980].by[m.countries.indexOf(code)], Number(weighted.replace(",", ".")), y + " " + code);
    }
    for (const [id,label] of [[196,"JP/Hirakata"],[361,"KR/Busan"],[34,"CN/Shenzhen"]]) {
      assert.equal(city.get(id), label);
      assert.ok(page.includes("&amp;ort=" + id + "&amp;"));
    }
    const [sum, , , plus] = m.balance;
    for (const v of [sum, plus, sum-plus, m.balance[7]]) include(v);
  } else {
    include(eligible);
    include(m.counts[0]);
    for (const [src,,,mentions,docs,local] of m.extra) {
      const h = historical.filter(row => row[1] === src);
      assert.deepEqual([4,3,6].map(i=>total(h.map(r=>+r[i]))), [mentions,docs,local]);
    }
    include(total(historical.map(r => +r[3])));
    include(total(historical.map(r => +r[4])));
  }
  console.log(global ? "Erstanmeldungen" : "Dokumente", n.length, "Jahrgänge,", m.topics.length, "Fachfilter");
}

const { entries } = JSON.parse(await text("ki-register.json"));
assert.equal(new Set(entries.map(r=>r.id.toLowerCase())).size,entries.length);
assert.equal(new Set(entries.map(r=>r.title)).size,entries.length);
for (const [i,r] of entries.entries()) {
  assert.match(r.id,/^BIEST-[A-Z0-9]+-\d{4}$/);
  assert.equal(new Date(r.date).toISOString().slice(0,10),r.date);
  if (i) assert.ok(entries[i-1].date >= r.date);
  assert.ok(r.machine && r.human && r.event && r.proof && r.role && r.sources.length);
  for (const s of r.sources) assert.ok(s.label && new URL(s.url).protocol === "https:");
  const refs = new Set(r.sources.map(s=>s.url));
  assert.equal(refs.size, r.sources.length);
  for (const p of [...r.teamSites, r.testSite].filter(Boolean))
    assert.ok(p.city && /^[A-Z]{2}$/.test(p.country) && refs.has(p.source));
  for (const u of r.updates)
    assert.ok(u.date >= r.date && refs.has(u.source) && u.event);
}
console.log("KI-Register", entries.length, "Fälle,", total(entries.map(r=>r.sources.length)), "Quellen");

// Retry a lost connection once. A missing file and cancellation stay final.
const { fetchBytes } = await import(new URL("daten.js?check=0", atlas));
const readLocal = globalThis.fetch;
try {
  let calls = 0;
  globalThis.fetch = async () => {
    if (++calls === 1) throw new TypeError("connection reset");
    return new Response("ok");
  };
  assert.equal(new TextDecoder().decode(await fetchBytes("test")), "ok");
  assert.equal(calls, 2);
  calls = 0;
  globalThis.fetch = async () => { calls++; return new Response("", {status:404}); };
  await assert.rejects(() => fetchBytes("test"), /404/);
  assert.equal(calls, 1);
  calls = 0;
  const cancel = new AbortController();
  globalThis.fetch = async () => { calls++; cancel.abort(); throw new TypeError("cancelled"); };
  await assert.rejects(() => fetchBytes("test", cancel.signal), /cancelled/);
  assert.equal(calls, 1);
} finally {
  globalThis.fetch = readLocal;
}
