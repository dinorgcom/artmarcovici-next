import {createChart} from './zeitreise/relief.js?v=2'
import {makeUS} from './konzentration/vergleich.js?v=2'

const $=id=>document.getElementById(id)
const num=(n,d=0)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d})
const pct=(v,d=1)=>num(v,d)+' %'
const signed=(v,d=1)=>(v>0?'+':'')+num(v,d)
const cap=k=>k[0]+k.slice(1).toLowerCase()
const fractions=[.1,1,5,10,20]
const top=i=>'Top '+pct(fractions[i],i===0?1:0)
const colors=['#efba69','#73ded0','#a2bafa','#f58e7a','#a4b3b9','#d1acff']
const attrs=(c,v,p=0)=>`style="--c:${c};--v:${v}%;--pos:${p}%"`
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const rankName=k=>d.labels[k]
const asOption=(k,name)=>`<option value="${k}">${name}</option>`
const change=(ids,cb)=>ids.forEach(id=>$(id).onchange=cb)
const set=(id,content)=>$(id).innerHTML=content
const say=(id,content)=>$(id).textContent=content
const params=new URLSearchParams(location.search)
let d,chosen=1,regional,timer,comparison
function url(){
  const u=new URL(location.href)
  for(const id of ['group','method','until','variable','level','resolution','language','geoslider','surname','minimum','reduce','vintage','impact-top','adjust','periods','flow-top']){
    const el=$(id)
    const v=el.value
    const fallback={surname:'LEE',minimum:'50',periods:'5','impact-top':'1','flow-top':'1'}
    if(el.type==='range'?v===el.max:v===(fallback[id]??el.options[0]?.value))u.searchParams.delete(id)
    else u.searchParams.set(id,v)

  }
  for(const [key,value]of Object.entries(comparison?.state($('level').value==='vergleich')||{})){
    if(value==null)u.searchParams.delete(key)
    else u.searchParams.set(key,value)
  }
  if(chosen===1)u.searchParams.delete('top')
  else u.searchParams.set('top',chosen)
  history.replaceState(null,'',u)
}
function dist(){
  const group=$('group').value,method=$('method').value
  const g=d[method].full[group],years=range(1985,2024)
  const unit=method==='c'?'Nennungen':method==='uf'?'technischen Patentanteile':'Patentanteile'
  const t=+$('until').value,row=d[method]['t'+t][group]
  const timeline=years.map(y=>d[method]['t'+y][group]).map(v=>v[0]>=100?v[chosen+4]:null)
  const from=timeline.findIndex(v=>v!==null)
  say('measure',method==='c'?'Anteil der Nennungen':'Anteil am Patentaufkommen')
  set('topbars',fractions.map((f,i)=>`<button class="topbar" aria-pressed="${chosen===i}" data-index="${i}"><span>${top(i)}</span><span class="track" ${attrs(chosen===i?colors[1]:'#609b9d',g[i+4],f)}><i></i><em></em></span><b>${pct(g[i+4],2)}</b></button>`).join(''))
  set('dist-summary',`<b>${pct(100*g[9]/g[0],2)}</b> der Kennungen in der Auswahl „${rankName(group)}“ vereinen die Hälfte der ${unit} auf sich. Für 80 % sind es <b>${pct(100*g[10]/g[0],2)}</b>. Basis sind ${num(g[0])} aktive Kennungen im Gesamtzeitraum.`)
  say('topline',top(chosen)+' im Zeitverlauf')
  const delta=timeline.at(-1)-timeline[from]
  say('change',signed(delta,2)+' Prozentpunkte')
  say('current',(t-9)+'–'+t)
  const q=timeline[t-1985]
  set('current-n',q===null?'Zu wenige Kennungen für dieses Fenster.':`<b>${num(Math.ceil(row[0]*fractions[chosen]/100))} von ${num(row[0])}</b> Kennungen vereinen ${pct(q,2)} der ${unit} auf sich.`)
  const root=$('trend'),w=root.clientWidth||480,h=root.clientHeight||212
  const max=Math.min(100,Math.ceil((Math.max(...timeline)+1)/5)*5)
  const x=i=>36+(w-64)*i/39,y=v=>h-28-v/max*(h-58)
  const path=timeline.map((v,i)=>v==null?'':(i===from?'M':'L')+x(i)+' '+y(v)).join(' ')
  let svg=`<svg role="img" aria-label="${top(chosen)} von ${pct(timeline[from],2)} bis ${pct(timeline.at(-1),2)}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#6dd4c4" stop-opacity=".36"/><stop offset="1" stop-color="#6dd4c4" stop-opacity=".03"/></linearGradient></defs><g fill="#b2c7cb" font-family="system-ui" font-size="11">`
  for(const f of [0,.5,1])svg+=`<path d="M36 ${y(max*f)}H${w-27}" stroke="#43545a" stroke-dasharray="3 4"/><text x="29" text-anchor="end" y="${y(max*f)+4}">${num(max*f,max*f%1?1:0)}</text>`
  for(const i of (w<360?[0,20,39]:[0,10,20,30,39]))svg+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle">${years[i]}</text>`
  svg+=`<path d="${path} L${x(39)} ${y(0)} L${x(from)} ${y(0)} Z" fill="url(#tint)"/><path d="${path}" stroke="#78e0d1" stroke-width="2.6" fill="none"/>`
  for(const i of new Set([from,39,t-1985])){
    const selected=i===t-1985
    if(timeline[i]==null||!selected&&Math.abs(i-t+1985)<(w<450?10:6))continue
    const px=x(i),py=y(timeline[i])
    if(selected)svg+=`<path d="M${px} ${py} V${y(0)}" stroke="#efba69" stroke-dasharray="3 3"/>`
    svg+=`<g fill="${selected?colors[0]:'#a8e7dd'}"><text text-anchor="middle" x="${Math.min(w-33,px)}" y="${py-12}" font-size="13" font-weight="600">${pct(timeline[i],1)}</text><circle cx="${px}" cy="${py}" r="4"/></g>`
  }
  set('trend',svg+'</g></svg>')
}
const scene=createChart(i=>{
  stop()
  $('geoslider').value=regional.dates[Math.max(0,Math.min(regional.dates.length-1,i))]
  selectTime()
},flat=>{
  say('switch3',flat?'3D zeigen':'2D zeigen')
  $('reset').disabled=flat
  say('gesture',flat?'Klicke ins Diagramm, um das Jahr zu wechseln.':'Ziehen dreht die Ansicht. Ein Klick wählt das Jahr.')
})
function geography(){
  stop()
  const b=$('level').value==='broad',u=$('resolution').value,z=+$('variable').value
  const custom=$('level').value==='vergleich'
  $('langbox').hidden=b||custom
  if(custom){
    regional=comparison.chart(u,z,range(u==='t'?1985:1976,2024))
    const {dates,limit,absolute}=regional,index=$('geoslider')
    if(dates.length<2){url();return}
    const at=Math.min(dates.at(-1),Math.max(dates[0],+index.value))
    index.min=dates[0];index.max=dates.at(-1);index.value=at
    const cap=limit.toLocaleString('de-DE',{maximumSignificantDigits:4})
    say('scale','0–'+cap+(absolute?(z===1?' Patentanteile':' Kennungen'):' %')+' · '+(u==='t'?'10 Jahre bis zum Endjahr':'Einzeljahr'))
    scene.show(regional,dates.indexOf(at))
    selectTime()
    return
  }
  comparison?.reset()
  const keys=b?['eu','asia','multi','open','other']:['british','german','japanese','chinese',$('language').value]
  const years=range(u==='t'?1985:1976,2024)
  const dates=years.filter(y=>z<5||keys.every(k=>d.f[u+y][k][0]>=100))
  const series={}
  const color=k=>colors[keys.indexOf(k)]
  for(const k of keys)series[k]=dates.map(y=>{
    const row=d.f[u+y][k]
    return z===-1?row[0]:z===0?row[0]*100/d.f[u+y].all[0]:row[z]
  })
  const absolute=z===1||z===-1
  const peak=Math.max(...Object.values(series).flat())
  const step=absolute?Math.pow(10,Math.floor(Math.log10(peak))-1)*5:5
  const limit=Math.ceil(peak/step)*step
  const formatTick=absolute?v=>v>=1000000?num(v/1e6,2)+' M':v>=1000?num(v/1000,1)+' T':num(v):null
  const lanes=keys.slice().sort((a,b)=>Math.max(...series[b])-Math.max(...series[a]))
  regional={lanes,keys,dates,series,limit,color,label:rankName,z,u,absolute,formatTick}
  const index=$('geoslider')
  index.min=dates[0];index.max=dates.at(-1)
  if(+index.value<dates[0])index.value=dates[0]
  say('scale','0–'+num(limit)+(absolute?(z===1?' Patentanteile':' Kennungen'):' %')+' · '+(u==='t'?'10 Jahre bis zum Endjahr':'Einzeljahr'))
  scene.show(regional,dates.indexOf(+index.value))
  selectTime()
}
function selectTime(){
  const y=+$('geoslider').value
  const {keys,dates,series,z,u,color,absolute,limit}=regional
  const i=dates.indexOf(y)
  scene.select(i)
  if(regional.custom){comparison.select(y);if(!timer)url();return}
  const data=d.f[u+y],base=data.all
  say('geoyear',u==='t'?(y-9)+'–'+y:y)
  say('geonow',y)
  const message={'-1':'Aktive Kennungen',1:'Summe der Patentanteile',0:'Verteilung der aktiven Kennungen',2:'Anteil an allen Patentanteilen',3:'Zusammensetzung des obersten Prozents',5:'Anteil des obersten Prozents in der Gruppe',7:'Anteil der oberen 10 % in der Gruppe'}
  say('geolabel',message[z]+' · Δ zu '+(u==='t'?(dates[0]-9)+'–':'')+dates[0]+(absolute?'':' in Prozentpunkten'))
  set('georank',keys.slice().sort((a,b)=>series[b][i]-series[a][i]).map(k=>{
    const v=series[k][i]
    const value=absolute?num(v):pct(v,2)
    const delta=absolute?signed(Math.round(v)-Math.round(series[k][0]),0):signed(v-series[k][0])
    return `<button class="area-row" data-compare="${k}" ${attrs(color(k),absolute?v*100/limit:v)} title="Konzentration dieser Gruppe ansehen"><span>${rankName(k)}</span><b>${value} <small>${delta}</small></b><i></i></button>`
  }).join(''))
  const desc=z===3?`Das oberste Prozent umfasst ${num(Math.ceil(base[0]/100))} Kennungen im gesamten Bestand. Die Prozentwerte zeigen, wie sich diese Spitze auf Namensgruppen verteilt.`:z>3?`Jede Reihe hat ihre eigene Rangliste. Die angezeigten Werte beziehen sich auf die Patentanteile innerhalb der jeweiligen Gruppe. Für jede sichtbare Reihe sind mindestens 100 Kennungen erforderlich.`:`Im Fenster sind ${num(base[0])} Erfinderkennungen auf ${num(base[1])} Dokumenten erfasst. Eine Kennung zählt pro Fenster einmal, auch wenn sie in mehreren Jahren aktiv war.`
  const [left,right]=keys.includes('asia')?['asia','eu']:['chinese','japanese']
  const first=dates.findIndex((_,j)=>series[left][j]>series[right][j])
  const shift=first<0?`${rankName(left)} liegt im gesamten Verlauf unter oder gleichauf mit ${rankName(right)}.`:
    `${rankName(left)} liegt ${first===0?'bereits zu Beginn':'erstmals '+(u==='t'?'im Fenster '+(dates[first]-9)+'–':'im Jahr ')+dates[first]} vor ${rankName(right)}.`
  say('geo-desc',shift+' '+desc+(z===1?' Jedes Patent zählt insgesamt eins und wird zu gleichen Teilen auf das Team verteilt. Die Summen sind gerundet.':''))
  say('balance',`Von allen Patentanteilen sind ${pct(data.open[2])} ohne regionalen Hinweis und ${pct(data.multi[2])} mehrdeutig. Bei den Namensräumen siehst du eine Auswahl. Klicke auf eine Gruppe, um ihre Konzentration zu prüfen.`)
  say('sensitivity',`Ohne die nur durch Sprach- oder Umschrifthinweise der Stufe „lex“ gestützten Einträge verbleiben in diesem Zeitfenster ${pct(data.eu.at(-1))} europäische und ${pct(data.asia.at(-1))} asiatische Namensformen bezogen auf alle Patentanteile. Die Zuordnungsabdeckung unterscheidet sich nach Sprache.`)
  if(!timer)url()
}
function stop(){clearInterval(timer);timer=null;say('auto','Abspielen')}
function play(){
  if(timer){stop();url();return}
  const s=$('geoslider')
  if(s.value===s.max)s.value=s.min
  say('auto','Pause')
  selectTime()
  timer=setInterval(()=>{
    s.stepUp()
    if(s.value===s.max)stop()
    selectTime()
  },400)
}

function impact(){
  const m=$('adjust').value,slot=$('vintage')
  if(m==='examiner')slot.value='2010'
  slot.disabled=m==='examiner'
  const k=slot.value,ix=+$('impact-top').value
  const r=d[m][k]
  const v=[r.byPatents[ix],r.theirCitations[ix],r.byCitations[ix]]
  const names=['Patentanteil der produktivsten Gruppe','Zitationsanteil derselben Gruppe','Zitationsanteil der meistzitierten Gruppe']
  set('impactChart',v.map((n,i)=>`<div class="impactrow"><span>${names[i]}</span><div class="track" ${attrs(colors[[0,1,2][i]],n)}><i></i></div><b>${pct(n,2)}</b></div>`).join(''))
  set('why',`Die ${num(Math.ceil(r.n*fractions[ix]/100))} produktivsten Kennungen (${top(ix)}) erhalten <b>${pct(v[1],1)}</b> des Zitationsgewichts. Sortiert man direkt nach Zitationsgewicht, vereint die gleich große Spitzengruppe <b>${pct(v[2],1)}</b> auf sich.`)
  say('impactBase',`${num(r.docs)} Patente · ${num(r.n)} aktive Kennungen · ${num(r.cit)} ${m==='capped'?'Verweise nach Begrenzung':'unterschiedliche Zitierpaare'}. Das Gewicht wird pro Erteilungsjahr normiert. Zitate sind ein Hinweis auf Resonanz, kein Beweis für wirtschaftlichen oder gesellschaftlichen Wert.`)
}
function flows(){
  const ix=+$('flow-top').value
  const [a,b,prior,total,both,fresh,gone]=d.flow[fractions[ix]][+$('periods').value]
  const amounts=[both,total-both-fresh,fresh]
  const values=amounts.map(n=>n*100/total)
  const cc=[colors[0],colors[1],colors[2]]
  const titles=['Schon in der früheren Spitze','Früher aktiv, unterhalb der Spitze','Ohne Patent im früheren Zeitraum']
  const root=$('flows'),w=Math.max(246,root.clientWidth)
  const small=w<560,h=small?136:151,fs=small?12:15
  let x=0
  set('flows',`<svg role="img" aria-label="Zusammensetzung der späteren Spitzengruppe" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g font-family="system-ui" font-size="${fs}" fill="#f3eddf"><text y="17">${a}–${a+9} · ${top(ix)}</text><text x="${w}" y="17" text-anchor="end">${num(prior)}</text><rect x="0" y="26" width="${w}" height="12" fill="#43555f"/><rect x="0" y="26" width="${both/prior*w}" height="12" fill="${cc[0]}"/><path d="M0 38 H${both/prior*w} C${both/prior*w} 62 ${both/total*w} 64 ${both/total*w} 89 H0Z" fill="#efba695a" /><text y="71" x="${w}" text-anchor="end" fill="#efc68b">≈ ${num(Math.round(both))} in beiden</text>${values.map((p,i)=>{
    const start=x,width=p*w/100
    x+=width
    return `<rect x="${start}" y="89" width="${width}" height="17" fill="${cc[i]}"/>`
  }).join('')}<text y="129">${b}–${b+9} · ${top(ix)}</text><text x="${w}" y="129" text-anchor="end">${num(total)}</text></g></svg>`)
  set('flow-key',values.map((v,i)=>`<div style="--c:${cc[i]}"><strong>${pct(v)}</strong><span><i class="swatch"></i>${titles[i]}</span></div>`).join(''))
  set('return',`Von der <b>früheren</b> Spitze halten ${pct(100*both/prior)} ihren Platz in der Spitzengruppe. Von der <b>späteren</b> Spitze gehörten ihr bereits ${pct(values[0])} im ersten Zeitraum an. ${num(Math.round(gone))} Kennungen der früheren Spitze kommen im späteren Zeitraum gar nicht vor.`)
}
const cohortColors=[colors[1],colors[0],'#536773']
function cohorts(){
  const min=+$('minimum').value,col=+$('reduce').value,k=$('surname').value
  const status=rows=>rows.some(r=>r[0]<min)?2:rows.every(r=>r[col]>1)?0:1
  const keys=Object.keys(d.cohorts).sort((a,b)=>status(d.cohorts[a])-status(d.cohorts[b])||a.localeCompare(b))
  const n=[0,0,0]
  set('cohort-grid',keys.map(name=>{
    const i=status(d.cohorts[name])
    n[i]++
    return `<button type="button" aria-label="${cap(name)}" title="${cap(name)}" data-select="${name}" aria-pressed="${name===k}" style="--c:${cohortColors[i]}"></button>`
  }).join(''))
  say('count-title',n[0]+' von '+(n[0]+n[1])+' liegen viermal über 1')
  const labels=['In allen vier Zeiträumen über 1','Mindestens einmal bei oder unter 1','Zu wenige Kennungen']
  set('cohort-key',labels.map((l,i)=>`<div class="cohort-count"><i class="swatch" style="--c:${cohortColors[i]}"></i>${n[i]} · ${l}</div>`).join(''))
  const s=d.cohorts[k]
  say('cohort-name',cap(k))
  $('example').href='/erfinder/zeitreise?name='+encodeURIComponent(k)+'#profile'
  const max=Math.max(2,...s.map(r=>r[col]))
  set('cohort-bars',s.map((r,i)=>{
    const missing=r[0]<min
    return `<div class="cohortrow"><span>${1981+i*10}–${1990+i*10}<small>n = ${num(r[0])}</small></span><div class="track" ${attrs(r[col]>1?colors[1]:colors[0],missing?0:r[col]*100/max,100/max)}><i></i><em></em></div><b>${missing?'—':num(r[col],Math.abs(r[col]-1)<.01?4:2)+'×'}</b></div>`
  }).join(''))
  say('cohort-result',labels[status(s)]+'. Gold markiert den Jahrgangsdurchschnitt. '+(col===4?'Pro Name und Zeitraum wird die stärkste Kennung nach Normierung entfernt. Die Mindestzahl gilt vor dem Abzug.':'Jeder Balken zeigt den Mittelwert der einzelnen Verhältnisse.'))
}
function families(){
  const dots=n=>`<svg viewBox="0 0 200 80" aria-label="${n} von 1000" role="img">${range(0,999).map(i=>`<circle cx="${2+4*(i%50)}" cy="${2+4*Math.floor(i/50)}" r="${i<n?1.88:1.28}" fill="${i<n?colors[1]:'#655d50'}"/>`).join('')}</svg>`
  set('familydots',[2,18].map(n=>`<div><strong>${n} / 1.000</strong><small>${n===2?'Ohne Erfinder in der Elterngeneration':'Mit Erfindervater'}</small>${dots(n)}</div>`).join(''))
  set('sweden',[4.6,4.5,4.1].map((n,i)=>`<div class="meter"><span>${['Familie und sozialer Hintergrund','Zusätzlich Umfeld vor Ort','Zusätzlich Ausbildung und Umzug des Sohnes'][i]}</span><i style="--v:${n*20}%"></i><b>+${num(n,1)}</b></div>`).join(''))
  say('science',`Die Scopus-Referenztabelle umfasst ${num(d.career.authors)} Profile. ${num(d.career.listed)} davon stehen auf der Auswahlliste zur Laufbahn bis Ende 2025, ${num(d.annual.listed)} auf der separaten Liste für 2025.`)
}
function init(){
  const all=Object.keys(d.labels)
  set('group',all.map(k=>asOption(k,rankName(k))).join(''))
  set('language',['south-asia',...all.slice(6).filter(k=>!['south-asia','british','german','japanese','chinese'].includes(k))].map(k=>asOption(k,rankName(k))).join(''))
  set('surname',Object.keys(d.cohorts).sort().map(k=>asOption(k,cap(k))).join(''))
  $('surname').value='LEE'
  set('periods',d.flow['1'].map(([a,b],i)=>asOption(i,`${a}–${a+9} → ${b}–${b+9}`)).join(''))
  $('periods').value='5'
  for(const s of document.querySelectorAll('.percentiles')){
    s.innerHTML=fractions.map((f,i)=>asOption(i,top(i))).join('')
    s.value='1'
  }
  for(const el of document.querySelectorAll('section:not(#forschung) select,input[type="range"]')){
    const v=params.get(el.id)
    if(v!==null&&(el.type==='range'||[...el.options].some(o=>o.value===v)))el.value=v
  }
  if(/^[0-4]$/.test(params.get('top')))chosen=Number(params.get('top'))
  change(['group','method'],dist)
  $('topbars').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    chosen=+b.dataset.index;dist();url()
    if(!e.detail)$('topbars').children[chosen].focus()
  }
  $('until').oninput=()=>{dist();url()}
  $('trend').onpointerdown=e=>{
    const r=$('trend').getBoundingClientRect()
    $('until').value=1985+Math.round(39*(e.clientX-r.left-36)/(r.width-64))
    dist();url()
  }
  change(['level','language','variable','resolution'],geography)
  $('switch3').onclick=()=>scene.toggle()
  $('reset').onclick=()=>scene.reset()
  $('auto').onclick=play
  $('geoslider').oninput=()=>{stop();selectTime()}
  $('fallback-count').onclick=()=>{$('variable').value='-1';geography()}
  $('georank').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    stop()
    if(b.dataset.top){comparison.detail(b.dataset.top,+$('geoslider').value);return}
    $('group').value=b.dataset.compare
    $('method').value='f'
    $('until').value=Math.max(1985,+$('geoslider').value)
    dist();url();location.hash='verteilung';$('verteilung').scrollIntoView()
  }
  change(['impact-top','vintage','adjust'],impact)
  change(['flow-top','periods'],flows)
  change(['minimum','reduce','surname'],cohorts)
  $('cohort-grid').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    $('surname').value=b.dataset.select
    cohorts();url()
    if(!e.detail)$('cohort-grid').querySelector('[aria-pressed=true]').focus()
    if(innerWidth<801)$('cohort-name').scrollIntoView({block:'center'})
  }
  document.addEventListener('change',url)
  $('error').hidden=true
  dist();impact();flows();families();cohorts();geography()
  new ResizeObserver(()=>{dist();flows()}).observe($('trend'))
  if(location.hash&&$(location.hash.slice(1)))$(location.hash.slice(1)).scrollIntoView({behavior:'instant'})
}
fetch('/erfinder/konzentration/daten.json?v=1').then(r=>{
  if(!r.ok)throw Error('HTTP '+r.status)
  return r.json()
}).then(async data=>{
  d=data
  try{
    comparison=await makeUS({params,stop,colors,change:next=>{
      $('level').value=next==='vergleich'?'vergleich':'broad'
      geography()
    }})
  }catch(error){
    $('level').querySelector('[value="vergleich"]')?.remove()
    $('group-picker').textContent='Die Detailsuche ist gerade nicht verfügbar. Lade die Seite bitte erneut.'
    console.error(error)
  }
  init()
}).catch(e=>{
  $('error').hidden=false
  say('error','Die Daten konnten nicht geladen werden. Bitte lade die Seite erneut.')
  console.error(e)
})
