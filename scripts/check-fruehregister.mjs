// From the repository root run node scripts/check-fruehregister.mjs (Node 22+).
// Compare the searchable evidence with the actual bins served by the map.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

const root = new URL("../public/erfinder/", import.meta.url);
const atlas = new URL("orte/", root);
const register = new URL("fruehregister/", root);
const json = async url => JSON.parse(gunzipSync(await readFile(url)));
const page = await readFile(new URL("fruehregister.html", root), "utf8");
const {version, first, last, sources, reasons, countries, names, rows} = await json(new URL("daten.bin", register));
assert.equal(version, 3);
assert.equal(first, 1416);
assert.equal(last, 1849);
assert.equal(Object.keys(sources).length,15);
const release = await readFile(new URL("register.js", register), "utf8");
assert.ok(page.includes("daten.bin?v="+version) && release.includes("daten.bin?v="+version));
assert.ok(page.includes("register.js?v="+version));
globalThis.location = new URL("https://biest.com/erfinder/weltkarte");
globalThis.fetch = async url => {
  assert.ok(url.href.startsWith(atlas.href));
  url = new URL(url); url.search="";
  return new Response(gunzipSync(await readFile(url)));
};
const { load, read } = await import(new URL("daten.js", atlas));
const { unpack } = await import(new URL("personen.js", atlas));
const meta = await load("index");
const years = new Map(), docs = new Map(), byGoogle = new Map(), spellings = new Set();
const hist = new Map(meta.annual.filter(r => r[0] <= last).map(r => [r[0],r]));
const flat = new Map(meta.names.keys.map((tag,i)=>[JSON.stringify(tag),i]));
const seen = new Set();
const https = url => assert.ok(new URL(url).protocol==="https:" && !/undefined|[?&#]page=NaN/.test(url),url);
const num = n=>n.toLocaleString("de-DE");
const nameTag = names.map(([s,group,region,method,,refs,,tag]) => {
  assert.ok(s && group && region && reasons[method]);
  for(const [url,label] of refs){ https(url); assert.ok(label); }
  const i=flat.get(JSON.stringify(tag));
  assert.ok(Number.isInteger(i) && i>0,s);
  return i;
});
const topics = new Map(meta.topics.map(([id,,fields])=>[id,{fields,bins:new Map()}]));
const key = (y,cc,tag) => (y*256+cc)*256+tag;
let only = 0, authors = 0, classified = 0, previous = first;
for(const r of rows){
  const [y,k,nm,doc,src,cc,place,date,role,,method,url,alt,g,,, ,fields,extras,kind,additional,surnameOnly] = r;
  assert.ok(first<=y && y<=last && y>=previous && hist.has(y),doc);
  previous=y;
  assert.ok(date.startsWith(String(y)) && nm && sources[src] && role && kind && nameTag[k] && countries[cc],doc);
  spellings.add(k);
  assert.ok(!seen.has(doc+"\0"+nm),doc+" "+nm);
  seen.add(doc+"\0"+nm);
  if(!docs.has(doc))docs.set(doc,[y,src,fields.join(","),new Set()]);
  const [dy,ds,df,mentions]=docs.get(doc);
  assert.ok(dy===y && ds===src && df===fields.join(","),doc);
  mentions.add(nm);
  assert.ok(["offen","historisch","cpc"].includes(method));
  assert.equal(method==="offen",!fields.length,doc);
  assert.ok(fields.every(f=>Number.isInteger(f) && f>0 && f<=35),doc);
  assert.ok(!place || cc!=="ZZ",doc);
  if(!years.has(y))years.set(y,{n:0,locations:0,towns:0,tech:0,docs:new Set(),rankable:new Map()});
  const yr=years.get(y);
  yr.n++;yr.docs.add(doc);
  if(place)yr.towns++;
  if(fields.length)yr.tech++;
  if(cc!=="ZZ"){
    yr.locations++;
    if(!surnameOnly)yr.rankable.set(cc,(yr.rankable.get(cc)||0)+1);
  }
  if(surnameOnly)only++;
  if(role==="Urhebervermerk" || sources[src][1]==="Erfindernennung")authors++;
  if(!["open","multi","transregional","absent"].includes(names[k][7][0]))classified++;
  https(url);
  if(alt)https(alt);
  for(const [label,u] of extras){https(u);assert.ok(label);}
  if(src==="frinpi"){
    assert.match(url,/^https:\/\/archives\.inpi\.fr\/ark:55749\/[0-9a-f]{32}$/);
    assert.ok(extras.some(([,u])=>/^https:\/\/francearchives\.gouv\.fr\/fr\/facomponent\/[0-9a-f]{40}$/.test(u)));
  }
  for(const id of [g,...additional].filter(Boolean)){
    assert.equal(byGoogle.get(id)||doc,doc,"Repeated Google number "+id);
    byGoogle.set(id,doc);
  }
  const country=meta.countries.indexOf(cc);
  assert.ok(country>=0 && country<=255);
  const target=key(y,country,nameTag[k]);
  for(const [id,t] of topics){
    if(id!=="alle" && !(id==="offen"?!fields.length:t.fields.some(f=>fields.includes(f))))continue;
    const bin=t.bins.get(target) || [0,0];
    bin[0]++;if(place)bin[1]++;
    t.bins.set(target,bin);
  }
}
assert.equal(spellings.size,names.length);
assert.equal(hist.size,years.size);
assert.equal(years.size,249);
assert.equal(rows.length,57401);
assert.equal(authors,7878);
assert.equal(docs.size,50458);
assert.equal(names.length,20861);
assert.equal(rows.filter(r=>r[0]<1616).length,41);
assert.deepEqual(rows.filter(r=>r[0]<1616&&r[5]!=="ZZ").map(r=>[r[0],r[5]]),[[1469,"IT"],[1594,"IT"]]);
assert.equal(rows[0][2],"Franciscus Petri");
assert.equal(rows.find(r=>r[13])[13],"GB178201321A");
const spain=rows.filter(r=>r[4]==="espriv");
assert.equal(new Set(spain.map(r=>r[3])).size,655);
assert.equal(spain.length,749);
assert.equal(spain.filter(r=>r[5]!=="ZZ").length,435);
assert.equal(spain.filter(r=>r[6]).length,432);
assert.ok(spain.every(r=>r[5]==="ZZ" || r[18].some(([,url])=>url.startsWith("https://www.boe.es/gazeta/"))));
assert.equal(docs.get("ES260H3")[3].size,4);
assert.equal(docs.get("ES737H1")[3].size,3);
assert.equal(new Set(spain.filter(r=>r[3]==="ES120H3").map(r=>r[6])).size,2);
assert.ok(spain.some(r=>r[3]==="ES1H3" && r[8]==="Urhebervermerk"));
assert.equal(byGoogle.get("ES799H3"),"ES796H3");
assert.equal(byGoogle.size,9657);
assert.equal(byGoogle.get("USX5689I1"),byGoogle.get("USX8969I1"));
assert.ok(byGoogle.has("USX8969I1"));
assert.equal(byGoogle.get("GB178201321A"),"GB178201321A");
for(const [y,yr] of years){
  assert.deepEqual(hist.get(y),[y,yr.n,yr.docs.size,yr.locations,yr.towns,yr.tech],"Register vs. annual "+y);
  if(!yr.locations)continue;
  const pick=unpack(await read("top/"+y),y);
  for(const [i,cc] of meta.countries.entries()){
    const top=pick(i);
    assert.equal(top?.eligible||0,yr.rankable.get(cc)||0,"Name-only exclusions "+y+" "+cc);
    for(const entry of top?.rows??[]){
      assert.ok(yr.docs.has(entry.doc),entry.doc);
      https(entry.url);
      if(/^ES\d+H[1-3]$/.test(entry.doc))assert.equal(entry.url,"https://patents.google.com/patent/"+entry.doc+"/en");
      if(y===1469)assert.ok(entry.url.startsWith("https://copyrighthistory.org/"));
      if(y===1594)assert.ok(entry.url.startsWith("https://catalogue.museogalileo.it/"));
      if(/^FR1B/.test(entry.doc))assert.ok(entry.url.startsWith("https://archives.inpi.fr/"));
      if(/^GBE/.test(entry.doc))assert.ok(entry.url.includes("English_Patents_of_Inventions_1617.pdf#page="));
    }
  }
}
for(const [id,t] of topics){
  const layer=await load("themen/"+id);
  for(let i=0;i<layer.n.length;i++){
    const y=meta.annual[layer.year[i]][0];
    if(y>last)continue;
    const k=key(y,layer.cc[i],layer.tag[i]);
    assert.deepEqual(t.bins.get(k),[layer.n[i],layer.tn[i]],id+" "+y+" "+k);
    t.bins.delete(k);
  }
  assert.equal(t.bins.size,0,"Missing bins "+id);
}
for(const n of [byGoogle.size,only,classified])assert.ok(page.includes(num(n)),"Stale count "+num(n));
console.log({years:years.size,topics:topics.size,mentions:rows.length,docs:docs.size,surnames:names.length,only,authors,classified,google:byGoogle.size});
