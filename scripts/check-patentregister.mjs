// Run from the project root on Node 22+. Check each document against the
// per-name search index, country and role counts and the map's yearly totals.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

const root = new URL("../public/erfinder/", import.meta.url);
const file = async name => readFile(new URL(name, root));
const decode = async name => JSON.parse(gunzipSync(await file(name+".bin")));
// Select the twentieth-century supplement by its start year.
const postwar=process.argv.includes("--1940");
const latest=process.argv.includes("--1920");
const modern=postwar||latest||process.argv.includes("--1900");
const read = name => decode((postwar?"patentregister-1940/":latest?"patentregister-1920/":modern?"patentregister-1900/":"patentregister/")+name);
const [m, [names,flat], atlas, places] = await Promise.all([
  read("daten"), read("namen"), decode("orte/index"), decode("orte/staedte")
]);
const sources = postwar?["gp22","gp22r","na22","ja22"]:latest?["gp21","gp21r","it21","jp21","na21","jm21"]:modern?["gp20","gp20r","it20","jp20"]:["fr19","gp19","gp19r","br19"];
assert.equal(m.years.length,modern?20:50);
assert.equal(m.stats[0],names.length);
assert.deepEqual(m.names,atlas.names);
assert.deepEqual(m.countries,atlas.countries);
const byOffice = new Map(m.offices.map(([cc])=>[cc,[0,0,0,0]]));
const locationSet = new Set(places.filter(Boolean).map(([cc,t])=>cc+"|"+t));
const index = new Map();
const key = (n,y,c,r,cc,f) => [n,y,c,r,cc,f].join("|");
const allNames = new Set();
const documents = new Set();
for (let i=0;i<flat.length;i+=7) {
  const [n,y,c,r,cc,f,value]=flat.slice(i,i+7);
  const k=key(n,y,m.offices[c][0],r,m.countries[cc],f);
  assert(!index.has(k) && value>=1);
  index.set(k,value);
}
for (let start=0;start<names.length;start+=1000) {
  const proofs=await read("belege/"+(start/1000));
  assert.equal(proofs.length,Math.min(names.length-start,1000));
  for (const [,,urls] of proofs) for(const [url] of urls) assert.equal(new URL(url).protocol,"https:");
}
let prior=0,baseDocs=0,count=0,located=0,cities=0,rankable=0,regional=0,open=0;
for (const [i,summary] of m.years.entries()) {
  const y=(postwar?1940:latest?1920:modern?1900:1850)+i;
  const [docs,rows,whys]=await read("jahre/"+y);
  const [,n,w]=atlas.annual.find(z=>z[0]===y);
  prior+=n-rows.length;
  baseDocs+=w-docs.length;
  const docsUsed=new Set(),distinct=new Set(),methods=new Map();
  let l=0,t=0,p=0;
  for(const [di,id,full,cc,town,wi] of rows){
    const [pub,date,,ref,fac,role,field]=docs[di];
    const c=pub.slice(0,2);
    assert.equal(+date.slice(0,4),y);
    assert(whys[wi] && m.role[role]);
    if(modern){
      if(role<2)assert.match(ref,/^patents-publications-[0-9]{12}\.parquet · Zeile [1-9]\d*$/);
      else {
        assert.equal(new URL(ref).protocol,"https:");
        assert.equal(c,role===2||role===4?"IT":"JP");
        if(postwar){
          const host=new URL(ref).hostname;
          assert.equal(cc,"ZZ");
          if(role===2)assert.equal(host,"www.giulionatta.it");
          if(role===3){
            assert.equal(host,"koueki.jiii.or.jp");
            assert.match(full,/\p{Script=Han}/u);
            const number=Number(pub.slice(2));
            const ends=[218806,228237,238050,248022,258300];
            assert(number>ends[y-1956]&&number<=ends[y-1955]);
          }
        }
        if(latest){
          const host=new URL(ref).hostname;
          if(role===2)assert.equal(host,"dgagaeta.cultura.gov.it");
          if(role===4)assert.equal(host,"www.giulionatta.it");
          if(role===5){
            assert.equal(host,"dl.ndl.go.jp");
            assert.equal(cc,"JP");
            assert.match(full,/\p{Script=Han}/u);
          }
        }
      }
      // Both Spanish filings on Jan 1 have a separate publication date of Jan 31.
      if(date==="1900-01-01"){
        assert(["ES25311A1","ES25313A1"].includes(pub));
        assert.match(whys[wi],/^Anmeldung/);
      }
    }else if(c==="FR"){assert.match(ref,/^[0-9a-f]{32}$/);assert.match(fac,/^[0-9a-f]{40}$/)}
    const [sn,tag]=names[id];
    assert(sn.trim() && atlas.names.keys[tag] && m.categories[tag]);
    const area=atlas.names.keys[tag][0];
    if(["eu","asia","americas","africa","oceania"].includes(area))regional++;
    if(area==="open")open++;
    const signature=pub+"|"+(full||sn).toLowerCase();
    assert(!distinct.has(signature),signature);
    distinct.add(signature);
    allNames.add(id);
    docsUsed.add(di);
    if(town)assert(cc!=="ZZ"&&locationSet.has(cc+"|"+town));
    const k=key(id,y,c,role,cc,field);
    const v=index.get(k);
    assert(v>0,k);
    if(v===1)index.delete(k);else index.set(k,v-1);
    const a=byOffice.get(c);
    a[1]++;a[2]+=cc!=="ZZ";a[3]+=!!town;
    if(cc!=="ZZ"){l++;if(full)rankable++}
    if(town)t++;
    if(full)p++;
    const code=sources[role]+"|"+(field?(modern&&role<2?"ipc":"historisch"):"offen");
    const sums=methods.get(code)||[0,0,0];
    sums[0]++;sums[1]+=cc!=="ZZ";sums[2]+=!!town;methods.set(code,sums);
  }
  for(const [code,tech,num,,land,city] of atlas.methods[y]){
    if(!sources.includes(code))continue;
    assert.deepEqual(methods.get(code+"|"+tech),[num,land,city]);
    methods.delete(code+"|"+tech);
  }
  assert.equal(methods.size,0);
  assert.equal(docsUsed.size,docs.length);
  for(const [pub] of docs){
    assert(!documents.has(pub),pub);
    documents.add(pub);byOffice.get(pub.slice(0,2))[0]++;
  }
  assert.deepEqual(summary,[y,docs.length,rows.length,l,t,p]);
  count+=rows.length;located+=l;cities+=t;
}
for(const [cc,,,docs,n,l,t] of m.offices)assert.deepEqual(byOffice.get(cc),[docs,n,l,t]);
assert.deepEqual([prior,baseDocs],postwar?[1753918,1385766]:latest?[1629797,1349965]:modern?[1320780,1060770]:[1149645,899847]);
if(modern){
  assert.deepEqual(m.focus.map(row=>row[0]),["DE","AT","JP","IT"]);
  for(const [cc,prior,extra,n] of m.focus){
    assert.equal(n,byOffice.get(cc)[0]);
    let requested=0;
    for(let i=0;i<flat.length;i+=7)if(m.countries[flat[i+4]]===cc)requested+=flat[i+6];
    assert.equal(requested,extra);
    const total=m.years.reduce((v,[y])=>v+(atlas.coverage[y][cc]?.[0]||0),0);
    assert.equal(prior+extra,total);
  }
}
if(postwar){
  const intervals=await read("japan");
  const japDocs=new Set(),distinct=new Set();
  for(const [lo,hi,pub,name,surname,year,url]of intervals){
    const number=Number(pub.slice(2));
    const ends=[140781,172000,185604,218806];
    const pos=(lo-1941)/5;
    assert(hi===lo+4&&year>=lo&&number>ends[pos]&&number<=ends[pos+1]);
    assert.match(name,/\p{Script=Han}/u);
    assert(surname&&new URL(url).hostname==="koueki.jiii.or.jp");
    assert(!documents.has(pub)&&!distinct.has(pub+"|"+name));
    distinct.add(pub+"|"+name);
    japDocs.add(pub);
  }
  assert.deepEqual([japDocs.size,distinct.size],[310,436]);
}
assert.equal(index.size,0);
assert.deepEqual([allNames.size,regional,open],m.stats.slice(0,3));
console.log({years:m.years.length,documents:documents.size,count,located,cities,rankable,regional,open,surnames:names.length});
