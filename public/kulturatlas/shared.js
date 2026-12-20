export const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const fmt=(n,d=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:d})
export const ord=y=>y<0?y+1:y, yr=n=>n<=0?n-1:n
export const lo=ord(-20000), hi=1800
const yearNumber=y=>Math.abs(y)<10000?String(Math.abs(y)):fmt(Math.abs(y))
export const year=(y,nach=false)=>yearNumber(y)+(y<0?' v. Chr.':nach?' n. Chr.':'')
export const span=(a,b)=>a===b?year(a):a<0&&b<0?yearNumber(a)+'–'+year(b):a<0?year(a)+' – '+year(b,true):year(a)+'–'+year(b)
export const date=x=>x.ms?esc(x.ms.label):(x.time==='Näherung'?'um ':'')+span(x.start,x.end)
export const cat={
 B:{label:'Bauwerke',name:'Bauwerk',color:'#af492b',icon:'building-bank'},
 S:{label:'Stätten',name:'Stätte & Stadt',color:'#936627',icon:'building-fortress'},
 I:{label:'Infrastruktur',name:'Infrastruktur',color:'#548352',icon:'building-bridge-2'},
 K:{label:'Objekte',name:'Objekt & Gefäß',color:'#956450',icon:'hexagon'},
 J:{label:'Schmuck',name:'Schmuck & Insignien',color:'#bf8f20',icon:'crown'},
 A:{label:'Kunst',name:'Bildende Kunst',color:'#924464',icon:'palette'},
 T:{label:'Technik',name:'Technik & Erfindung',color:'#007977',icon:'settings-2'},
 W:{label:'Wissen',name:'Schrift & Wissen',color:'#405986',icon:'book-2'}
}
export const sets={a:'Grundauswahl',m:'Museum',b:'Baukatalog'}
export const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
export const icon=(id,size=19)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}"><use href="/kulturatlas/static/icons.svg#i-${id}"></use></svg>`
export const path=x=>'/kulturatlas/bilder/'+x.pic.src
export const art=(x,high=false)=>x.schema?`<img class="diagram" src="/kulturatlas/schema/${x.schema.src}" alt="${esc(x.schema.title)}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`:x.pic?`<img src="${path(x)}" alt="${esc(x.caption||x.title)}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`:`<span class="blank">${icon(cat[x.g].icon,48)}<small>Kein gesichertes Bild</small></span>`
export const tag=x=>`<span class="tag" style="--cat:${cat[x.g].color}">${cat[x.g].name}</span>`
export const point=x=>x.place===x.country?x.place:x.place+', '+x.country
export const place=x=>`<span class="place">${icon('map-pin',15)}${esc(point(x))}</span>`
export const norm=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9\u3000-\u9FFF]+/g,' ').trim()
export const wiki=(name,lang='en')=>'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(name.replaceAll(' ','_'))
export const external=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('arrow-up-right',14)}</a>`
export const caption=x=>x.schema?`<figcaption><b>Grafik · Kulturatlas</b> · ${esc(x.schema.note)} ${external(x.schema.url,'Datengrundlage')} · ${external('/kulturatlas/schema/'+x.schema.src,'Grafik öffnen')}</figcaption>`:x.pic?`<figcaption>${x.caption?'<b>'+esc(x.caption)+'</b> · ':''}${external(x.pic.url,x.pic.title)} · ${x.pic.creditUrl?external(x.pic.creditUrl,x.pic.author):esc(x.pic.author)} · ${x.pic.link&&/^https?:/.test(x.pic.link)?external(x.pic.link,x.pic.license):esc(x.pic.license)}</figcaption>`:''
export const at=x=>x.ms?ord(x.ms.y):ord(x.time==='Bauzeit'?x.end:x.start)
export const count=n=>fmt(n)+(n===1?' Eintrag':' Einträge')
export const categories=Object.keys(cat)
export const download=(file,values)=>{
 const clean=value=>{
  let txt=String(value??'').replace(/[\n\r]+/g,' ')
  if(/^\s*[=+@\-]/.test(txt)&&!Number.isFinite(+txt))txt="'"+txt
  return '"'+txt.replaceAll('"','""')+'"'
 }
 const body='\uFEFF'+values.map(row=>row.map(clean).join(';')).join('\r\n')
 const url=URL.createObjectURL(new Blob([body],{type:'text/csv;charset=utf-8'}))
 const a=Object.assign(document.createElement('a'),{href:url,download:file})
 a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
export function csv(rows,review){
 download('Kulturatlas.csv',[
  ['Titel','Von','Bis','Zeitangabe','Kategorie','Ort','Ortsbezug','Heutiges Gebiet','Region','Breitengrad','Längengrad','Beteiligte','Bestand','Hinweis','Nachweis','Weitere Quelle','Bildnachweis','Bildautor','Lizenz','Eintrag','Messgröße','Messwert','Einheit','Bezugsjahr','Datierung der Messung','Quelle des Messwerts','Themengrafik','Quellen der Grafik','Weitere Nachweise','Art des Beitrags','Technische Einordnung','Link zum Vergleich'],
  ...rows.map(x=>[x.title,x.start,x.end,x.time,cat[x.g].name,x.place,x.where,x.country,x.reg,x.lat,x.lon,x.by,sets[x.set],x.note,x.ref||(x.set==='b'?'https://www.wikidata.org/wiki/'+x.q+'#P571':wiki(x.wiki)),x.de?wiki(x.de,'de'):'',x.pic?.url,x.pic?.author,x.pic?.license,'https://biest.com/kulturatlas?objekt='+x.id,x.ms?.metric,x.ms?.num,x.ms?.unit,x.ms?.y,x.ms?.label,x.ms?.url,x.schema?'https://biest.com/kulturatlas/schema/'+x.schema.src:'',x.schema?.url,(x.links||[]).map(t=>t[1]).join(' | '),review.label(x),review.get(x)?.headline,review.get(x)?'https://biest.com/kulturatlas?ansicht=vergleich&thema=neu&werk='+review.get(x).key:''])
 ])
}
