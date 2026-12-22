// Run from the project root with node scripts/check-inventors-en.mjs.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Script } from "node:vm";

const base = "public/erfinder";
const read = file => readFileSync(join(base,file),"utf8");
const index = read("inventors-en.html");
const { labels, fragments, templates } = JSON.parse(read("english-terms.json"));
const pages = readdirSync(base).filter(f => f.endsWith(".html") && f !== "inventors-en.html");
const englishLinks = [...index.matchAll(/href="(\/erfinder\/[^"]*lang=en[^"]*)"/g)]
  .map(([,href])=>new URL(href.replaceAll("&amp;","&"),"https://biest.com"));
assert(pages.length >= 21);
for (const file of pages) {
  const page = file === "laenderverlauf.html" ? "herkunft" : file.replace(/\.html$/,"");
  assert(read(file).includes("/erfinder/edition.js"),file);
  assert(englishLinks.some(u=>u.pathname.replace(/\.html$/,"")==="/erfinder/"+page && u.searchParams.get("lang")==="en"),page);
}
for (const view of ["zeitreihe","familien"]) {
  assert(englishLinks.some(u=>u.pathname.endsWith("/namensatlas") && u.searchParams.get("ansicht")===view));
}
assert.equal(labels["Namensräume"],"Surname groups");
assert.equal(labels["Familien"],"Families");
assert.equal(labels["Nennungen"],"Mentions");
assert(fragments.every(s=>s && typeof labels[s]==="string"));
for (const [source,target] of Object.entries(templates)) {
  assert.equal(target.split("§").length,source.split("§").length,source);
}
new Script(read("edition.js"));
console.log("English index links checked for",pages.length,"pages and both surname atlas tabs.");
