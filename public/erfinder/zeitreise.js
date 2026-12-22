import {stand,adjusted,root,install} from "./bereinigung.js?v=2"
import {makeComparison} from './zeitreise/vergleich.js?v=2'
let showRepair,compare
import {createChart} from './zeitreise/relief.js?v=2'
import {profiles} from './zeitreise/profile.js?v=1'

const $=id=>document.getElementById(id)
const num=n=>n.toLocaleString('de-DE')
const decimal=(v,d=1)=>v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d})
const total=values=>values.reduce((a,b)=>a+b,0)
const cap=s=>s[0].toUpperCase()+s.slice(1).toLowerCase()
const modes=['spaces','worlds','names','us','vergleich']
const params=new URLSearchParams(location.search)
let mode=modes.includes(params.get('blick'))?params.get('blick'):'spaces'
let english,regional,omitted,includeOpen=params.get('offen')==='1'
function regionalSeries(){
  const rule=$('rg').value
  return Object.fromEntries(['eu','asia','africa','americas','oceania'].map(k=>[k,d.n.map((_,i)=>regional.years[1837+i].alle[rule][k]||0)]).filter(([,v])=>v.some(Boolean)))
}
let pin=null,solo=false,at,view,timer,d,flat=false
const colors=['#efba69','#65d8c6','#83aeff','#fd8976','#cf9deb','#b3d97b','#eb94c5','#cbab82','#79cbf6','#bad0c3']
const fixed={british:0,german:1,japanese:2,chinese:3,eu:0,asia:1,africa:2,smith:0,suzuki:1,lee:2,kim:3,wang:4,chen:5,zhang:6,li:7}
const chart=createChart(i=>{pause();select(i)},f=>{
  flat=f
  $('flat').textContent=f?'3D':'2D'
  $('flat').setAttribute('aria-pressed',String(f))
  $('reset').disabled=f
  setHint()
})
const hint3d='Ziehen dreht die Ansicht. Ein Klick wählt das Jahr.'
function setHint(){
  $('hint').textContent=flat?'Klicke ins Diagramm, um das Jahr zu wechseln.':hint3d
}
function series(){
  const custom=mode==='vergleich',absolute=custom&&compare.absolute
  const us=mode==='us',group=mode==='spaces'||mode==='worlds'
  const first=us?1976:1837,end=us?2024:2022
  const start=$('range').value==='30'?end-29:$('range').value==='1976'?1976:first
  const length=+$('smooth').value
  const dates=Array.from({length:end-start+1},(_,i)=>start+i)
  const raw=custom?compare.raw():us?Object.fromEntries(Object.entries(d.profiles).map(([k,p])=>[k,p.activeYears])):mode==='worlds'?regionalSeries():d[mode]
  if(mode==='worlds'&&pin&&!Object.hasOwn(raw,pin)){pin=null;solo=false}
  const wide=mode==='spaces'&&$('eng').value!=='eng'
  const extra=wide?raw.british.map((n,i)=>{
    const [more,thomas]=english.years[first+i].alle
    return more+($('eng').value==='test'?thomas:0)
  }):[]
  const de=new Intl.Collator('de')
  const keys=Object.keys(raw).sort(de.compare)
  const label=k=>custom?compare.label(k):wide&&k==='british'?'Englisch (weit)':group?d.labels[k]:cap(k)
  const decimalPlaces=group?1:2
  const pct=n=>n>0&&n<.005?'&lt;0,01 %':decimal(n,n>0&&n<.1?2:decimalPlaces)+' %'
  const roll=arr=>arr.map((n,i)=>total(arr.slice(Math.max(0,i-length+1),i+1)))
  const all=roll(us?d.us.map(r=>r.active):d.n)
  const share={},series={},rank=[],leaders=[],runs=[],lead={},longest={},latest={},counts={}
  for(const k of keys)counts[k]=roll(wide&&k==='british'?raw[k].map((n,i)=>n+extra[i]):raw[k])
  // Only the two disjoint classifications share a denominator. Custom tracks may overlap.
  const assigned=group?all.map((_,i)=>total(keys.map(k=>counts[k][i]))):all
  const base=group&&!includeOpen?assigned:all
  for(const k of keys){
    share[k]=counts[k].map((n,i)=>base[i]?n*100/base[i]:0)
    series[k]=(absolute?counts[k]:share[k]).slice(start-first)
    lead[k]=0
    longest[k]=0
  }
  for(const [i,y] of dates.entries()){
    const ordered=keys.slice().sort((a,b)=>series[b][i]-series[a][i])
    rank.push(ordered)
    const head=series[ordered[0]][i]>0?ordered.filter(k=>series[k][i]===series[ordered[0]][i]):[]
    leaders.push(head)
    for(const k of head){
      lead[k]++
      let n=1
      while(i>=n&&leaders[i-n].includes(k))n++
      if(n>longest[k])longest[k]=n
      latest[k]=i
    }
    if(!runs.length||runs.at(-1).keys.join()!==head.join())runs.push({keys:head,start:y,end:y})
    else runs.at(-1).end=y
  }
  const winning=keys.filter(k=>lead[k]).sort((a,b)=>lead[b]-lead[a]||latest[b]-latest[a])
  const colorMap=Object.create(null)
  const used=new Set()
  for(const k of [...winning,...rank.at(-1),...keys]){
    const index=Object.hasOwn(fixed,k.toLowerCase())?fixed[k.toLowerCase()]:null
    if(index!=null){colorMap[k]=colors[index];used.add(index)}
  }
  let n=0
  for(const k of [...winning,...rank.at(-1),...keys]){
    if(colorMap[k])continue
    while(n<colors.length&&used.has(n))n++
    colorMap[k]=colors[n++%colors.length]
  }
  if(custom)Object.keys(raw).forEach((k,i)=>colorMap[k]=colors[i])
  const color=k=>colorMap[k]||'#39474e'
  const chosen=[...new Set([...(pin?[pin]:[]),rank.at(-1)[0],...winning,...rank.at(-1)])]
  const lanes=solo&&pin?[pin]:chosen.slice(0,Math.min(keys.length,mode==='spaces'?4:mode==='worlds'?3:5))
  const firstLead=k=>leaders.findIndex(row=>row.includes(k))
  lanes.sort((a,b)=>(firstLead(a)<0?Infinity:firstLead(a))-(firstLead(b)<0?Infinity:firstLead(b))||total(series[b])-total(series[a]))
  if(custom)lanes.sort((a,b)=>Math.max(...series[b])-Math.max(...series[a]))
  if(pin&&!Object.hasOwn(fixed,pin.toLowerCase()))colorMap[pin]=colors.find(c=>![...lanes,...rank.at(-1).slice(0,5)].some(k=>k!==pin&&color(k)===c))||'#fcebac'
  const max=Math.max(...lanes.map(k=>Math.max(...series[k])))
  const magnitude=max?10**(Math.floor(Math.log10(max))-1):1
  const step=custom?Math.max(absolute?1:1e-8,magnitude):max<.1?.01:max<1?.1:group?2:.1
  const limit=+(Math.max(1,Math.ceil(max/step))*step).toFixed(8)
  const formatTick=custom?(absolute?n=>n>=1e6?num(n/1e6)+' M':n>=1000?num(n/1000)+' T':num(n):n=>n.toLocaleString('de-DE',{maximumSignificantDigits:3})+'%'):null
  return {custom,absolute,formatTick,us,group,first,start,end,length,dates,label,color,decimalPlaces,pct,all,assigned,series,rank,leaders,runs,lead,longest,winning,lanes,limit,share,counts,latest,added:roll(extra)}
}
function slug(){
  const url=new URL(location.href)
  for(const [k,v] of Object.entries({...compare?.state(mode==='vergleich'),blick:mode,offen:includeOpen&&view.group?1:null,stufe:mode==='worlds'?$('rg').value:null,einteilung:$('eng').value==='weit'?null:$('eng').value,zeit:$('range').value,fenster:$('smooth').value,jahr:view.dates[at],spur:pin,solo:solo&&pin?1:null})){
    if(v==null)url.searchParams.delete(k)
    else url.searchParams.set(k,v)
  }
  history.replaceState(null,'',url)
}
const compact=matchMedia('(max-width:900px)')
function placeRepair(){
  const target=$('repair'),chart=$('observatory')
  if(compact.matches||mode==='vergleich'){
    if(chart.nextElementSibling!==target)chart.after(target)
  }else if(chart.previousElementSibling!==target)chart.before(target)
}
compact.addEventListener('change',placeRepair)
function render(year){
  placeRepair()
  pause()
  const v=view=series()
  const {first,start,end,dates,lanes,limit,color,length,label,winning,lead,runs,us,group}=v
  at=Math.min(end,Math.max(start,year||end))-start
  for(const el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',String(mode===el.dataset.mode))
  $('range').options[1].disabled=us
  $('eng').hidden=mode!=='spaces'
  $('rg').hidden=mode!=='worlds'
  $('eng-note').hidden=!group
  $('runs').hidden=false
  compare?.draw(v,v.custom)
  $('span').textContent=(us?'US-Erteilungen':'Patentbestand')+' · '+start+'–'+end
  $('axis').textContent='Höhe · 0–'+num(limit)+' % '+(us?'der aktiven Kennungen':group&&!includeOpen?'der zugeordneten Nennungen*':'aller Nennungen')
  $('group-basis').hidden=!group
  $('group-total').setAttribute('aria-pressed',String(includeOpen))
  $('group-total').textContent=includeOpen?'Nur zugeordnete als Basis':'Anteil an allen Nennungen'
  $('slider').min=start;$('slider').max=end
  $('bands').innerHTML=runs.map(r=>`<i style="flex:${r.end-r.start+1};background:${color(r.keys[0])}"></i>`).join('')
  $('ticks').innerHTML=Array.from({length:6},(_,i)=>`<span>${Math.round(start+i*(end-start)/5)}</span>`).join('')
  const recent=runs.at(-1),last=recent.keys.map(label).join(' und ')
  const unit=us?'unter den 225 Namen':mode==='names'?'unter den Nachnamen':mode==='worlds'?'bei den regionalen Namensgruppen':'bei den Namensräumen'
  const text=v.custom?'':!recent.keys.length?'Für das letzte Zeitfenster liegen keine Nennungen vor.':recent.start===start?`${last} liegt ${unit} im gesamten Ausschnitt vorn.`:
    `${last} ${recent.keys.length>1?'liegen':'liegt'} ${unit} seit ${recent.start} vorn.${runs.length>1&&runs.at(-2).keys.length?' Davor führte '+label(runs.at(-2).keys[0])+' '+(runs.at(-2).end-runs.at(-2).start+1)+' Jahre lang.':''}`
  if(document.documentElement.lang==="en"){
    const prev=runs.at(-2);
    const groupLabel=us?'the 225 surnames':mode==='names'?'surnames':mode==='worlds'?'world regions':'surname groups';
    const lead=v.custom?'':!recent.keys.length?'No mentions in the last period. ':
      'Leading '+groupLabel+(recent.start===start?' throughout this period':' since '+recent.start)+' · '+recent.keys.map(label).join(" and ")+'. '+
      (prev?.keys.length?'The previous leader was '+label(prev.keys[0])+' for '+(prev.end-prev.start+1)+' year'+(prev.end===prev.start?'':'s')+'. ':'');
    $('lead').textContent=lead+(length>1?'Each value covers the '+length+' years ending in the selected year.':'Each year is shown separately.');
  }else $('lead').textContent=text+' '+(length>1?`Maßgeblich sind jeweils die letzten ${length} Jahre bis zum markierten Jahr.`:'Jedes Jahr zählt einzeln.')
  const title=r=>r.keys.map(label).join(' / ')||'Keine Nennungen'
  const years=r=>r.start===r.end?String(r.start):r.start+'–'+r.end
  $('leaders-title').textContent='Jahre an der Spitze'
  const eraRuns=runs.length<=5?runs:winning.slice(0,5).map(k=>runs.filter(r=>r.keys.includes(k)).sort((a,b)=>(b.end-b.start)-(a.end-a.start))[0]).filter((r,i,a)=>a.indexOf(r)===i).sort((a,b)=>a.start-b.start)
  $('eras').innerHTML=eraRuns.map(r=>{
    const k=r.keys[0],n=r.end-r.start+1
    return `<button class="era" data-at="${r.end}" data-from="${r.start}" style="--c:${color(k)}"><b>${title(r)}</b><span>${years(r)} · ${n} ${n===1?'Jahr':'Jahre'}${lead[k]>n?' ('+lead[k]+' gesamt)':''}</span></button>`
  }).join('')
  document.querySelector('.under span').textContent=(runs.length>5?'Auswahl langer Serien. ':'')+'Die Farbe auf der Zeitleiste zeigt Platz 1. Klicke auf einen Zeitraum.'
  $('history').innerHTML=runs.map(r=>`<button data-at="${r.start}" style="--c:${color(r.keys[0])}">${years(r)} · ${title(r)}</button>`).join('')
  $('duration').innerHTML=winning.map(k=>`<div class="dur"><i style="--c:${color(k)}"></i>${label(k)} · ${lead[k]} J.<span>Längste Serie · ${v.longest[k]} J.</span></div>`).join('')
  if(v.custom)compare.headline(v,at)
  $('unpin').hidden=!pin
  $('solo').hidden=!pin
  $('solo').textContent=solo?'Alle zeigen':'Einzeln zeigen'
  $('focus-key').innerHTML=`<option value="">${mode==='names'?'Top-Reihen':'Reihe wählen'}</option>`+Object.keys(v.series).sort((a,b)=>label(a).localeCompare(label(b),'de')).map(k=>`<option value="${k}">${label(k)}</option>`).join('')
  $('focus-key').value=pin||''
  if(pin)$('unpin').textContent=label(pin)+' lösen ×'
  setHint()
  chart.show(v,at)
  select(at)
}
function select(i){
  const v=view
  at=Math.max(0,Math.min(v.dates.length-1,i))
  const {dates,first,length,us,group,color,label,pct,all,series,share,rank,lanes}=v
  const y=dates[at],j=y-first,from=Math.max(first,y-length+1),then=j-20
  showRepair(from,y,us)
  const show=rank[at].slice(0,6)
  if(pin&&!show.includes(pin))show[show.length-1]=pin
  $('year').textContent=y;$('slider').value=y
  $('next').disabled=y===v.end;$('prev').disabled=y===v.start
  for(const el of document.querySelectorAll('.era'))el.setAttribute('aria-pressed',String(y>=+el.dataset.from&&y<=+el.dataset.at))
  if(v.custom){
    compare.rank(v,at)
    chart.select(at)
    if(!timer)slug()
    return
  }
  const rows=show.map(k=>{
    const current=series[k][at],delta=then>=0?current-share[k][then]:null
    const exact=mode!=='names'||rank[at].indexOf(k)<6
    const numRank=rank[at].findIndex(x=>series[x][at]===current)+1
    const up=delta>0?'up':delta<0?'down':''
    const digits=delta&&Math.abs(delta)<.05?3:v.decimalPlaces
    const comparison=delta==null?'—':delta!==0&&Math.abs(delta)<.0005?'≈ 0':(delta>0?'+':'')+decimal(delta,digits)
    const c=color(k)
    return `<button class="r-row ${pin===k?'selected':''}" style="--c:${c};--pct:${100*current/(series[rank[at][0]][at]||1)}%" data-key="${k}" aria-pressed="${pin===k}" title="${label(k)} · ${num(v.counts[k][j])} · Reihe ${pin===k?'lösen':'fixieren'}"><span><i style="${lanes.includes(k)?'':'background:none;border:1px solid var(--c)'}"></i>${exact?numRank+'.':'·'} ${label(k)}</span><b>${pct(current)}</b><em class="${up}">${comparison}</em><small></small></button>`
  }).join('')
  const years=y===from?y:from+'–'+y
  const leader=rank[at][0]
  let streak=1
  while(streak<=at&&v.leaders[at-streak].includes(leader))streak++
  const record=streak===1?'1 Jahr':streak+' Jahre'
  const rankTitle=us?'Aktive Kennungen · 225 Namen':group?(includeOpen?'Alle Nennungen':'Zugeordnete Nennungen*'):'Schreibweisen im Bestand'
  $('ranking').innerHTML=`<h3>${years}</h3><p>${rankTitle}<br><b style="color:${color(leader)}">${label(leader)}</b> · ${record} in Folge auf Platz 1</p><div class="r-row r-head"><span>Rang</span><span>Anteil</span><span>${then>=0?'Δ zu '+(y-20):'Δ 20 J.'}</span></div>${rows}<p>${then>=0?'Δ in Prozentpunkten.':'Noch keine 20 Vergleichsjahre.'} Zeile anklicken, um die Reihe im Diagramm zu fixieren.</p>`
  const n=all[j]
  if(group){
    const missing=omitted?.[length]?.missing[j]
    const rule=$(mode==='spaces'?'eng':'rg').value
    const forms=omitted?.[length]?.[rule]?.[j]
    const open=n-v.assigned[j]
    const info=forms==null?'':` Davon entfallen ${num(open-missing)} auf ${num(forms)} verschiedene ungeklärte Nachnamen und ${num(missing)} auf Einträge ohne auswertbaren Nachnamen.`
    $('group-foot').textContent=`* ${years} · ${num(open)} von ${num(n)} Nennungen (${decimal(100*open/n,2)} %) ohne Zuordnung ${includeOpen?'sind enthalten':'sind ausgenommen'}.`+info
  }
  const extra=group?` ${num(v.assigned[j])} Nennungen sind nach der gewählten Regel ${mode==='spaces'?'einem Namensraum':'einer Region'} zugeordnet. Die Gruppen beschreiben die Schreibweisen der Nachnamen. Die Herkunft der Personen bleibt offen.`:' Die historischen Dokumente können dieselbe Person mehrmals enthalten.'
  $('coverage').textContent=us?`${years} · ${num(n)} ${y===from?'aktive Erfinderkennungen':'Kennungen über die Jahre summiert'}. Pro US-Erteilungsjahr zählt jede aktive Kennung einmal. Die Rangliste vergleicht 225 Namen, der Anteil bezieht sich auf alle aktiven Kennungen.`:
    `${years} · ${num(n)} Nennungen · ${num(total(d.docs.slice(from-first,j+1)))} Dokumente im Ausgangsbestand.`+extra+' Der Quellenmix ändert sich. Ab 2023 wird der Bestand deutlich dünner.'
  if(mode==='spaces'){
    const rule=$('eng').value
    $('eng-link').textContent=(rule==='eng'?'Enge Zuordnung':(rule==='test'?'Weit mit Thomas als Test':'Weite Zuordnung')+' · '+num(v.added[j])+' zusätzliche englische Nennungen')+' · Namensliste für '+y+' im Atlas ↗'
    $('eng-link').href=`/erfinder/namensatlas?jahr=${y}&einteilung=${rule}&stand=${stand}${includeOpen?'&offen=1':''}#gruppen`
  }
  if(mode==='worlds'){
    const rule=$('rg').value
    function gap(key){
      let sum=0
      for(let t=from;t<=y;t++){
        const d=regional.years[t].alle[key]
        sum+=(d.eu||0)-(d.asia||0)
      }
      return sum
    }
    const gaps=Array.from($('rg').options,o=>gap(o.value))
    if(Math.min(...gaps)<0&&Math.max(...gaps)>0)$('coverage').textContent+=' In diesem Zeitraum hängt die Reihenfolge von Europa und Asien von der gewählten Zuordnung ab.'
    $('eng-link').textContent=$('rg').selectedOptions[0].textContent+(rule==='dest'?' · Schreibmuster begünstigen europäische Formen':rule==='breit'?' · enthält Modellwerte für Europa und Asien':'')+' · Namenslisten und Vergleich für '+y+' ↗'
    $('eng-link').href='/erfinder/namensatlas?jahr='+y+'&region=1&stufe='+rule+'&stand='+stand+(includeOpen?'&offen=1':'')+'#regionen'
  }
  chart.select(at)
  if(!timer)slug()
}
function pause(){
  clearInterval(timer);timer=null
  $('play').textContent='▶';$('play').title='Abspielen';$('play').setAttribute('aria-label','Abspielen')
}
function go(y){pause();select(y-view.start)}
function switchMode(next,k=null,isolate=false){
  const keepYear=!!view&&mode!=='us'&&next!=='us'
  mode=next;pin=k;solo=isolate
  if(mode==='us'&&$('range').value==='1976')$('range').value='all'
  render(keepYear?view.dates[at]:undefined)
}
function init(){
  const choice=(el,key)=>{if([...$(el).options].some(o=>o.value===params.get(key)))$(el).value=params.get(key)}
  choice('rg','stufe');choice('eng','einteilung');choice('smooth','fenster');choice('range','zeit')
  if(mode==='us'&&$('range').value==='1976')$('range').value='all'
  if(mode!=='vergleich'&&Object.hasOwn(mode==='us'?d.profiles:mode==='worlds'?regionalSeries():d[mode],params.get('spur')))pin=params.get('spur')
  solo=!!pin&&params.get('solo')==='1'
  render(Number(params.get('jahr')))
  for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>switchMode(button.dataset.mode)
  for(const id of ['smooth','range','eng','rg'])$(id).onchange=()=>render(view.dates[at])
  $('group-total').onclick=()=>{includeOpen=!includeOpen;render(view.dates[at])}
  $('flat').onclick=()=>chart.toggle()
  $('reset').onclick=()=>chart.reset()
  $('full').onclick=()=>{
    const large=$('observatory').classList.toggle('large')
    if(large)$('observatory').prepend($('group-picker'))
    else $('top-dialog').before($('group-picker'))
    $('full').setAttribute('aria-pressed',String(large));$('full').textContent=large?'×':'⛶'
    $('full').title=large?'Verkleinern (Esc)':'Ansicht vergrößern';$('full').setAttribute('aria-label',$('full').title)
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('top-dialog').open&&$('observatory').classList.contains('large'))$('full').click()})
  $('slider').oninput=e=>go(+e.target.value)
  $('next').onclick=()=>go(view.dates[at]+1)
  $('prev').onclick=()=>go(view.dates[at]-1)
  $('play').onclick=()=>{
    if(timer){pause();slug();return}
    if(at===view.dates.length-1)select(0)
    $('play').textContent='Ⅱ';$('play').title='Pause';$('play').setAttribute('aria-label','Pause')
    timer=setInterval(()=>{
      select(at+1)
      if(at===view.dates.length-1){pause();slug()}
    },view.dates.length>100?160:440)
  }
  for(const id of ['eras','history'])$(id).onclick=e=>{
    const b=e.target.closest('[data-at]')
    if(b)go(+b.dataset.at)
  }
  $('ranking').onclick=e=>{
    const top=e.target.closest('[data-top]')
    if(top){compare.showTop(top.dataset.top,view,at);return}
    const b=e.target.closest('[data-key]')
    if(!b)return
    pin=pin===b.dataset.key?null:b.dataset.key;solo=false
    render(view.dates[at])
    if(!e.detail)$('ranking').querySelector('[data-key="'+b.dataset.key+'"]')?.focus()
  }
  $('unpin').onclick=()=>{pin=null;solo=false;render(view.dates[at])}
  $('focus-key').onchange=e=>{pin=e.target.value||null;if(!pin)solo=false;render(view.dates[at])}
  $('solo').onclick=()=>{solo=!solo;render(view.dates[at])}
  profiles(d,(k,historic=false)=>{
    $('range').value='all'
    switchMode(historic?'names':'us',k,historic)
    location.hash='zeit'
    $('zeit').scrollIntoView()
  })
  if(location.hash&&$(location.hash.slice(1)))$(location.hash.slice(1)).scrollIntoView({behavior:'instant'})
}
const folder='/erfinder/namensatlas/'
const windows=fetch('/erfinder/zeitreise/auslassungen-'+stand+'.json?v=1').then(r=>r.ok?r.json():null).catch(()=>null)
const broad=fetch(folder+'lesarten/'+stand+'-zeit.json?v=2').then(r=>r.ok?r.json():null).catch(()=>null)
Promise.all(['/erfinder/zeitreise/daten.json?v=1',folder+'bereinigt/schritte.json?v=2',
  ...(adjusted?[folder+root+'zeit.json?v=2']:[folder+'englisch.json?v=1',folder+'regionen.json?v=1'])
].map(async url=>{
  const r=await fetch(url)
  if(!r.ok)throw Error('HTTP '+r.status)
  return r.json()
 })).then(async ([data,steps,review,regions])=>{
  d=data
  d.labels.oceania='Ozeanien'
  if(adjusted){
    d.names=review.names;d.n=review.n;d.spaces=review.spaces
    english={years:review.eng};regional={years:review.rg}
  }else{english=review;regional=regions}
  omitted=await windows
  const estimates=await broad
  if(estimates)for(const [year,counts] of Object.entries(estimates))regional.years[year].alle.breit=counts
  else $('rg').querySelector('[value="breit"]').remove()
  showRepair=install(steps)
  try {
    compare=await makeComparison({stand,params,change:switchMode,stop:pause})
  }catch(error){
    if(mode==='vergleich')mode='spaces'
    document.querySelector('[data-mode="vergleich"]').hidden=true
    $('group-picker').textContent='Die Gruppensuche ist vorübergehend nicht verfügbar. Bitte lade die Seite erneut.'
    console.error(error)
  }
  init()
}).catch(e=>{
  $('lead').textContent='Die Zeitreihe konnte nicht geladen werden. Bitte lade die Seite erneut.'
  console.error(e)
})
