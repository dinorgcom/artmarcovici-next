import {planet} from './globus.js?v=1'
import {installTimeline} from './zeitdiagramm.js?v=1'
const get=id=>document.getElementById(id)
const labels={
  eu:'Europa',asia:'Asien',other:'Übrige Regionen',africa:'Afrika',americas:'Indigene Namen Amerikas',oceania:'Ozeanien',
  assigned:'Einer Region zugeordnet',rest:'Ohne eindeutige Region',all:'Alle Nennungen',
  multi:'Mehrere Regionen',transregional:'Gebietsübergreifend',open:'Kein regionaler Hinweis',
  missing:'Kein auswertbarer Nachname',outside:'Außerhalb der Namensliste',
  proofRest:'Offen mit erweiterten Belegen',broadRest:'Offen bei breiter Schätzung'
}
const colors={
  eu:'#ffc371',asia:'#58decf',other:'#b7abfb',africa:'#91b8ec',americas:'#ed9378',oceania:'#c59fe5',rest:'#867d72',proofRest:'#dfbd7d',broadRest:'#79cebb',missing:'#91b8ec'
}
const unresolved=['open','multi','transregional','missing','outside']
const datasets={clean:'Bereinigt',test:'Strenger Rollentest',roh:'Ursprünglich'}
const fmt=new Intl.NumberFormat('de-DE')
const count=n=>fmt.format(n)
const precision=[0,1,2,3,4,5].map(d=>new Intl.NumberFormat('de-DE',{style:'percent',minimumFractionDigits:d,maximumFractionDigits:d}))
function share(n,total){
  if(!total)return '–'
  if(!n||n===total)return precision[0].format(n/total)
  const p=n*100/total
  const digits=Math.min(5,Math.max(2,-Math.floor(Math.log10(Math.min(p,100-p)))))
  if(p<0.000005)return '< 0,00001 %'
  if(p>99.999995)return '> 99,99999 %'
  return precision[digits].format(n/total)
}
function node(tag,text,cls){
  const element=document.createElement(tag)
  if(text!==undefined)element.textContent=text
  if(cls)element.className=cls
  return element
}
function svg(tag,attrs,text){
  const element=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,value]of Object.entries(attrs))element.setAttribute(key,value)
  if(text!==undefined)element.textContent=text
  return element
}

// Each entry has one bucket. The five regions use a second denominator for the narrower comparison.
export function regionalCounts(v,buckets,groups,limit){
  const result={all:v.n,missing:v.n-v.s,outside:v.s-v.sums[limit][1]}
  for(const k of [...groups,'multi','transregional','open'])result[k]=buckets[k]||0
  result.assigned=groups.reduce((n,k)=>n+result[k],0)
  result.rest=unresolved.reduce((n,k)=>n+result[k],0)
  if(result.assigned+result.rest!==v.n||Object.values(result).some(n=>!Number.isSafeInteger(n)||n<0)){
    throw Error('Die Regionalwerte stimmen nicht mit der Zahl der Nennungen überein.')
  }
  return result
}

// A missing family name has no spelling. Names outside a top list are a filter, not an ambiguous reading.
export function basisNote({all,assigned,missing,outside,forms},full){
  const rest=all-assigned,open=rest-missing-outside
  const head='* '+count(rest)+' von '+count(all)+' Nennungen ('+share(rest,all)+') '+(full?'liegen außerhalb der Zuordnung.':'sind ausgenommen.')
  const reason=[]
  if(open)reason.push(count(open)+' auf '+(forms==null?'ungeklärte Nachnamen':forms===1?'einen ungeklärten Nachnamen':count(forms)+' verschiedene ungeklärte Nachnamen'))
  if(missing)reason.push(count(missing)+' auf Einträge ohne auswertbaren Nachnamen')
  if(outside)reason.push(count(outside)+' auf Namen außerhalb der gewählten Liste')
  if(!rest)return '* Alle '+count(all)+' Nennungen sind zugeordnet.'
  const pieces=reason.length>1?reason.slice(0,-1).join(', ')+' und '+reason.at(-1):reason[0]
  return head+' Davon entfallen '+pieces+'.'
}

export function installWorlds({annual,regions,years,stand,groups,omitted,onPeriod,onGroup,onRule,query,onTab,catalog,file,onHistory}){
  const allYears=Object.keys(annual).map(Number).filter(Boolean).sort((a,b)=>a-b)
  const span=allYears[0]+'–'+allYears.at(-1)
  const recent=allYears.filter(y=>y>=2000).reduce((sum,y)=>sum+annual[y].n,0)
  const weight=share(recent,annual[0].n)+' aller Nennungen stammen aus den Jahren ab 2000.'
  const ring=get('world-ring'),globe=planet(get('planet'),get('world-ticks'),file)
  const controls=get('world-rule')
  controls.replaceChildren(...Array.from(get('rg').options,o=>o.cloneNode(true)))
  controls.onchange=()=>onRule(controls.value)
  const segments=()=>state.full?['eu','asia','other','rest']:['eu','asia','other']
  const total=()=>state.full?selected.all:selected.assigned
  let rows,cacheKey,state,selected,focusKey,showRest=false
  const graph=installTimeline({years,groups,onPeriod,query,onHistory,onTab,labels,colors,share,catalog})
  const fine=groups.filter(k=>!['eu','asia'].includes(k))
  function paint(k){
    if(fine.includes(k))k='other'
    if(k===focusKey)return
    focusKey=k
    for(const circle of ring.children)circle.style.opacity=(!k||circle.dataset.area===k)?'1':'.33'
    if(state.whole)globe(k)
  }
  function focusedArea(){
    const area=document.activeElement?.closest('[data-area]')?.dataset.area
    return segments().includes(area)?area:null
  }
  function showDetails(k){
    if(k==='eu'||k==='asia'){catalog.reveal(k);return}
    const wrap=get('regional-details')
    wrap.open=true
    if(k==='rest'){showRest=true;restState()}
    wrap.scrollIntoView({block:'start'})
    wrap.querySelector('summary').focus({preventScroll:true})
  }
  function drawRing(){
    const circles=[],buttons=[]
    let offset=0
    for(const k of segments()){
      const n=selected[k],caption=k==='rest'?(selected.outside?'Übrige Nennungen':'Offene Fälle'):labels[k]
      const length=total()?100*n/total():0
      if(n){
        const circle=svg('circle',{cx:120,cy:120,r:103,fill:'none',stroke:k==='rest'?colors.rest:'url(#orbit-'+k+')','stroke-width':12,
          pathLength:100,'stroke-dasharray':length+' '+(100-length),'stroke-dashoffset':-offset,
          transform:'rotate(-90 120 120)','data-area':k})
        circle.onpointerenter=()=>paint(k)
        circle.onpointerleave=()=>paint(focusedArea())
        circle.onclick=()=>showDetails(k)
        offset+=length
        circles.push(circle)
      }
      const button=node('button',null,'region-item')
      button.type='button'
      button.dataset.area=k
      button.style.setProperty('--swatch',colors[k])
      const main=node('span',null,'area-name')
      main.append(node('b',caption),node('small',count(n)+(n===1?' Nennung':' Nennungen')))
      const text=length&&length<.005?share(n,total()):length.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' %'
      const value=node('span',null,'area-value')
      const at=text.indexOf(',')
      if(!total())value.textContent='–'
      else if(at>0&&!text.startsWith('<'))value.append(text.slice(0,at),node('span',text.slice(at).replace(/\s*%$/,'').replace(',',document.documentElement.lang==='en'?'.':',')),node('small',document.documentElement.lang==='en'?'%':' %'))
      else value.textContent=text
      const arrow=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'})
      arrow.append(svg('path',{d:'M4 12h16m-7-7 7 7-7 7'}))
      const cue=k==='eu'||k==='asia'?'Namensräume anzeigen':'Aufschlüsselung anzeigen'
      button.append(main,value,arrow)
      button.setAttribute('aria-label',caption+' · '+count(n)+' Nennungen · '+share(n,total())+' · '+cue)
      button.title=cue
      button.onpointerenter=()=>paint(k)
      button.onpointerleave=()=>paint(focusedArea())
      button.onfocus=()=>paint(k)
      button.onblur=()=>paint()
      button.onclick=()=>showDetails(k)
      buttons.push(button)
    }
    get('region-cards').replaceChildren(...buttons)
    ring.replaceChildren(...circles)
    focusKey=null
    paint()
  }
  get('world-details-back').onclick=()=>get('atlas-nav').scrollIntoView()
  function restState(){
    get('world-rest').hidden=!state.full||!showRest
    get('world-rest-toggle')?.setAttribute('aria-expanded',String(showRest))
  }
  function makeRow(k){
    const tr=node('tr')
    const n=selected[k],group=groups.includes(k),canOpen=n>0&&(group||['open','multi','transregional'].includes(k))
    const rowHead=node('th'),toggle=k==='rest'
    rowHead.scope='row'
    tr.dataset.area=k
    const action=node(toggle||canOpen?'button':'span',toggle&&selected.outside?'Übrige Nennungen':labels[k],'world-name')
    if(toggle||canOpen){
      action.type='button'
      tr.onclick=e=>{if(!action.contains(e.target)&&!window.getSelection()?.toString()){action.focus({preventScroll:true});action.click()}}
      if(toggle){
        action.id='world-rest-toggle'
        action.setAttribute('aria-controls','world-rest')
        action.onclick=()=>{showRest=!showRest;restState()}
      }else{
        action.setAttribute('aria-haspopup','dialog')
        action.title=labels[k]+' · Häufigste Nachnamen'
        action.onclick=()=>onGroup(k)
      }
    }
    if(group||toggle){
      action.style.setProperty('--swatch',colors[k])
      action.onfocus=()=>paint(k)
      action.onblur=()=>paint()
      // Closing a dialog can fire mouseenter without moving the pointer. Retain the focused row.
      tr.onmouseenter=()=>paint(focusedArea()||k)
      tr.onmousemove=e=>{if(e.movementX||e.movementY)paint(k)}
      tr.onmouseleave=()=>paint(focusedArea())
    }
    rowHead.append(action)
    const inside=group||k==='assigned'?share(n,selected.assigned):'–'
    tr.append(rowHead,node('td',count(n)))
    if(state.full)tr.append(node('td',share(n,selected.all)))
    tr.append(node('td',inside))
    return tr
  }
  function update(next){
    const {whole,year,limit,stage}=next
    const key=limit+'/'+stage
    if(key!==cacheKey){
      rows={}
      for(const y of [0,...allYears]){
        const choices=regions[y][limit]
        rows[y]=regionalCounts(annual[y],choices[stage],groups,limit)
        rows[y].other=fine.reduce((n,k)=>n+rows[y][k],0)
        rows[y].forms=omitted?.[y]?.[limit]?.[stage]
        if(choices.breit){
          rows[y].proofRest=regionalCounts(annual[y],choices.extended,groups,limit).rest
          rows[y].broadRest=regionalCounts(annual[y],choices.breit,groups,limit).rest
        }
      }
      cacheKey=key
    }
    state=next
    controls.value=stage
    selected=rows[whole?0:year]
    if(whole){
      get('world-years').textContent=span+' · '+count(allYears.length)+' Jahrgänge'
      drawRing()
      const amount=node('strong',count(total()))
      get('world-scope').replaceChildren(amount,state.full?' Nennungen gesamt':' zugeordnete Nennungen*')
    }
    get('world-areas').replaceChildren(...groups.map(makeRow))
    get('world-all-col').hidden=!state.full
    get('world-table').classList.toggle('assigned-only',!state.full)
    get('world-totals').replaceChildren(...(state.full?['assigned','rest']:['assigned']).map(makeRow))
    get('world-rest').replaceChildren(...unresolved.filter(k=>k!=='outside'||limit!=='alle').map(makeRow))
    get('world-foot').replaceChildren(...(state.full?[makeRow('all')]:[]))
    restState()
    get('world-base').textContent=basisNote(selected,state.full)
    const time=(whole?'Jede Nennung zählt gleich. '+weight+' ':'')+(whole||year>=2023?'Ab 2023 sind die Jahrgänge lückenhaft. ':'')
    const list=limit==='alle'?'':'Die ausgewählte Liste erfasst '+count(selected.all-selected.missing-selected.outside)+' Nennungen. Die übrigen sind in der Fußnote ausgewiesen. '
    get('world-caveat').textContent=time+list+(stage==='breit'?'Das Zeichenmodell ergänzt nur Europa und Asien und begünstigt vor allem europäische Formen. Andere Regionen sind in den Quellen schwach vertreten.':'Einige Sprachen sind in den Quellen schwach vertreten. Das kann kleine Anteile erklären.')
    const timeline=get('world-3d')
    timeline.href='/erfinder/zeitreise?blick=worlds&stufe='+stage+'&jahr='+(whole?2022:Math.min(year,2022))+'&fenster=1&stand='+stand+(state.full?'&offen=1':'')+'#zeit'
    timeline.title=limit==='alle'?'3D-Zeitreise bis 2022':'3D-Zeitreise · alle Namen bis 2022'
    get('world-loading').hidden=true
    get('world-view').hidden=false
    graph.update(rows,state)
    const bias=get('world-bias')
    bias.textContent=stage==='breit'?'Das Zeichenmodell ergänzt nur Europa und Asien. Andere Regionen sind in den Quellen schwächer vertreten.':'Die Angaben beziehen sich auf Nachnamen. Die Quellen decken die Regionen unterschiedlich gut ab.'
    bias.hidden=!state.whole
  }
  get('world-download').onclick=()=>{
    const fields=['Zeitraum','Erfasste Jahre','Datenstand','Belegstufe','Namensliste','Dokumente im Ausgangsbestand','Alle Nennungen','Einer Region zugeordnet','Gruppe','Nennungen','Anteil an allen in Prozent','Anteil an zugeordneten in Prozent','Verschiedene ungeklärte Nachnamen der Auswahl']
    const lines=[fields.map(s=>window.inventorText?.(s)??s).join(';')]
    const decimal=(n,d)=>d?(n*100/d).toFixed(8).replace('.',','):''
    for(const y of [0,...allYears]){
      const r=rows[y]
      const head=[y||span,y?1:allYears.length,datasets[stand],controls.selectedOptions[0].textContent,get('limit').selectedOptions[0].textContent,annual[y].d,r.all,r.assigned]
      for(const k of [...groups,...unresolved]){
        if(k==='outside'&&state.limit==='alle')continue
        lines.push([...head.map(t=>window.inventorText?.(t)??t),window.inventorText?.(labels[k])??labels[k],r[k],decimal(r[k],r.all),groups.includes(k)?decimal(r[k],r.assigned):'',r.forms??''].join(';'))
      }
    }
    const a=node('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
    a.download=`BIEST-Weltregionen-${span}-${stand}-${state.stage}-${state.limit}.csv`
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return {update,graph}
}
