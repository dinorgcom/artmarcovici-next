const get=id=>document.getElementById(id)
const metric=get('rdMetric'),from=get('rdFrom'),to=get('rdTo')
const labels={DEU:'Deutschland',GBR:'Vereinigtes Königreich',CHN:'China',KOR:'Südkorea',WLD:'Welt'}
const color={DEU:'#efba69',GBR:'#73ded0',CHN:'#f58e7a',KOR:'#a2bafa',WLD:'#c8d1d6'}
const unit={
  whole:'Publikationen mit Beteiligung pro Jahr',
  weighted:'Anteilig zugerechnete Publikationen pro Jahr',
  domestic:'Nur inländische Einrichtungen',
  international:'Internationale Publikationen pro Jahr',
  spending:'Ausgaben für Forschung und Entwicklung'
}
const notes={
  whole:'Eine gemeinsame Arbeit aus Berlin und Oxford zählt einmal für Deutschland, einmal für das Vereinigte Königreich und einmal für die Welt. Die Länderanteile können sich dadurch auf mehr als 100 % summieren.',
  weighted:'Jede Arbeit wird gemäß den institutionellen Adressen der Autorinnen und Autoren auf die beteiligten Länder aufgeteilt. Die NSF weist Südkorea in dieser Reihe nicht einzeln aus.',
  domestic:'Hier zählen Arbeiten, an denen ausschließlich Einrichtungen desselben Landes beteiligt waren. Weltweit werden solche Arbeiten aus allen Ländern gezählt.',
  international:'An diesen Arbeiten waren Einrichtungen aus mindestens zwei Ländern beteiligt. Die Weltzeile zählt jede internationale Arbeit einmal.',
  spending:'Milliarden US-Dollar zu Preisen und Kaufkraftparitäten von 2020. Die gemeinsamen Daten reichen bis 2023. Für 2024 fehlt der britische Wert. Die CSV enthält die weiteren Länder bis 2024.'
}
const fmt=(x,n=0)=>x.toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n})
const pct=x=>fmt(x,1)+' %'
const signed=(x,n=1)=>(x>0?'+':'')+fmt(x,n)
const diff=(a,b)=>100*(b-a)/a
const years=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const params=new URLSearchParams(location.search)
let data
const limits=()=>metric.value==='spending'?[1991,2023]:[2002,2024]
function setYears(a,b){
  const [lo,hi]=limits()
  b=Math.min(hi,Math.max(lo+1,b))
  a=Math.min(b-1,Math.max(lo,a))
  const options=(l,h)=>years(l,h).map(y=>`<option>${y}</option>`).join('')
  from.innerHTML=options(lo,b-1)
  to.innerHTML=options(a+1,hi)
  from.value=a
  to.value=b
}
function line(values,key,yearsList){
  const max=Math.max(...values)
  const x=i=>i*400/(values.length-1)
  const y=v=>54-48*v/max
  const path=values.map((v,i)=>[x(i).toFixed(2),y(v).toFixed(2)].join(',')).join(' ')
  const ref=yearsList.indexOf(2019)
  const cut=ref>0&&ref<values.length-1?`<path d="M${x(ref)} 1V54" stroke="#d7cdbb" stroke-dasharray="3 4"/>`:''
  return `<svg aria-hidden="true" viewBox="0 0 400 58" preserveAspectRatio="none" style="color:${color[key]}">
    <path d="M0 54H400" stroke="#586971"/>
    <polygon points="0,54 ${path} 400,54" fill="currentColor" opacity=".12"/>${cut}
    <polyline points="${path}" fill="none" stroke="currentColor" stroke-width="2.25" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <path class="rdMarker" stroke="white" opacity=".85"/></svg>`
}
function draw(save=true){
  const m=metric.value,s=data[m],a=+from.value,b=+to.value,cash=m==='spending'
  const [lo,hi]=limits()
  const ticks=years(a,b),digits=cash?1:0
  const has2019=a<2019&&b>2019
  const share=(k,t)=>fmt(s[k][t]/s.WLD[t]*100,2)+' %'
  const flags=new Set()
  const change=(x,y)=>`<span class="${y<x?'rdDown':'rdUp'}">${signed(diff(x,y))} %</span>`
  const cols=Object.keys(labels).filter(k=>s[k][a]!=null&&s[k][b]!=null)
  get('rdHeading').textContent=unit[m]
  get('rdScale').textContent=cash?'Milliarden USD · Kaufkraft 2020':'Absolute Zahlen · '+a+'–'+b
  const legend=cash?'OECD-Status':'Weltanteil'
  get('rdTable').innerHTML=`<div class="rdRow rdHead"><span>Standort</span><span>${a}</span><span>Jahresverlauf</span><span>${b}</span><span>Seit ${a}</span><span>${has2019?'Seit 2019':'Differenz'}</span><span>${legend}</span></div>`+
    cols.map(k=>{
      const v=s[k],start=v[a],end=v[b]
      const codes=[...new Set(ticks.flatMap(t=>[...(data.flags[k][t]||'')]))].sort()
      if(cash)codes.forEach(flag=>flags.add(flag))
      const context=cash?codes.join(' · ')||'–':k==='WLD'?'100 %':share(k,a)+' → '+share(k,b)
      return `<div class="rdRow" data-code="${k}">
        <strong><i style="background:${color[k]}"></i>${labels[k]}</strong>
        <span data-label="${a}">${fmt(start,digits)}</span>
        <div class="rdLine">${line(ticks.map(t=>v[t]),k,ticks)}<output hidden></output></div>
        <b data-label="${b}">${fmt(end,digits)}</b>
        <b data-label="Seit ${a}">${change(start,end)}</b>
        <span data-label="${has2019?'Seit 2019':'Differenz'}">${has2019?change(v[2019],end):signed(end-start,digits)}</span>
        <span data-label="${legend}">${context}</span>
      </div>`
    }).join('')
  const plots=[...get('rdTable').querySelectorAll('.rdLine')]
  for(const plot of plots){
    plot.onpointermove=plot.onpointerdown=e=>{
      const box=plot.getBoundingClientRect()
      const i=Math.round((b-a)*Math.max(0,Math.min(1,(e.clientX-box.left)/box.width)))
      for(const p of plots){
        const code=p.parentElement.dataset.code
        const tag=p.querySelector('output')
        tag.hidden=false
        tag.textContent=(a+i)+' · '+fmt(s[code][a+i],digits)
        p.querySelector('.rdMarker').setAttribute('d','M'+400*i/(b-a)+' 1V54')
        tag.style.left=Math.max(0,Math.min(p.clientWidth-tag.offsetWidth,i/(b-a)*p.clientWidth-tag.offsetWidth/2))+'px'
      }
    }
    plot.onpointerleave=()=>plots.forEach(p=>{
      p.querySelector('output').hidden=true
      p.querySelector('.rdMarker').removeAttribute('d')
    })
  }
  get('rdRead').textContent='Jede Kurve reicht von null bis zum eigenen Maximum. Die Höhen sind nur innerhalb einer Zeile vergleichbar. '+(has2019?'Die gestrichelte Linie markiert 2019. ':'')+'Berühre die Kurven für Jahreswerte.'
  const changes=k=>signed(diff(s[k][a],s[k][b]))+' %'
  let text=`Veränderung von ${a} bis ${b} · Deutschland <b>${changes('DEU')}</b> · Vereinigtes Königreich <b>${changes('GBR')}</b> · China <b>${changes('CHN')}</b>`
  if(m==='weighted'){
    const gap=s.WLD[b]-s.WLD[a],cn=s.CHN[b]-s.CHN[a]
    if(gap>0&&cn>0&&cn<=gap)text=`Weltweit stieg das jährliche Publikationsvolumen um ${fmt(gap)}. Auf China entfielen davon <b>${fmt(cn)} (${pct(100*cn/gap)})</b>. In Deutschland betrug die Veränderung ${signed(s.DEU[b]-s.DEU[a],0)}, im Vereinigten Königreich ${signed(s.GBR[b]-s.GBR[a],0)}.`
  }else if(m==='whole'){
    text=`Weltweit <b>${changes('WLD')}</b> von ${a} bis ${b}. Mit deutscher Beteiligung ${changes('DEU')}, mit britischer ${changes('GBR')}. Wenn man die Arbeiten anteilig aufteilt, ergeben sich <b>${signed(diff(data.weighted.DEU[a],data.weighted.DEU[b]))} %</b> für Deutschland und <b>${signed(diff(data.weighted.GBR[a],data.weighted.GBR[b]))} %</b> für das Vereinigte Königreich.`
    if(a<2019&&b===2024)text+=` Von 2019 bis 2024 zeigt die anteilige Zählung einen leichten Rückgang in Deutschland (${signed(diff(data.weighted.DEU[2019],data.weighted.DEU[b]))} %) und im Vereinigten Königreich (${signed(diff(data.weighted.GBR[2019],data.weighted.GBR[b]))} %).`
  }else if(cash){
    const status={B:'B = Zeitreihenbruch',D:'D = abweichende Definition',E:'E = geschätzt',P:'P = vorläufig'}
    text=[...flags].sort().map(f=>status[f]).join(' · ')||'Die OECD kennzeichnet in diesem Zeitraum keine Besonderheiten.'
    if(flags.has('B')||flags.has('D'))text+=' Vergleiche über diese Änderungen hinweg sind eingeschränkt.'
  }else{
    text+=' · Südkorea <b>'+changes('KOR')+'</b>'
  }
  get('rdInsight').innerHTML=text
  get('rdNote').textContent=notes[m]
  for(const btn of get('rdPresets').children)btn.setAttribute('aria-pressed',String((+btn.dataset.start||lo)===a&&b===hi))
  if(save){
    const u=new URL(location.href)
    for(const [id,value,base] of [['rdMetric',m,'whole'],['rdFrom',a,lo],['rdTo',b,hi]]){
      if(value===base)u.searchParams.delete(id)
      else u.searchParams.set(id,value)
    }
    u.hash='forschung'
    history.replaceState(null,'',u)
  }
}
async function start(){
  const r=await fetch('/erfinder/konzentration/forschung.json?v=1')
  if(!r.ok)throw Error('HTTP '+r.status)
  data=await r.json()
  if([...metric.options].some(o=>o.value===params.get('rdMetric')))metric.value=params.get('rdMetric')
  const [lo,hi]=limits()
  setYears(Number(params.get('rdFrom'))||lo,Number(params.get('rdTo'))||hi)
  let previous=[lo,hi]
  metric.onchange=()=>{
    const [min,max]=limits()
    setYears(+from.value===previous[0]?min:+from.value,+to.value===previous[1]?max:+to.value)
    previous=[min,max]
    draw()
  }
  from.onchange=to.onchange=()=>{setYears(+from.value,+to.value);draw()}
  get('rdPresets').onclick=e=>{
    const tag=e.target.closest('button')
    if(!tag)return
    const [min,max]=limits()
    setYears(+tag.dataset.start||min,max)
    draw()
  }
  draw(false)
  const anchor=document.getElementById(location.hash.slice(1))
  if(anchor&&(get('forschung').compareDocumentPosition(anchor)&Node.DOCUMENT_POSITION_FOLLOWING))anchor.scrollIntoView({behavior:'instant'})
}
start().catch(e=>{get('rdTable').textContent='Jahresdaten nicht verfügbar. Bitte lade die Seite erneut oder nutze die CSV.';console.error(e)})
