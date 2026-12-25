import {tr} from './labels.js'
export const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const fmt=(n,d=0)=>n.toLocaleString('en-GB',{maximumFractionDigits:d})
export const ord=y=>y<0?y+1:y, yr=n=>n<=0?n-1:n
export const lo=ord(-20000), hi=2000
const yearNumber=y=>Math.abs(y)<10000?String(Math.abs(y)):fmt(Math.abs(y))
export const year=(y,nach=false)=>yearNumber(y)+(y<0?' BCE':nach?' CE':'')
export const span=(a,b)=>a===b?year(a):a<0&&b<0?yearNumber(a)+'–'+year(b):a<0?year(a)+' – '+year(b,true):year(a)+'–'+year(b)
export const date=x=>x.dateLabel?esc(x.dateLabel):x.openBefore?'14th–15th century or earlier':x.timeOpen?'Date unknown':x.ms?esc(x.ms.label):(x.time==='Näherung'?'c. ':'')+span(x.start,x.end)
export const cat={
 B:{label:'Buildings',name:'Building',color:'#af492b',icon:'building-bank'},
 S:{label:'Sites',name:'Site & city',color:'#936627',icon:'building-fortress'},
 I:{label:'Infrastructure',name:'Infrastructure',color:'#548352',icon:'building-bridge-2'},
 K:{label:'Objects',name:'Object & vessel',color:'#956450',icon:'hexagon'},
 J:{label:'Jewellery',name:'Jewellery & insignia',color:'#bf8f20',icon:'crown'},
 V:{label:'Textiles',name:'Textiles & clothing',color:'#b1554e',icon:'needle-thread'},
 F:{label:'Arms & armour',name:'Weapon & protective equipment',color:'#7a5141',icon:'shield-half'},
 P:{label:'Painting',name:'Painting',color:'#a34568',icon:'brush'},
 D:{label:'Sculpture',name:'Sculpture & relief',color:'#836799',icon:'building-monument'},
 A:{label:'Other art',name:'Prints, mosaics & other art',color:'#9b635e',icon:'palette'},
 U:{label:'Instruments',name:'Musical instrument',color:'#457883',icon:'piano'},
 M:{label:'Music',name:'Music',color:'#3b718f',icon:'music'},
 L:{label:'Literature',name:'Literature',color:'#6d4e98',icon:'feather'},
 H:{label:'Philosophy',name:'Philosophy',color:'#99395a',icon:'message-circle-question'},
 T:{label:'Technology',name:'Technology & invention',color:'#007977',icon:'settings-2'},
 W:{label:'Knowledge',name:'Writing & knowledge',color:'#405986',icon:'book-2'}
}
export const roles={werk:'Creation',fassung:'Transmission',druck:'Printing',auffuehrung:'Performance',kontext:'Time reference'}
export const dateInfo=x=>x.ms?'':x.level?.dating26||roles[x.eventGroup]||''
export const sets={neu51:'Industry and research · 1750–2000',neu50:'Modern era · 1800–2000',neu49:'Early and modern pairs',neu48:'Technology in comparison',neu47:'History and modernity',neu46:'Across the ages · previous additions',neu41:'Modern works · individual reviews',katalog41:'Modern works · catalogue',neu39:'New works · knowledge and technology',a:'Core selection',m:'Museum',b:'Building catalogue'}
export const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
export const icon=(id,size=19)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}"><use href="/kulturatlas/static/icons.svg#i-${id}"></use></svg>`
export const path=x=>x.pic.remote||'/kulturatlas/bilder/'+x.pic.src
export const art=(x,high=false)=>x.schema?`<img class="diagram" src="/kulturatlas/en/schema/${x.schema.src}" alt="${esc(x.schema.title)}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`:x.pic?`<img class="${x.pic.width/x.pic.height<.94?'portrait':x.pic.width/x.pic.height>2.12?'panorama':''}" ${x.pic.remote?'data-remote referrerpolicy="no-referrer"':`width="${x.pic.width}" height="${x.pic.height}"`} src="${esc(path(x))}" alt="${esc(x.caption||x.title)}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`:`<span class="blank">${icon(cat[x.g].icon,48)}<small>No verified image</small></span>`
export const tag=x=>`<span class="tag" style="--cat:${cat[x.g].color}">${cat[x.g].name}</span>`
export function placeType(x){
 const w=x.where
 if(['Standort','Früherer Standort','Historischer Standort','Ursprünglicher Standort','Inschriftenort'].includes(w))return 'standort'
 if(['Herstellungsort','Herstellung laut Katalog','Entstehungsort','Abfassungsort','Beginn der Niederschrift','Ort der Abschrift'].includes(w))return 'werk'
 if(w.startsWith('Fundort'))return 'fund'
 if(/^(Druck|Verlag|Publikationsort)/.test(w))return 'druck'
 if(['Aufführungsort','Vortragsort'].includes(w))return 'auffuehrung'
 if(['Ungefähre Zuordnung','Herkunftsregion'].includes(w))return 'raum'
 return 'kontext'
}
export const point=x=>x.place===x.country?tr(x.place):tr(x.place)+', '+tr(x.country)
export const place=x=>`<span class="place">${icon('map-pin',15)}${esc(point(x))}</span>`
export const norm=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('œ','oe').replaceAll('æ','ae').replaceAll('ø','o').replaceAll('ł','l').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
export const wiki=(name,lang='en')=>'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(name.replaceAll(' ','_'))
export const external=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('arrow-up-right',14)}</a>`
export const caption=x=>x.schema?`<figcaption><b>Diagram · Culture Atlas</b> · ${esc(x.schema.note)} ${external(x.schema.url,'Data source')} · ${external('/kulturatlas/en/schema/'+x.schema.src,'Open diagram')}</figcaption>`:x.pic?`<figcaption>${x.caption?'<b>'+esc(x.caption)+'</b> · ':''}${external(x.pic.url,x.pic.title)} · ${x.pic.creditUrl?external(x.pic.creditUrl,x.pic.author):esc(x.pic.author)} · ${x.pic.link&&/^https?:/.test(x.pic.link)?external(x.pic.link,x.pic.license):esc(x.pic.license)}</figcaption>`:''
export const at=x=>x.ms?ord(x.ms.y):ord(x.time==='Bauzeit'?x.end:(x.start??x.end))
export const count=n=>fmt(n)+(n===1?' entry':' entries')
export const categories=Object.keys(cat)
export const visualLabel=x=>({foto:'Image of the work',gesperrt:'Image restricted',umfeld:'Context image',schema:'Diagram',beispiel:'Illustrative example',ausschnitt:'Partial view'})[x.level.visual28]||''
export const assessed=x=>x.level.scope32?x.level.scope32==='werk':x.level.scope31?x.level.scope31==='werk':x.level.scope30?x.level.scope30==='werk':x.level.scope28?x.level.scope28==='werk':x.level.scope27?x.level.scope27==='werk':x.level.scope26?x.level.scope26==='werk':!x.wave&&x.level.type!=='o'&&x.level.method!=='regel'
export const limitedReview=x=>(x.level.scope32||x.level.scope31||x.level.scope30||x.level.scope28||x.level.scope27||x.level.scope26)==='bezug'
export const undecided=x=>!assessed(x)&&!limitedReview(x)
export const reviewStatus=x=>assessed(x)?'Work assessment':limitedReview(x)?(x.model?'Model documented':'Feature documented'):x.level.scope30?'Unrated':'Assessment pending'
export const basis31=x=>({k:'Catalogue and previous findings',t:'Catalogue and museum text',f:'Catalogue and image',ft:'Catalogue, museum text and image',fs:'Specialist source and image'})[x.level.basis31]||''
export const basis32=x=>x.level.basis32?'Catalogue · '+x.level.basis32.split('+').map(k=>({bild:'Image',text:'Text',quelle:'Additional source'})[k]).join(' · '):''
export const processName=x=>['neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set)?'Individual review with comparison':x.level.round43||x.level.peer42?'Individual review with a contemporary comparator':x.set==='neu41'?'Modern works · individual reviews':x.set==='katalog41'?'Wikidata · no individual assessment':x.level.before32?basis32(x)+' · Claude Opus 5.6 · Reviewed with Astra 6.3':x.id==='cma-112313'&&x.level.before31?'Catalogue and group description · Claude Opus 5.6 · Cross-checked with Astra 6.3':x.level.before31?basis31(x)+' · Claude Opus 5.6 · Cross-checked with Astra 6.3':x.level.scope31?'Partial assessment after review with Claude Opus 5.6 · Previous method · '+previousMethod(x):previousMethod(x)
const previousMethod=x=>x.level.scope30?('Individual reassessment · Catalogue and previous findings'+(x.level.visual28==='gesperrt'?' · Image restricted':'')):x.level.add31?'Earlier selection, expansion · Individual review':x.level.scope28?('Individual review · '+(x.level.visual28==='gesperrt'?'Catalogue only, image restricted':visualLabel(x)+' and catalogue')+' · '+(x.level.opus28?'Claude Opus 5.6 and ':'')+'Astra 6.3'):x.level.scope27?(x.level.opus27?'Individual review with Claude Opus 5.6 and Astra 6.3':'Individual review with Astra 6.3'):({einzeln:x.level.second26?'Individual review · Claude and Astra 6.3':'Individual review · Astra 6.3',paar:'Automated feature comparison · Luna and Astra 6.3',technik:'Automated technique comparison · Claude and Astra 6.3',katalogpaar:'Automated matching of object type and material',vorlage:'Model identified by museum · extracted automatically',zeit:'Time reference unclear',hinweis:'Search suggestion without a verified match',grenze:'Catalogue review without a reliable assessment'})[x.level.route26]||'Earlier collection'
// The strict check now includes the second screening. Without its file no work counts as confirmed.
export const verdicts={ready:false,missing:0}
export const wideFrom=100
export const dateWidth=x=>x.timeOpen||x.ms?0:x.to-x.from
export const broad=x=>dateWidth(x)>wideFrom
export const broadInfo=x=>broad(x)?(x.dateLabel||x.openBefore?span(yr(x.from),yr(x.to))+' · ':'')+'range of '+fmt(dateWidth(x))+' years':''
export const strictStatus=x=>x.level.peer42?(x.level.round45?'New to the leading group':x.level.round44?'Follow-up additions':x.level.review43?'Second expansion':'First expansion'):x.level.round43?(x.level.whole43?'Counted with the complete work':x.level.wait42?'Comparison open':'Not confirmed'):x.level.wait42?'Candidate · evidence pending':!x.level.global32?'Decision missing':x.level.global32.ok?'Confirmed':x.level.global32.stage==='G'?'Impact unresolved':'Not confirmed'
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
export function csv(rows,review,assessment){
 download('CultureAtlas.csv',[
  ['Title','From','To','Date description','Category','Place','Location type','Present-day territory','Map region','Latitude','Longitude','Contributors','Dataset','Note','Reference','Additional source','Image credit','Image creator','Licence','Entry','Quantity measured','Value','Unit','Reference year','Measurement date','Measurement source','Theme diagram','Diagram sources','Additional references','Type of contribution','Assessment','Dated event','Dating method','Collection','Accession number','Museum title','Museum material','Museum dimensions','Museum cultural attribution','Original date','Comparison link','Audio sample','Recording','Audio commentary','Recording source','Audio licence','Licence link','MP3 excerpt','Global novelty','Historical comparison or review','Evidence of influence','Later influence','Limits of assessment','Assessment sources','Related to','Image content','Expansion','Review method','Map point','Catalogue location','Type of model','Model','Model from','Model to','Minimum gap in catalogue','Maximum gap in catalogue','Unknown location','Catalogue image','Scope of assessment','Original category','Review round','Comparison group name','Other entries in group','Earlier entries','Overlapping entries',...assessment.fields,'Image used in individual review','Reasoning before image review','Image comparison with work ID','Image comparison findings','Method before partial assessments were reviewed',"Individual review · image status","Individual review · visual evidence","Individual review · source status","Individual review · source evidence",'New addition · type of breakthrough','Global highlights · strict review','Global highlights · reasoning','Global highlights · sources','Contemporary comparison','Comparison ID'],
  ...rows.map(x=>[x.title,x.timeOpen?'':x.start,x.timeOpen?'':x.end,tr(x.time),cat[x.g].name,tr(x.place),tr(x.where),tr(x.country),tr(x.reg),x.marker?'':x.lat,x.marker?'':x.lon,x.by,sets[x.set],x.note,x.ref||(x.set==='b'?'https://www.wikidata.org/wiki/'+x.q+'#P571':wiki(x.wiki)),x.de?wiki(x.de,'de'):'',x.pic?.url,x.pic?.author,x.pic?.license,'https://biest.com/kulturatlas/en?objekt='+x.id,x.ms?.metric,x.ms?.num,x.ms?.unit,x.ms?.y,x.ms?.label,x.ms?.url,x.schema?'https://biest.com/kulturatlas/en/schema/'+x.schema.src:'',x.schema?.url,(x.links||[]).map(t=>t[1]).join(' | '),review.label(x),review.get(x)?.headline,x.periodNote||x.event,dateInfo(x),x.collection,x.objectNo,x.origTitle,x.medium,x.dimensions,x.culture,x.original,review.get(x)?'https://biest.com/kulturatlas/en?ansicht=vergleich&thema=neu&werk='+review.get(x).key:'',x.audio?.title,x.audio?.artist,x.audio?.note,x.audio?.url,x.audio?.license,x.audio?.link,x.audio?'https://biest.com/kulturatlas/klang/'+x.audio.src:'',review.get(x)?.novelty,review.get(x)?.benchmark,review.impact(x),review.get(x)?.effect,review.get(x)?.limit,review.get(x)?.sources.map(t=>t[1]).join(' | '),x.connections?.map(t=>t.name).join(' | '),x.caption||x.schema?.title,x.wave==='museum'?'Catalogue selection':x.wave?'Works and models':x.addition==='afrika9'?'Africa · first 9 places':x.addition==='sammlung23'?'Collection pieces · 12':x.addition?'14 more entries':x.batch==='pilot'?'Pilot':x.batch?'Expansion':'',x.level.scope26||x.level.add31?processName(x):x.wave?({vorbild:'Catalogue description of model',werk:'Work and date',typ:'Automated type comparison',katalog:'Catalogue data'})[x.level.method]:x.level.recheck?'Individual AI assessment · Luna and Astra 6.3':x.addition?'Individual assessment · Specialist sources':x.level.method==='regel'?'Automated catalogue comparison':x.level.method==='einzeln'?'Individual review':'Editorial assessment',tr(x.marker),x.locNote,tr(x.model?.kind),x.model?.label,x.model?.start,x.model?.end,x.model?.gap?.[0],x.model?.gap?.[1],x.unplaced?'Yes':'',x.pic?.remote,reviewStatus(x),cat[x.level.group27||x.level.group28||x.g].name,x.set==='neu39'?'New works · knowledge and technology':x.level.scope31?'Reassessment of 18,518':x.level.scope28?'Image review of 2,509':x.level.scope27?'Individual review of 4,486':x.level.scope26?'Reassessment of 20,560':'Earlier collection',...(x.level.cohort26||['','','','']),...assessment.columns(x),visualLabel(x),x.level.previous28,x.level.peer28,x.level.pairText28,x.level.scope31?previousMethod(x):'',...['pictureLabel','seen','sourceLabel','fact'].map(k=>x.level.global32?.review?.[k]||''),{"T": "Technology", "F": "Form", "K": "Concept"}[x.level.axis37]||'',strictStatus(x),x.level.global32?.reason,x.level.global32?.urls.join(' | '),x.level.peer42||x.level.compare43||'',x.level.peerId||''])
 ])
}

document.addEventListener('error',e=>{
 const i=e.target
 if(!i.matches?.('img[data-remote]'))return
 const s=document.createElement('span')
 s.className='blank missing-art';s.textContent='Image in museum catalogue'
 i.replaceWith(s)
},true)