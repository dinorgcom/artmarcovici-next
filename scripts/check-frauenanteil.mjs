import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {gunzipSync} from "node:zlib";
import {series} from "../public/erfinder/orte/anteil.js";

const file=name=>readFile(new URL("../public/erfinder/orte/publikationen/"+name,import.meta.url));
const read=async name=>JSON.parse(gunzipSync(await file(name+".bin")));
const raw=(await read("geschlecht")).bins.alle_welt;
const {bins,years}=await read("schrift");
const corrected=new Map(bins.alle_welt.map(([year,...v])=>[year,v]));
const csv=(await file("frauenanteil.csv")).toString("utf8").trim().split(/\r?\n/).slice(1);
const ratio=v=>v==null?"":(100*v).toFixed(5).replace(".",",");
assert.equal(csv.length,66);
assert.equal(series.length,66);
for(const [i,r] of series.entries()){
  const [y,total,f,m,u,cn,linked,n,f0,base,model,lo,hi]=r;
  assert.equal(y,1960+i);
  assert.equal(raw[i][0],y);
  const old=corrected.get(y)??raw[i].slice(2);
  assert.deepEqual([total,f,m,u],[raw[i][1],old[0],old[1],raw[i][1]-old[0]-old[1]]);
  const ref=years[y];
  if(ref){
    const method=ref.methods[95];
    if(!method)assert.deepEqual([y,cn,linked,n,f0],[1985,ref.n,ref.linked,7,null]);
    else assert.deepEqual([cn,linked,n,f0],[ref.n,ref.linked,method[3],method[3]>=30?method[7]:null]);
    assert.ok(cn>=linked&&linked>=base&&base>=n);
  }else{
    assert.ok(y<1985);
    assert.deepEqual([cn,linked,n,base,f0],[0,0,0,0,null]);
  }
  if(base<100)assert.deepEqual([lo,model,hi],[null,null,null]);
  else assert.ok(lo>0&&lo<model&&model<hi&&hi<.30);
  const row=csv[i].split(";");
  assert.equal(row.length,17);
  assert.deepEqual(row.slice(0,-1),[y,total,f,m,u,ratio(f/(f+m)),cn||"",linked||"",n||"",f0??"",ratio(f0==null?null:f0/n),base||"",ratio(model),ratio(cn?base/cn:null),ratio(lo),ratio(hi)].map(String));
}
assert.deepEqual(series.at(-2),[2024,422053,25993,145703,250357,279375,228932,77504,12364,207973,.2118973,.18500699,.23529099]);
assert.equal(series.filter(r=>r[10]!=null).length,39);
console.log("OK 1960–2025: 66 rows, 39 model years, existing counts, publication thresholds and CSV.");

import {international,controls,locations,estimate} from "../public/erfinder/orte/kontrollen.js";
const table=async name=>(await file(name+".csv")).toString("utf8").trim().split(/\r?\n/).slice(1).map(s=>s.split(";"));
const internationalCsv=await table("frauenanteil-welt");
const countries=await table("frauenanteil-kontrollen");
const all=(await read("geschlecht")).bins;
const show=v=>(100*v).toFixed(6).replace(".",",");
assert.equal(internationalCsv.length,66);
assert.equal(countries.length,22);
assert.equal(Object.keys(locations).length,45);
let total=0;
for(const [cc,name,...a] of countries){
  const [f,fm,fu,mf,m,mu,n,count]=a.map(x=>Number(x.replace(",",".")));
  assert.deepEqual(controls[cc],[name,f,fm,fu,mf,m,mu]);
  assert.equal(Math.round(f+fm+fu+mf+m+mu),n);
  assert.ok(n>=1000&&f+fm+fu>=100&&mf+m+mu>=100&&(fu+mu)<=.30*n);
  assert.equal(count,Object.values(locations).filter(cells=>cc in cells).length);
  total+=n;
}
assert.equal(total,142079);
for(const [i,r] of series.entries()){
  const [y,n,f,m,,,,prior,priorF,cn,cnRate]=r,v=international(r),row=internationalCsv[i];
  assert.equal(row.length,15);
  assert.deepEqual(row.slice(0,4),[y,n,f+m,show(f/(f+m))].map(String));
  assert.equal(Boolean(v),y===1979||y===1980||y>=1983);
  if(!v){assert.ok(row.slice(4,-1).every(t=>!t));continue}
  assert.ok(v.groups.length>=3&&v.extended+v.corrected>=.1*v.mass);
  assert.equal(v.unadjusted+v.extended+v.corrected,v.mass);
  assert.equal(v.mass+v.uncovered,n);
  assert.ok(v.unadjusted>=0&&v.uncovered>=0);
  const extra=v.groups.reduce((n,g)=>n+g.base-g.size,0);
  assert.equal(v.mass,f+m+(cnRate==null?0:cn-prior)+extra);
  assert.ok(Math.abs((v.fixed*(f+m)+(v.mass-f-m-extra)*(cnRate||0)+v.groups.reduce((n,g)=>n+(g.base-g.size)*g.rate,0))/v.mass-v.plus)<1e-10);
  assert.deepEqual(row.slice(4,-1),[show(v.fixed),show(v.plus),v.mass,v.extended,v.corrected,v.unadjusted,v.uncovered,v.groups.length,show(v.impact),show((v.extended+v.corrected)/v.mass)].map(String));
  const eligible=[];
  for(const [code,ref] of Object.entries(controls)){
    const year=all["alle_"+code]?.find(z=>z[0]===y);
    if(!year)continue;
    const [,base,w,b]=year,[,a,h,u,d,e,o]=ref;
    if(code==="JP"||code==="IN"){
      const cell=locations[y][code];
      if(!cell)continue;
      const [oldF,oldM,baseCount,score]=cell;
      assert.deepEqual([oldF,oldM],[w,b]);
      assert.ok(w+b>=100&&baseCount>=w+b&&baseCount<=base&&baseCount/base>=.7);
      assert.ok(Math.abs(baseCount/base-(a+h+d+e)/(a+h+u+d+e+o))<=.15);
      const rate=estimate(ref,score/baseCount);
      assert.ok(rate>=0&&rate<=1);
      eligible.push(code);
      continue;
    }
    if(w+b<100||Math.abs((w+b)/base-(a+h+d+e)/(a+h+u+d+e+o))>.15)continue;
    const value=estimate(ref,w/(w+b));
    if(value<0||value>1)continue;
    eligible.push(code);
    assert.deepEqual(locations[y][code],[w,b]);
    // Reconstruct the observed proportions in the two classified groups.
    const F=value*a/(a+h+u)+(1-value)*d/(d+e+o);
    const M=value*h/(a+h+u)+(1-value)*e/(d+e+o);
    assert.ok(Math.abs(F/(F+M)-w/(w+b))<1e-9);
  }
  assert.deepEqual(eligible.sort(),Object.keys(locations[y]).sort());
}
console.log("OK 22 controls, 45 international comparisons, 66 annual CSV rows, missing years and control frequencies.");
const english=async name=>(await file("inventors-"+name+".csv")).toString("utf8").trim().split(/\r?\n/).slice(1).map(s=>s.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/));
for(const [kind,german] of [["world",internationalCsv],["china",csv.map(s=>s.split(";"))],["controls",countries],["countries",await table("frauenanteil-laender")]]){
  const en=await english(kind);
  assert.equal(en.length,german.length);
  for(const [i,row] of en.entries()){
    const last=kind==="world"||kind==="china";
    const clean=r=>r.slice(0,last?-1:undefined).filter((_,j)=>last||j!==1);
    assert.deepEqual(clean(row),clean(german[i]).map(v=>v.replace(",",".")));
  }
}
console.log("German and English exports agree.");
