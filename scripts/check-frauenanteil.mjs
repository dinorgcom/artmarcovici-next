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
