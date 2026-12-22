import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";

const root=new URL("../public/erfinder/",import.meta.url);
const register="patentregister-1960/",atlas="orte/publikationen/";
const bytes=path=>readFile(new URL(path,root));
const unpack=b=>JSON.parse(gunzipSync(b));
const read=async path=>unpack(await bytes(path+".bin"));
const csv=async path=>(await readFile(new URL(path+".csv",root),"utf8")).trim().split(/\r?\n/).slice(1).map(s=>s.split(";"));
const {years,bins,meta,control}=await read(atlas+"schrift");
assert.equal(meta.blocks,5879);
assert.equal(meta.size,98619103486);
// Two original records contained replacement characters. One occurred twice.
// Their inventor fields were independently checked against the patent publications.
assert.equal(meta.errors,3);
assert.deepEqual(meta.manualReview,{"CN1651443A":"CN1304403C","CN1908033A":"CN1908033A"});
const reviewed=new Set();
assert.equal(Object.keys(years).length,41);
assert.deepEqual(control[95],[50720,10306,22006,21427,2932,3303]);
const base=(await read(atlas+"geschlecht")).bins;
const comparison=await csv(atlas+"schrift");
assert.equal(comparison.length,123);
const jun=new Map((await csv(register+"jun")).map(([,p,n,,v])=>[p+"|"+n,v]));
assert.equal(jun.size,16554);
let total=0,linked=0,recovered=0,fromDocs=0,delta=0;
for(let year=1985;year<=2025;year++){
  const segment=[1980,2000,2010,2015,2020,2023].filter(y=>y<=year).at(-1);
  const input=await bytes(register+segment+"/jahre/"+year+".bin");
  const [signature,labels]=await read(register+"schrift/"+year);
  assert.equal(signature,createHash("sha256").update(input).digest("hex"));
  const [docs,entries]=unpack(input);
  assert.equal(entries.length,labels.length);
  const groups=new Map();
  let n=0,c=0,rev=0,repairs=0,j=0,jc=0;
  for(let i=0;i<entries.length;i++){
    const [di,,full,,,,original,restored]=entries[i];
    const pub=docs[di][0];
    const raw=labels[i];
    const glyphs=raw?.replace(/^~?\+?\*?/,"")||"";
    if(!pub.startsWith("CN")){assert.equal(raw,null);continue}
    n++;
    if(!groups.has(pub))groups.set(pub,new Set());
    if(restored){
      const k=pub+"|"+full;
      assert.equal(jun.get(k),glyphs);
      jun.delete(k);
      j++;
      if(glyphs)jc++;
    }
    if(original)assert.equal(glyphs,original);
    if(!raw)continue;
    assert.match(raw,/^~?\+?\*?[\u3400-\u9fff]{2,5}$/u);
    const set=groups.get(pub);
    assert.ok(!set.has(glyphs));
    set.add(glyphs);
    c++;
    if(raw.includes("+"))rev++;
    if(raw.startsWith("~"))repairs++;
    if(raw.includes("*")){
      fromDocs++;
      if(meta.manualReview[pub])reviewed.add(pub);
    }
  }
  const r=years[year];
  assert.equal(repairs,r.repaired||0);
  assert.deepEqual([n,groups.size,[...groups.values()].filter(set=>set.size).length,c,rev,j,jc],
    [r.n,r.docs,r.matched,r.linked,r.reverse,r.jun||0,r.junLinked||0]);
  assert.ok(c<=r.covered&&r.covered<=n&&r.matched<=r.records&&r.records<=r.docs);
  const [,size,f,m]=base.alle_welt.find(row=>row[0]===year);
  const [,women,men,,estimated,links]=bins.alle_welt.find(row=>row[0]===year);
  assert.equal(links,c);
  assert.deepEqual(r.world,[size,f+m,women+men]);
  for(const t of [90,95,97]){
    const row=comparison.find(x=>+x[0]===year&&+x[10]===t);
    assert.deepEqual(row.slice(1,10).map(Number),[r.docs,r.records,r.matched,n,r.covered,c,rev,j,jc]);
    if(c<30){assert.equal(r.methods[t],undefined);assert.ok(row.slice(11,20).every(x=>!x));continue}
    const data=r.methods[t];
    assert.deepEqual(data,row.slice(11,20).map(Number));
    assert.ok(data.every(v=>Number.isInteger(v)&&v>=0&&v<=c));
    const [prev,py,hz,mixed,gain,loss,conflict,w,b]=data;
    assert.equal(w+b,mixed);
    assert.equal(py+gain-loss,mixed);
    assert.ok(conflict<=loss&&mixed<=hz+py);
    if(t===95){
      assert.equal(mixed,estimated);
      assert.equal(mixed-prev,women+men-f-m);
    }
  }
  total+=n;linked+=c;recovered+=jc;delta+=women+men-f-m;
}
assert.equal(jun.size,0);
assert.equal(total,2277650);
assert.ok(fromDocs>=867);
assert.equal(reviewed.size,2);
for(const [key,updates] of Object.entries(bins)){
  assert.equal(new Set(updates.map(r=>r[0])).size,updates.length);
  for(const [year,f,m,d,combined,checked] of updates){
    const [,n]=base[key].find(r=>r[0]===year);
    assert.ok(n>=30&&f+m<=n&&d+combined<=f+m&&combined<=checked&&checked<=n&&f+m-combined<=n-checked);
    assert.ok([f,m,d,combined,checked].every(x=>Number.isInteger(x)&&x>=0));
  }
}
console.log({total,linked,recovered,fromDocs,delta,years:Object.keys(years).length});
