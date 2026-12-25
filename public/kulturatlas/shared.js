export const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const fmt=(n,d=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:d})
export const ord=y=>y<0?y+1:y, yr=n=>n<=0?n-1:n
export const lo=ord(-20000), hi=2000
const yearNumber=y=>Math.abs(y)<10000?String(Math.abs(y)):fmt(Math.abs(y))
export const year=(y,nach=false)=>yearNumber(y)+(y<0?' v. Chr.':nach?' n. Chr.':'')
export const span=(a,b)=>a===b?year(a):a<0&&b<0?yearNumber(a)+'–'+year(b):a<0?year(a)+' – '+year(b,true):year(a)+'–'+year(b)
export const date=x=>x.dateLabel?esc(x.dateLabel):x.openBefore?'14.–15. Jahrhundert oder früher':x.timeOpen?'Datierung offen':x.ms?esc(x.ms.label):(x.time==='Näherung'?'um ':'')+span(x.start,x.end)
export const cat={
 B:{label:'Bauwerke',name:'Bauwerk',color:'#af492b',icon:'building-bank'},
 S:{label:'Stätten',name:'Stätte & Stadt',color:'#936627',icon:'building-fortress'},
 I:{label:'Infrastruktur',name:'Infrastruktur',color:'#548352',icon:'building-bridge-2'},
 K:{label:'Objekte',name:'Objekt & Gefäß',color:'#956450',icon:'hexagon'},
 J:{label:'Schmuck',name:'Schmuck & Insignien',color:'#bf8f20',icon:'crown'},
 V:{label:'Textilien',name:'Textil & Kleidung',color:'#b1554e',icon:'needle-thread'},
 F:{label:'Waffen & Rüstungen',name:'Waffe & Schutzausrüstung',color:'#7a5141',icon:'shield-half'},
 P:{label:'Malerei',name:'Malerei',color:'#a34568',icon:'brush'},
 D:{label:'Skulptur',name:'Skulptur & Relief',color:'#836799',icon:'building-monument'},
 A:{label:'Weitere Kunst',name:'Grafik, Mosaik & weitere Kunst',color:'#9b635e',icon:'palette'},
 U:{label:'Instrumente',name:'Musikinstrument',color:'#457883',icon:'piano'},
 M:{label:'Musik',name:'Musik',color:'#3b718f',icon:'music'},
 L:{label:'Literatur',name:'Literatur',color:'#6d4e98',icon:'feather'},
 H:{label:'Philosophie',name:'Philosophie',color:'#99395a',icon:'message-circle-question'},
 T:{label:'Technik',name:'Technik & Erfindung',color:'#007977',icon:'settings-2'},
 W:{label:'Wissen',name:'Schrift & Wissen',color:'#405986',icon:'book-2'}
}
export const roles={werk:'Entstehung',fassung:'Überlieferung',druck:'Druck',auffuehrung:'Aufführung',kontext:'Zeitlicher Bezug'}
export const dateInfo=x=>x.ms?'':x.level?.dating26||roles[x.eventGroup]||''
export const sets={neu51:'Industrie und Forschung · 1750–2000',neu50:'Moderne · 1800–2000',neu49:'Frühe und moderne Werkpaare',neu48:'Technik im Zeitvergleich',neu47:'Geschichte und Moderne',neu46:'Epochenvergleich · vorige Runde',neu41:'Moderne · Einzelprüfungen',katalog41:'Moderne · Katalog',neu39:'Neue Werke · Wissen und Technik',a:'Grundauswahl',m:'Museum',b:'Baukatalog'}
export const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
export const icon=(id,size=19)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}"><use href="/kulturatlas/static/icons.svg#i-${id}"></use></svg>`
export const path=x=>x.pic.remote||'/kulturatlas/bilder/'+x.pic.src
export const art=(x,high=false)=>x.schema?`<img class="diagram" src="/kulturatlas/schema/${x.schema.src}" alt="${esc(x.schema.title)}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`:x.pic?`<img class="${x.pic.width/x.pic.height<.94?'portrait':x.pic.width/x.pic.height>2.12?'panorama':''}" ${x.pic.remote?'data-remote referrerpolicy="no-referrer"':`width="${x.pic.width}" height="${x.pic.height}"`} src="${esc(path(x))}" alt="${esc(x.caption||x.title)}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`:`<span class="blank">${icon(cat[x.g].icon,48)}<small>Kein gesichertes Bild</small></span>`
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
export const point=x=>x.place===x.country?x.place:x.place+', '+x.country
export const place=x=>`<span class="place">${icon('map-pin',15)}${esc(point(x))}</span>`
export const norm=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('œ','oe').replaceAll('æ','ae').replaceAll('ø','o').replaceAll('ł','l').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
export const wiki=(name,lang='en')=>'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(name.replaceAll(' ','_'))
export const external=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('arrow-up-right',14)}</a>`
export const caption=x=>x.schema?`<figcaption><b>Grafik · Kulturatlas</b> · ${esc(x.schema.note)} ${external(x.schema.url,'Datengrundlage')} · ${external('/kulturatlas/schema/'+x.schema.src,'Grafik öffnen')}</figcaption>`:x.pic?`<figcaption>${x.caption?'<b>'+esc(x.caption)+'</b> · ':''}${external(x.pic.url,x.pic.title)} · ${x.pic.creditUrl?external(x.pic.creditUrl,x.pic.author):esc(x.pic.author)} · ${x.pic.link&&/^https?:/.test(x.pic.link)?external(x.pic.link,x.pic.license):esc(x.pic.license)}</figcaption>`:''
export const at=x=>x.ms?ord(x.ms.y):ord(x.time==='Bauzeit'?x.end:(x.start??x.end))
export const count=n=>fmt(n)+(n===1?' Eintrag':' Einträge')
export const categories=Object.keys(cat)
export const visualLabel=x=>({foto:'Werkabbildung',gesperrt:'Bild gesperrt',umfeld:'Umfeldbild',schema:'Schema',beispiel:'Beispielabbildung',ausschnitt:'Teilansicht'})[x.level.visual28]||''
export const assessed=x=>x.level.scope32?x.level.scope32==='werk':x.level.scope31?x.level.scope31==='werk':x.level.scope30?x.level.scope30==='werk':x.level.scope28?x.level.scope28==='werk':x.level.scope27?x.level.scope27==='werk':x.level.scope26?x.level.scope26==='werk':!x.wave&&x.level.type!=='o'&&x.level.method!=='regel'
export const limitedReview=x=>(x.level.scope32||x.level.scope31||x.level.scope30||x.level.scope28||x.level.scope27||x.level.scope26)==='bezug'
export const undecided=x=>!assessed(x)&&!limitedReview(x)
export const reviewStatus=x=>assessed(x)?'Werkurteil':limitedReview(x)?(x.model?'Vorlage belegt':'Merkmal belegt'):x.level.scope30?'Ohne Wertung':'Urteil offen'
export const basis31=x=>({k:'Katalog und Vorbefund',t:'Katalog und Museumstext',f:'Katalog und Bild',ft:'Katalog, Museumstext und Bild',fs:'Fachquelle und Bild'})[x.level.basis31]||''
export const basis32=x=>x.level.basis32?'Katalog · '+x.level.basis32.split('+').map(k=>({bild:'Bild',text:'Text',quelle:'Zusatzquelle'})[k]).join(' · '):''
export const processName=x=>['neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set)?'Einzelprüfung mit Zeitvergleich':x.level.round43||x.level.peer42?'Einzelprüfung mit zeitnahem Vergleich':x.set==='neu41'?'Moderne · Einzelprüfungen':x.set==='katalog41'?'Wikidata · ohne Einzelurteil':x.level.before32?basis32(x)+' · Claude Opus 5.6 · Geprüft mit Astra 6.3':x.id==='cma-112313'&&x.level.before31?'Katalog und Gruppenbeschreibung · Claude Opus 5.6 · Gegenprüfung mit Astra 6.3':x.level.before31?basis31(x)+' · Claude Opus 5.6 · Gegenprüfung mit Astra 6.3':x.level.scope31?'Teilurteil nach Prüfung mit Claude Opus 5.6 · Bisheriges Verfahren · '+previousMethod(x):previousMethod(x)
const previousMethod=x=>x.level.scope30?('Erneute Einzelprüfung · Katalog und Vorbefund'+(x.level.visual28==='gesperrt'?' · Bild gesperrt':'')):x.level.add31?'Frühere Spitzenauswahl, Erweiterung · Einzelprüfung':x.level.scope28?('Einzelprüfung · '+(x.level.visual28==='gesperrt'?'Nur Katalog, Bild gesperrt':visualLabel(x)+' und Katalog')+' · '+(x.level.opus28?'Claude Opus 5.6 und ':'')+'Astra 6.3'):x.level.scope27?(x.level.opus27?'Einzelprüfung mit Claude Opus 5.6 und Astra 6.3':'Einzelprüfung mit Astra 6.3'):({einzeln:x.level.second26?'Einzelprüfung · Claude und Astra 6.3':'Einzelprüfung · Astra 6.3',paar:'Maschineller Merkmalsvergleich · Luna und Astra 6.3',technik:'Maschineller Technikvergleich · Claude und Astra 6.3',katalogpaar:'Maschineller Abgleich von Objekttyp und Material',vorlage:'Vorlage laut Museum · maschinell erfasst',zeit:'Zeitbezug offen',hinweis:'Suchhinweis ohne gesicherte Übereinstimmung',grenze:'Katalogprüfung ohne belastbares Urteil'})[x.level.route26]||'Früherer Bestand'
// The strict check now includes the second screening. Without its file no work counts as confirmed.
export const verdicts={ready:false,missing:0}
export const wideFrom=100
export const dateWidth=x=>x.timeOpen||x.ms?0:x.to-x.from
export const broad=x=>dateWidth(x)>wideFrom
export const broadInfo=x=>broad(x)?(x.dateLabel||x.openBefore?span(yr(x.from),yr(x.to))+' · ':'')+'Spanne '+fmt(dateWidth(x))+' Jahre':''
export const strictStatus=x=>x.level.peer42?(x.level.round45?'Neu in der Spitzengruppe':x.level.round44?'Neuaufnahmen der Nachprüfung':x.level.review43?'Zweite Erweiterung':'Erste Erweiterung'):x.level.round43?(x.level.whole43?'Mit dem Gesamtwerk gewertet':x.level.wait42?'Vergleich offen':'Nicht bestätigt'):x.level.wait42?'Vorschlag · Belege offen':!x.level.global32?'Entscheidung fehlt':x.level.global32.ok?'Bestätigt':x.level.global32.stage==='G'?'Tragweite offen':'Nicht bestätigt'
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
 download('Kulturatlas.csv',[
  ['Titel','Von','Bis','Zeitangabe','Kategorie','Ort','Ortsbezug','Heutiges Gebiet','Region des Kartenpunkts','Breitengrad','Längengrad','Beteiligte','Bestand','Hinweis','Nachweis','Weitere Quelle','Bildnachweis','Bildautor','Lizenz','Eintrag','Messgröße','Messwert','Einheit','Bezugsjahr','Datierung der Messung','Quelle des Messwerts','Themengrafik','Quellen der Grafik','Weitere Nachweise','Art des Beitrags','Einordnung','Datierter Vorgang','Art der Datierung','Sammlung','Inventarnummer','Titel laut Museum','Material laut Museum','Maße laut Museum','Kulturangabe laut Museum','Originaldatierung','Link zum Vergleich','Hörbeispiel','Aufnahme','Audiokommentar','Quelle der Aufnahme','Audiolizenz','Lizenzlink','MP3-Ausschnitt','Neuheit weltweit','Zeitvergleich oder Prüfung','Wirkungsbeleg','Spätere Wirkung','Grenzen der Einordnung','Quellen der Einordnung','In Beziehung zu','Bildinhalt','Erweiterung','Prüfverfahren','Kartenpunkt','Ortsangabe im Katalog','Art des Vorbilds','Vorbild','Vorbild von','Vorbild bis','Abstand min. laut Katalog','Abstand max. laut Katalog','Ort offen','Katalogbild','Umfang der Einordnung','Ursprüngliche Kategorie','Prüfrunde','Bezeichnung der Vergleichsgruppe','Weitere Einträge der Gruppe','Davon älter','Davon zeitlich überlappend',...assessment.fields,'Bildbezug der Einzelprüfung','Begründung vor der Bildprüfung','Bildvergleich mit Werk-ID','Befund im Bildvergleich','Verfahren vor der Nachprüfung der Teilurteile',"Einzelprüfung · Bildbezug","Einzelprüfung · Bildbefund","Einzelprüfung · Belegart","Einzelprüfung · Quellenbefund",'Neue Aufnahme · Art des Durchbruchs','Weltspitze · strenge Prüfung','Weltspitze · Begründung','Weltspitze · Quellen','Zeitnaher Vergleich','Vergleichs-ID'],
  ...rows.map(x=>[x.title,x.timeOpen?'':x.start,x.timeOpen?'':x.end,x.time,cat[x.g].name,x.place,x.where,x.country,x.reg,x.marker?'':x.lat,x.marker?'':x.lon,x.by,sets[x.set],x.note,x.ref||(x.set==='b'?'https://www.wikidata.org/wiki/'+x.q+'#P571':wiki(x.wiki)),x.de?wiki(x.de,'de'):'',x.pic?.url,x.pic?.author,x.pic?.license,'https://biest.com/kulturatlas?objekt='+x.id,x.ms?.metric,x.ms?.num,x.ms?.unit,x.ms?.y,x.ms?.label,x.ms?.url,x.schema?'https://biest.com/kulturatlas/schema/'+x.schema.src:'',x.schema?.url,(x.links||[]).map(t=>t[1]).join(' | '),review.label(x),review.get(x)?.headline,x.periodNote||x.event,dateInfo(x),x.collection,x.objectNo,x.origTitle,x.medium,x.dimensions,x.culture,x.original,review.get(x)?'https://biest.com/kulturatlas?ansicht=vergleich&thema=neu&werk='+review.get(x).key:'',x.audio?.title,x.audio?.artist,x.audio?.note,x.audio?.url,x.audio?.license,x.audio?.link,x.audio?'https://biest.com/kulturatlas/klang/'+x.audio.src:'',review.get(x)?.novelty,review.get(x)?.benchmark,review.impact(x),review.get(x)?.effect,review.get(x)?.limit,review.get(x)?.sources.map(t=>t[1]).join(' | '),x.connections?.map(t=>t.name).join(' | '),x.caption||x.schema?.title,x.wave==='museum'?'Katalogauswahl':x.wave?'Werke und Vorbilder':x.addition==='afrika9'?'Afrika · erste 9 Orte':x.addition==='sammlung23'?'Sammlungsstücke · 12':x.addition?'Weitere 14 Einträge':x.batch==='pilot'?'Pilot':x.batch?'Ausbau':'',x.level.scope26||x.level.add31?processName(x):x.wave?({vorbild:'Katalogangabe zum Vorbild',werk:'Werk und Datierung',typ:'Automatischer Typvergleich',katalog:'Katalogdaten'})[x.level.method]:x.level.recheck?'KI-Einzelbewertung · Luna und Astra 6.3':x.addition?'Einzelbewertung · Fachquellen':x.level.method==='regel'?'Automatischer Katalogvergleich':x.level.method==='einzeln'?'Einzelprüfung':'Redaktionelle Einordnung',x.marker,x.locNote,x.model?.kind,x.model?.label,x.model?.start,x.model?.end,x.model?.gap?.[0],x.model?.gap?.[1],x.unplaced?'Ja':'',x.pic?.remote,reviewStatus(x),cat[x.level.group27||x.level.group28||x.g].name,x.set==='neu39'?'Neue Werke · Wissen und Technik':x.level.scope31?'Nachprüfung 18.518':x.level.scope28?'Bildprüfung 2.509':x.level.scope27?'Einzelprüfung 4.486':x.level.scope26?'Nachprüfung 20.560':'Früherer Bestand',...(x.level.cohort26||['','','','']),...assessment.columns(x),visualLabel(x),x.level.previous28,x.level.peer28,x.level.pairText28,x.level.scope31?previousMethod(x):'',...['pictureLabel','seen','sourceLabel','fact'].map(k=>x.level.global32?.review?.[k]||''),{"T": "Technik", "F": "Gestaltung", "K": "Konzept"}[x.level.axis37]||'',strictStatus(x),x.level.global32?.reason,x.level.global32?.urls.join(' | '),x.level.peer42||x.level.compare43||'',x.level.peerId||''])
 ])
}

document.addEventListener('error',e=>{
 const i=e.target
 if(!i.matches?.('img[data-remote]'))return
 const s=document.createElement('span')
 s.className='blank missing-art';s.textContent='Bild im Museumskatalog'
 i.replaceWith(s)
},true)