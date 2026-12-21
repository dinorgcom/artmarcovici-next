// Run from the project root using Node 22+. These files contain aggregate counts only.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

const root=new URL("../public/erfinder/",import.meta.url);
const data=async path=>JSON.parse(gunzipSync(await readFile(new URL(path+".bin",root))));
const counts=row=>[row[1],row[2],row[3],row[1]-row[2]-row[3],row[4]];
for(const sample of [false,true]){
  const dir=sample?"orte/publikationen/":"orte/";
  const {bins,cutoff}=await data(dir+"geschlecht");
  const {annual,topics,countries}=await data(dir+"index");
  const dates=new Map(annual.map(r=>[r[0],r]));
  const allowed=new Set(topics.map(t=>t[0]));
  const totals=[0,0,0,0];
  const first=sample?1960:1836;
  assert.equal(cutoff,30);
  for(const scope of ["welt","ort"])assert.equal(bins["alle_"+scope].length,2026-first);
  for(const [key,rows] of Object.entries(bins)){
    const pos=key.lastIndexOf("_"),scope=key.slice(pos+1);
    assert.ok(allowed.has(key.slice(0,pos)),key);
    assert.ok(scope==="welt"||scope==="ort"||countries.includes(scope),scope);
    let year=first-1;
    for(const row of rows){
      const [y,n,f,m,d]=row;
      assert.equal(row.length,5);
      assert.ok(y>year&&dates.has(y)&&n>=cutoff&&f+m<=n&&d<=f+m,key+" "+y);
      assert.ok(row.every(v=>Number.isSafeInteger(v)&&v>=0));
      year=y;
      const all=bins.alle_welt[y-first],located=bins.alle_ort[y-first];
      const parent=counts(scope==="welt"?all:located);
      counts(row).forEach((v,i)=>assert.ok(v<=parent[i],key+" "+y));
      if(key==="alle_welt"){
        assert.equal(dates.get(y)[0],y);
        assert.equal(located[0],y);
        assert.ok(n<=dates.get(y)[1]&&located[1]<=dates.get(y)[3]);
        if(sample){
          assert.equal(n,dates.get(y)[1]);
          assert.equal(located[1],dates.get(y)[3]);
        }
        counts(row).forEach((v,i)=>assert.ok(v>=counts(located)[i]));
        totals.forEach((v,i)=>totals[i]+=counts(row)[i]);
      }
    }
  }
  assert.deepEqual(totals,sample?[6347605,362933,2782567,3202105]:[51423442,2950727,36820307,11652408]);
  console.log(dir,Object.keys(bins).length,"Zeitreihen geprüft",totals);
}
const names=new Set(),countsByArea=new Map();
for(const lo of [1960,1980,2000,2010,2015,2020,2023]){
  const dir="patentregister-1960/"+lo+"/";
  const meta=await data(dir+"daten");
  const [rows,flat]=await data(dir+"namen");
  for(const row of rows)names.add(row[0]);
  for(let i=0;i<flat.length;i+=7){
    const area=meta.names.keys[rows[flat[i]][1]][0];
    countsByArea.set(area,(countsByArea.get(area)||0)+flat[i+6]);
  }
}
assert.equal(names.size,493905);
assert.equal(countsByArea.get("open"),375713);
assert.equal(countsByArea.get("multi")+countsByArea.get("transregional"),1970907);
assert.equal([...countsByArea.values()].reduce((a,b)=>a+b,0),6347605);
console.log("Namensräume geprüft",Object.fromEntries(countsByArea),"Angezeigte Schreibweisen",names.size);
