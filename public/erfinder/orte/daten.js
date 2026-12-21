// The country series are independent of optional city and ranking layers.
// Scrubbing never has to scan all of their yearly files.
const base=new URL("./",import.meta.url);
export const international=new URLSearchParams(location.search).get("quelle")==="international";
export const publications=new URLSearchParams(location.search).get("quelle")==="publikationen";
const inflight=new Map(), ready=new Map();
// The atlas and the AI register only read static files. Retry one interrupted
// transfer, including a reset while reading the body. Never retry a cancelled
// selection or a permanent HTTP error.
export async function fetchBytes(url,signal){
  for(let attempt=0;;attempt++){
    try{
      const res=await fetch(url,{signal,cache:attempt?"reload":"default"});
      if(!res.ok){
        const error=new Error(res.url+" · HTTP "+res.status);
        error.status=res.status;
        throw error;
      }
      return await res.arrayBuffer();
    }catch(error){
      const temporary=error instanceof TypeError||[408,500,502,503,504].includes(error.status);
      if(attempt||signal?.aborted||!temporary)throw error;
      await new Promise(resolve=>setTimeout(resolve,300));
      signal?.throwIfAborted();
    }
  }
}
export async function read(path,signal){
  const shared=path==="welt"||path==="staedte";
  const prefix=international&&!shared?"international/":publications&&!shared&&path!=="masken"?"publikationen/":"";
  const year=Number(path.split("/")[1]);
  // The historical extension updates topic curves, towns and rankings through 1959.
  const changed=path==="staedte"||(!international&&(path==="index"||path.startsWith("themen/")||year<=1959));
  const version=prefix==="publikationen/"?2:changed?13:path==="welt"||path==="masken"?1:path.startsWith("top/")?year<1900?3:year>=1975?2:1:path.startsWith("jahre/")&&year>=1900?1:2;
  let b=await fetchBytes(new URL(prefix+path+".bin?v="+version,base),signal);
  if(new Uint8Array(b)[0]===31){
    if(!globalThis.DecompressionStream)throw new Error("Bitte einen aktuellen Browser mit Gzip-Unterstützung verwenden.");
    const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"));
    b=await new Response(stream).arrayBuffer();
  }
  return b;
}
function layer(b,city){
  const n=new DataView(b).getUint32(4,true);
  const mark=String.fromCharCode(...new Uint8Array(b,0,4));
  if(mark!==(city?"ORT1":"GEO2")||b.byteLength!==8+(city?19:28)*n)throw new Error("Datenformat ungültig");
  let offset=8;
  function col(type){
    const c=new type(b,offset,n);
    offset+=n*type.BYTES_PER_ELEMENT;
    return c;
  }
  const w=col(Float64Array);
  if(city)return {w,place:col(Uint32Array),n:col(Uint32Array),mi:col(Uint16Array),tag:col(Uint8Array)};
  return {w,tw:col(Float64Array),n:col(Uint32Array),tn:col(Uint32Array),year:col(Uint16Array),cc:col(Uint8Array),tag:col(Uint8Array)};
}
export function load(path){
  const [part,id]=path.split("/");
  if(ready.has(path)){
    const value=ready.get(path);
    ready.delete(path);ready.set(path,value);
    return Promise.resolve(value);
  }
  if(inflight.has(path))return inflight.get(path);
  const promise=read(path).then(b=>{
    const value=id?layer(b,part==="jahre"):JSON.parse(new TextDecoder().decode(b));
    ready.set(path,value);
    if(id){
      const ids=[...ready.keys()].filter(k=>k.startsWith(part+"/"));
      const max=part==="jahre"?5:3;
      while(ids.length>max)ready.delete(ids.shift());
    }
    return value;
  }).finally(()=>inflight.delete(path));
  inflight.set(path,promise);
  return promise;
}
export const plain=s=>String(s??"").toLocaleLowerCase("de").normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss");
const intFmt=new Intl.NumberFormat("de-DE");
const fracFmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const pcFmt=new Intl.NumberFormat("de-DE",{style:"percent",maximumFractionDigits:2});
const shortFmt=new Intl.NumberFormat("de-DE",{notation:"compact",maximumFractionDigits:1});
export const num=n=>n>0&&n<.005?"< 0,01":Math.abs(n-Math.round(n))<1e-5?intFmt.format(n):fracFmt.format(n);
export const short=n=>n<1000?num(n):n<1e6?fracFmt.format(Math.round(n/100)/10)+" Tsd.":shortFmt.format(n);
export function pct(n,total){
  if(!(total>0))return "–";
  const v=n/total;
  if(v>0&&v<.0001)return "< 0,01 %";
  // A rounded 100% should never hide the last unlocated record.
  if(v>.9999&&v<1-1e-10)return "> 99,99 %";
  return pcFmt.format(v);
}
export const zero=()=>new Float64Array(256);
export const regions=[
  ["europa","Europa","eu","Europäisch European"],
  ["asien","Asien","asia","Asiatisch Asia"],
  ["afrika","Afrika","africa","Afrikanisch"],
  ["amerika","Amerika","americas","Indigene Namen Amerikas"],
  ["ozeanien","Ozeanien","oceania","Pazifik"]
];
const other=[
  ["mehrere","Mehrere Regionen","multi"],["uebergreifend","Gebietsübergreifend","transregional"],
  ["offen","Ohne regionalen Hinweis","open"],["fehlend","Ohne Familiennamen","absent"]
];
const de=(a,b)=>a.label.localeCompare(b.label,"de");
export function choices(m){
  const topic=[],origin=[],focus=[],named=m.names.meta;
  for(const [k,l,sub] of m.topics){
    if((m.international||m.publications)&&k==="design")continue;
    const g=m.groups.find(group=>group[0]===k);
    const order=m.groups.findIndex(group=>group[0]===k);
    const labels=g?sub.map(i=>m.labels[i]).join(" "):"";
    const tag=k==="alle"?"":g?"Fachgebiete":sub[0]<=35?"Einzelne Technikfelder":"Weitere Dokumente";
    const sort=k==="alle"?0:g?1+order:sub[0]<=35?50+sub[0]:k==="design"?90:91;
    const hint=!g&&sub[0]<=35?"WIPO "+sub[0]:"";
    topic.push({id:k,label:l,tag,sort,hint,extra:[hint,labels,k,k==="it"?"Informatik IT Daten Computer digital":""].join(" ")});
  }
  topic.sort((a,b)=>a.sort-b.sort);
  origin.push({id:"alle",label:"Alle Namen",tag:"",matches:()=>true});
  const regionChoice=([id,label,key,extra],tag)=>({id,label,tag,key,extra,matches:a=>a[0]===key});
  for(const r of regions)origin.push(regionChoice(r,"Weltregionen"));
  const lang=[],fine=[];
  for(const [id,d]of Object.entries(named)){
    const sub=!!d.parent;
    (sub?fine:lang).push({id,label:d.label,tag:sub?"Untergruppen":"Sprachräume",hint:sub?named[d.parent].label:"",extra:d.search+" "+id,matches:a=>a[sub?2:1]===id});
  }
  origin.push(...lang.sort(de),...fine.sort(de));
  for(const r of other)origin.push(regionChoice(r,"Offene regionale Zuordnungen"));
  focus.push({id:"welt",label:"Ganze Welt",tag:""});
  const countries=m.countries.filter(k=>k!=="ZZ").map(id=>({
    id,label:m.cc[id][0],tag:"Länder und Gebiete",extra:[id,...m.cc[id],id==="US"?"Vereinigte Staaten USA Amerika":id==="GB"?"England Großbritannien UK":""].join(" "),hint:id
  }));
  focus.push(...countries.sort(de));
  if(m.international){
    // One row per application and country. Sources and overlap are independent dimensions.
    origin.splice(0,origin.length,
      {id:"alle",label:"Alle Erstanmeldungen",matches:()=>true},
      {id:"neu",label:"Ohne Treffer im Atlas",tag:"Abgleich mit Dokumenten",extra:"neu zusätzlich Ergänzung",matches:a=>!a[1]},
      {id:"treffer",label:"Mit Treffer im Atlas",tag:"Abgleich mit Dokumenten",extra:"bereits bekannt",matches:a=>a[1]},
      {id:"direkt",label:"Aus Erstanmeldung",tag:"Herkunft des Orts",matches:a=>a[0]===1},
      {id:"gleich",label:"Aus direktem Äquivalent",tag:"Herkunft des Orts",matches:a=>a[0]===2},
      {id:"folge",label:"Aus weiterer Anmeldung",tag:"Herkunft des Orts",matches:a=>a[0]===3});
  }
  return {topic,origin,focus};
}
export function chooseTags(m,row){
  return Uint8Array.from(m.names.keys,row.matches);
}
export function trend(m,data,tags,metric){
  const count=data[metric],withTown=data["t"+metric],unknown=m.countries.indexOf("ZZ");
  const years=m.annual.map(([y])=>({y,by:zero(),towns:zero(),total:0,located:0,city:0}));
  const totals=zero();
  for(let i=0;i<count.length;i++){
    if(!tags[data.tag[i]])continue;
    const z=years[data.year[i]],k=data.cc[i],v=count[i];
    z.total+=v;
    z.by[k]+=v;
    if(k===unknown)continue;
    z.located+=v;
    z.towns[k]+=withTown[i];
    z.city+=withTown[i];
    totals[k]+=v;
  }
  return {years,totals};
}
export function origins(m,data,period,focus,metric,mode){
  const totals=new Map(),unknown=m.countries.indexOf("ZZ");
  let eligible=0,all=0;
  const regional=new Map(regions.map(([id,,v])=>[v,id]));
  for(let i=0;i<data.year.length;i++){
    if(data.year[i]!==period||data.cc[i]===unknown||focus!==-1&&data.cc[i]!==focus)continue;
    const [region,g]=m.names.keys[data.tag[i]],v=data[metric][i];
    const k=mode==="lang"?(g!=="multi"&&g):regional.get(region);
    all+=v;
    if(k){totals.set(k,(totals.get(k)||0)+v);eligible+=v}
  }
  return {rows:[...totals].sort((a,b)=>b[1]-a[1]),eligible,all};
}
export function maskTest(m,maskIndex,topic){
  const fields=m.topics.find(t=>t[0]===topic)[2];
  // WIPO fields above 32 would be lost by a JS bitwise operation.
  if(topic==="alle")return new Uint8Array(maskIndex.length).fill(1);
  if(topic==="offen")return Uint8Array.from(maskIndex,bits=>bits===0);
  const flags=fields.map(k=>2**(k-1));
  return Uint8Array.from(maskIndex,bits=>flags.some(p=>Math.floor(bits/p)%2===1));
}
export function rankCities(layer,places,valid,tags,metric){
  let key=-1,total=0;
  const vals=layer[metric],rows=[];
  function append(){
    if(!total)return;
    const [cc,name,region,lon,lat]=places[key];
    rows.push({id:key,cc,name,region,lon:lon/1000,lat:lat/1000,v:total});
  }
  for(let i=0;i<vals.length;i++){
    if(!valid[layer.mi[i]]||!tags[layer.tag[i]])continue;
    if(layer.place[i]!==key){
      append();key=layer.place[i];total=0;
    }
    total+=vals[i];
  }
  append();
  return rows.sort((a,b)=>b.v-a.v||a.id-b.id);
}
export function csv(file,header,rows){
  function quote(x){
    if(typeof x==="number")return String(Math.round(x*1e7)/1e7).replace(".",",");
    const s=String(x??"").replace(/^[=+\-@\t\r]/,"'$&");
    return '"'+s.replaceAll('"','""')+'"';
  }
  const text=[header,...rows].map(r=>r.map(quote).join(";")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\ufeff",text],{type:"text/csv;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;link.download=file+".csv";link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
