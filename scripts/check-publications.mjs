// Run from the project root with node scripts/check-publications.mjs (Node 22+).
// Cross-check the 66-year sample, map, surname register and extra evidence.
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
}
globalThis.location = new URL("https://biest.com/erfinder/weltkarte?quelle=publikationen");
const {load, read, choices, chooseTags, trend} = await import(new URL("daten.js",atlas));
const {unpack} = await import(new URL("personen.js",atlas));
const reg = async key => JSON.parse(gunzipSync(await readFile(new URL("patentregister-1960/"+key+".bin",root))));
const m = await load("index");
const all = chooseTags(m,choices(m).origin.find(v=>v.id==="alle"));
const data = await load("themen/alle");
const n = trend(m,data,all,"n").years;
const w = trend(m,data,all,"w").years;
const series = await reg("reihen");
assert.deepEqual(series,(await rows("patentregister-1960/amtsreihen.csv")).map(row=>row.map((s,i)=>i===1||i===7?s:Number(s))));
assert.equal(total(series.map(r=>r[2])),79590135);
assert.equal(total(series.map(r=>r[3])),72508622);
assert.equal(m.annual.length,66);
const add = await reg("fruehe-orte");
assert.equal(add.length,31990);
assert.equal(add.filter(r=>r[1]==="JP"&&r[0]===1962).length,93);
const extra = new Set(add.map(r=>r[2]));
assert.equal(extra.size,15381);
for(const [i,[key]] of m.topics.entries()){
  const layer = await load("themen/"+key);
  assert.equal(total(layer.n),m.counts[i],key);
}
const jun=await rows("patentregister-1960/jun.csv");
const chars=await rows("patentregister-1960/originalschrift.csv");
const charMap=new Map(chars.map(([pub,name,original])=>[pub+"|"+name,original]));
const junSet=new Set(jun.map(([y,pub,name])=>y+"|"+pub+"|"+name));
assert.equal(junSet.size,16554);
assert.equal(jun.filter(r=>r[0]==="2024").length,1987);
assert.equal(jun.filter(r=>r[5]).length,261);
assert.equal(new Set(jun.map(r=>r[1])).size,16176);
assert.equal(charMap.size,chars.length);
assert.equal(charMap.get("CN118282560A|Jun Xiong"),"熊骏");
let year=1960;
for(const lo of [1960,1980,2000,2010,2015,2020,2023]){
  const r = await reg(lo+"/daten");
  const [names,flat] = await reg(lo+"/namen");
  assert.equal(names.length,r.stats[0]);
  assert.deepEqual(r.names,m.names);
  assert.deepEqual(r.countries,m.countries);
  for(let id=0;id<names.length;id+=r.proofSize){
    const proofs=await reg(lo+"/belege/"+id/r.proofSize);
    assert.equal(proofs.length,Math.min(r.proofSize,names.length-id));
  }
  const years=new Map();
  for(let i=0;i<flat.length;i+=7){
    const y=flat[i+1];
    if(!years.has(y))years.set(y,new Uint32Array(names.length));
    years.get(y)[flat[i]]+=flat[i+6];
  }
  for(const [y,docs,num,located] of r.years){
    assert.equal(y,year++);
    const i=y-1960;
    assert.deepEqual(m.annual[i].slice(0,4),[y,num,docs,located]);
    assert.equal(n[i].total,num);
    assert.equal(n[i].located,located);
    close(w[i].total,docs,y);
    const find=unpack(await read("top/"+y),y);
    const full=find(255);
    assert.equal(full.eligible,located);
    for(const [c,count]of n[i].by.entries()){
      if(c<m.countries.length&&m.countries[c]!=="ZZ")assert.equal(find(c)?.eligible??0,count);
    }
    for(const a of full.rows)assert.ok(a.name&&a.url.startsWith("https://patents.google.com/"));
    const [pubs,entries]=await reg(lo+"/jahre/"+y);
    assert.equal(pubs.length,docs);
    assert.equal(entries.length,num);
    assert.equal(new Set(pubs.map(v=>v[0])).size,docs);
    const offices=new Map(series.filter(v=>v[0]===y).map(v=>[v[1],v.slice(4,7)]));
    for(const [pub,date]of pubs){
      assert.ok(!extra.has(pub)&&date.startsWith(String(y))&&/^[A-Z]{2}[A-Z0-9]+$/.test(pub),pub);
      offices.get(pub.slice(0,2))[0]--;
    }
    const ns=years.get(y);
    let prev=-1;
    const seen=new Set();
    for(const [di,id,name,cc,,,original,restored]of entries){
      if(original){
        assert.equal(y,2024);
        const key=pubs[di][0]+"|"+name;
        assert.equal(charMap.get(key),original);
        charMap.delete(key);
      }
      if(restored){
        assert.ok(y>=2008&&pubs[di][0].startsWith("CN")&&name.startsWith("Jun "));
        assert.ok(junSet.delete(y+"|"+pubs[di][0]+"|"+name));
      }
      if(prev!==di){prev=di;seen.clear()}
      assert.ok(name&&!seen.has(name)&&ns[id]>0);
      seen.add(name);
      ns[id]--;
      const amt=offices.get(pubs[di][0].slice(0,2));
      amt[1]--;
      if(cc!=="ZZ")amt[2]--;
    }
    assert.equal(total(ns),0);
    for(const counts of offices.values())assert.deepEqual(counts,[0,0,0]);
  }
  console.log(lo,year-1,names.length,"Schreibweisen");
}
assert.equal(year,2026);
assert.equal(junSet.size,0);
assert.equal(charMap.size,0);
assert.equal(total(n.map(item=>item.total)),6364159);
assert.equal(total(n.map(item=>item.located)),2599382);
console.log("Alle Jahresbelege, Amtsreihen, Länderwerte, Ranglisten und Technikfelder geprüft.");
