const get=id=>document.getElementById(id)
const labels={
  eu:'Europa',asia:'Asien',africa:'Afrika',americas:'Indigene Namen Amerikas',oceania:'Ozeanien',
  assigned:'Einer Region zugeordnet',rest:'Ohne eindeutige Region',all:'Alle Nennungen',
  multi:'Mehrere Regionen',transregional:'Gebietsübergreifend',open:'Kein regionaler Hinweis',
  missing:'Kein auswertbarer Nachname',outside:'Außerhalb der Namensliste',
  proofRest:'Offen mit erweiterten Belegen',broadRest:'Offen bei breiter Schätzung'
}
const colors={
  eu:'#dfbd7d',asia:'#79cebb',africa:'#91b8ec',americas:'#ed9378',oceania:'#c59fe5',rest:'#867d72',proofRest:'#dfbd7d',broadRest:'#79cebb',missing:'#91b8ec'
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
  const digits=Math.min(5,Math.max(2,1-Math.floor(Math.log10(Math.min(p,100-p)))))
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

export function installWorlds({annual,regions,years,stand,groups,omitted,onPeriod,onGroup,onRule,query,onHistory}){
  const allYears=Object.keys(annual).map(Number).filter(Boolean).sort((a,b)=>a-b)
  const span=allYears[0]+'–'+allYears.at(-1)
  const recent=allYears.filter(y=>y>=2000).reduce((sum,y)=>sum+annual[y].n,0)
  const weight=share(recent,annual[0].n)+' aller Nennungen stammen aus den Jahren ab 2000.'
  const ring=get('world-ring'),center=get('world-center')
  const controls=get('world-rule')
  controls.replaceChildren(...Array.from(get('rg').options,o=>o.cloneNode(true)))
  controls.onchange=()=>onRule(controls.value)
  const segments=()=>state.full?[...groups,'rest']:groups
  const total=()=>state.full?selected.all:selected.assigned
  let rows,cacheKey,state,selected,focusKey,showRest=false
  const graph=installHistory({years,groups,onPeriod,query,onHistory,stand})
  function paint(k){
    if(!k)k='assigned'
    if(k===focusKey)return
    focusKey=k
    const n=selected[k]
    const [main,label,value]=center.children
    const overview=!state.full&&k==='assigned'
    main.textContent=overview?count(n):share(n,total())
    center.classList.toggle('show-count',overview)
    center.classList.toggle('long-share',main.textContent.length>7)
    label.textContent=overview?(n?'Nennungen mit Region*':'Keine Zuordnung'):k==='rest'&&selected.outside?'Übrige Nennungen':labels[k]
    value.textContent=overview?(state.whole?span:state.year):count(n)+(n===1?' Nennung':' Nennungen')
    main.style.color=colors[k]&&k!=='rest'?colors[k]:''
    for(const circle of ring.children){
      const active=k==='assigned'?circle.dataset.area!=='rest':circle.dataset.area===k
      circle.style.opacity=active?'1':k==='assigned'?'.72':'.23'
    }
  }
  function focusedArea(){
    const area=document.activeElement?.closest('#world-table tr')?.dataset.area
    return segments().includes(area)?area:null
  }
  function drawRing(){
    const circles=[]
    let offset=0
    for(const k of segments()){
      const n=selected[k]
      if(!n)continue
      const length=100*n/total()
      const circle=svg('circle',{cx:120,cy:120,r:106,fill:'none',stroke:colors[k],'stroke-width':20,
        pathLength:100,'stroke-dasharray':length+' '+(100-length),'stroke-dashoffset':-offset,
        transform:'rotate(-90 120 120)','data-area':k})
      offset+=length
      circles.push(circle)
    }
    ring.replaceChildren(...circles)
    focusKey=null
    paint()
  }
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
    get('world-years').textContent=whole?span+' · '+count(allYears.length)+' Jahrgänge':year+' · Einzeljahr'
    drawRing()
    const scope=get('world-scope')
    const source=node('a',datasets[stand]+' ↓')
    source.href='#repair'
    scope.replaceChildren(node('strong',count(selected.all)+' Erfindernennungen'),source,' · '+controls.selectedOptions[0].textContent)
    get('world-areas').replaceChildren(...groups.map(makeRow))
    get('world-all-col').hidden=!state.full
    get('world-table').classList.toggle('assigned-only',!state.full)
    get('world-totals').replaceChildren(...(state.full?['assigned','rest']:['assigned']).map(makeRow))
    get('world-rest').replaceChildren(...unresolved.filter(k=>k!=='outside'||limit!=='alle').map(makeRow))
    get('world-foot').replaceChildren(...(state.full?[makeRow('all')]:[]))
    restState()
    get('world-base').textContent=basisNote(selected,state.full)+(state.full?' Der Ring bezieht sich auf alle Nennungen.':'')
    const time=(whole?'Jede Nennung zählt gleich. '+weight+' ':'')+(whole||year>=2023?'Ab 2023 sind die Jahrgänge lückenhaft. ':'')
    const list=limit==='alle'?'':'Die ausgewählte Liste erfasst '+count(selected.all-selected.missing-selected.outside)+' Nennungen. Die übrigen sind in der Fußnote ausgewiesen. '
    get('world-caveat').textContent=time+list+(stage==='breit'?'Das Zeichenmodell ergänzt nur Europa und Asien und begünstigt vor allem europäische Formen. Andere Regionen sind in den Quellen schwach vertreten.':'Einige Sprachen sind in den Quellen schwach vertreten. Das kann kleine Anteile erklären.')
    const timeline=get('world-3d')
    timeline.href='/erfinder/zeitreise?blick=worlds&stufe='+stage+'&jahr='+(whole?2022:Math.min(year,2022))+'&fenster=1&stand='+stand+(state.full?'&offen=1':'')+'#zeit'
    timeline.textContent=limit==='alle'?'3D-Zeitreise bis 2022 ↗':'3D-Zeitreise · alle Namen bis 2022 ↗'
    get('world-loading').hidden=true
    get('world-view').hidden=false
    graph.update(rows,whole,year,state.full)
  }
  get('world-download').onclick=()=>{
    const fields=['Zeitraum','Erfasste Jahre','Datenstand','Belegstufe','Namensliste','Dokumente im Ausgangsbestand','Alle Nennungen','Einer Region zugeordnet','Gruppe','Nennungen','Anteil an allen in Prozent','Anteil an zugeordneten in Prozent','Verschiedene ungeklärte Nachnamen der Auswahl']
    const lines=[fields.join(';')]
    const decimal=(n,d)=>d?(n*100/d).toFixed(8).replace('.',','):''
    for(const y of [0,...allYears]){
      const r=rows[y]
      const head=[y||span,y?1:allYears.length,datasets[stand],controls.selectedOptions[0].textContent,get('limit').selectedOptions[0].textContent,annual[y].d,r.all,r.assigned]
      for(const k of [...groups,...unresolved]){
        if(k==='outside'&&state.limit==='alle')continue
        lines.push([...head,labels[k],r[k],decimal(r[k],r.all),groups.includes(k)?decimal(r[k],r.assigned):'',r.forms??''].join(';'))
      }
    }
    const a=node('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
    a.download=`BIEST-Weltregionen-${span}-${stand}-${state.stage}-${state.limit}.csv`
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return {update}
}

function installHistory({years,groups,onPeriod,query,onHistory,stand}){
  const panel=get('world-over-time'),toggle=get('world-graph')
  const plot=get('world-plot'),slider=get('world-slider'),series=get('world-series')
  const first=years[0],last=years.at(-1),lastFull=Math.min(last,2022)
  let rows,whole,year,absolute=false,chart,priorRows,full=false
  const allBase=()=>full||['pruefung','rest'].includes(series.value)
  const base=y=>allBase()?rows[y].all:rows[y].assigned
  const tracks=()=>series.value==='compare'?(full?['eu','asia','rest']:['eu','asia']):series.value==='pruefung'?['proofRest','broadRest','missing']:[series.value]
  const clr=k=>k==='rest'?'#bcb2a4':colors[k]
  series.add(new Option('Europa, Asien und offene Fälle','compare'))
  for(const key of [...groups,'rest'])series.add(new Option(labels[key],key))
  const hasEstimates=!!get('world-rule').querySelector('[value="breit"]')
  if(hasEstimates)series.add(new Option('Ungeklärt · beide Regeln','pruefung'))
  const value=(k,y)=>absolute?rows[y][k]:base(y)?100*rows[y][k]/base(y):null
  function reveal(open){
    panel.hidden=!open
    toggle.setAttribute('aria-expanded',String(open))
    toggle.textContent=open?'Jahresverlauf ausblenden':'Jahresverlauf anzeigen'
  }
  function scale(useNumbers){
    absolute=useNumbers
    get('world-share').setAttribute('aria-pressed',String(!absolute))
    get('world-number').setAttribute('aria-pressed',String(absolute))
  }
  function remember(){
    if(panel.hidden){
      query.searchParams.delete('verlauf')
      if(location.hash==='#world-over-time')history.replaceState(null,'','#regionen')
    }else query.searchParams.set('verlauf',series.value==='compare'?'vergleich':series.value)
    if(!panel.hidden&&absolute)query.searchParams.set('mass','anzahl')
    else query.searchParams.delete('mass')
    onHistory()
    redraw()
  }
  const initial=query.searchParams.get('verlauf')
  if(groups.includes(initial)||initial==='rest'||(hasEstimates&&initial==='pruefung'))series.value=initial
  reveal(!!initial||location.hash==='#world-over-time')
  scale(query.searchParams.get('mass')==='anzahl')
  function redraw(){
    if(panel.hidden||!rows)return
    get('world-method').textContent=[datasets[stand],series.value==='pruefung'?'Erweiterte Belege und breite Schätzung':get('world-rule').selectedOptions[0].textContent,get('limit').selectedOptions[0].textContent,absolute?'Nennungen*':allBase()?'Anteil an allen Nennungen':'Anteil an zugeordneten Nennungen*'].join(' · ')
    get('audit-graph-note').hidden=series.value!=='pruefung'
    const width=Math.max(216,plot.clientWidth),height=width<500?205:237
    const keys=tracks(),peak=Math.max(...keys.flatMap(k=>years.map(y=>value(k,y))))
    get('world-empty').hidden=!!peak
    const magnitude=10**Math.floor(Math.log10(peak||1))
    const step=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(f=>f*magnitude>=peak)||10
    const ceiling=step*magnitude
    // Keep tick labels exact even with just a handful of entries.
    let max=Math.min(100,ceiling)
    if(absolute)max=peak<4?peak:Math.ceil(ceiling/4)*4
    if(!peak)max=1
    const tick=n=>absolute?count(Math.round(n)):n.toLocaleString('de-DE',{maximumSignificantDigits:4})+' %'
    const left=Math.max(40,tick(max*.75).length*6.7+12),right=width-17
    const top=12,bottom=height-26
    const x=y=>left+(y-first)*(right-left)/(last-first)
    const py=n=>bottom-n/max*(bottom-top)
    const root=svg('svg',{width:'100%',height,viewBox:`0 0 ${width} ${height}`,role:'img','aria-label':(absolute?'Anzahl':allBase()?'Anteil an allen Nennungen':'Anteil an den zugeordneten Nennungen')+' von '+first+' bis '+last+' für '+keys.map(k=>labels[k]).join(', ')})
    root.append(svg('rect',{x:x(lastFull+.5),y:top,width:right-x(lastFull+.5),height:bottom-top,fill:'#dc9358',opacity:.22}))
    const ticks=absolute&&max<4?Array.from({length:Math.floor(max)+1},(_,i)=>i):[0,.25,.5,.75,1].map(f=>max*f)
    for(const n of ticks){
      const y=py(n)
      root.append(svg('line',{x1:left,x2:right,y1:y,y2:y,stroke:'#51493d'}),svg('text',{x:left-8,y:y+4,'text-anchor':'end'},tick(n)))
    }
    const dates=width<350?[first,1900,1960,last]:width<600?[first,1880,1930,1980,last]:[first,1870,1900,1930,1960,1990,last]
    for(const y of dates)root.append(svg('text',{x:x(y),y:height-4,'text-anchor':'middle'},y))
    for(const k of keys)for(const after of [false,true]){
      // Break the curve where no valid percentage exists.
      let points=[]
      const flush=()=>{
        if(points.length)root.append(svg('polyline',{points:points.join(' '),stroke:clr(k),fill:'none','stroke-width':k==='missing'?1.7:2,'stroke-linejoin':'round','stroke-dasharray':after?'3 3':k==='missing'?'6 3':'none'}))
        points=[]
      }
      for(const y of years.filter(y=>after?y>=lastFull:y<=lastFull)){
        const n=value(k,y)
        if(n===null)flush()
        else points.push(x(y)+','+py(n))
      }
      flush()
    }
    const cursor=svg('line',{y1:top,y2:bottom,stroke:'#fbefda','stroke-width':1,opacity:.8})
    root.append(cursor)
    const marks=keys.map(k=>svg('circle',{r:4,stroke:'#251f1a','stroke-width':1.5,fill:clr(k)}))
    root.append(...marks)
    plot.replaceChildren(root)
    chart={keys,cursor,marks,x,py,left,right,width}
    slider.parentElement.style.paddingInline=`${left-8}px ${width-right-8}px`
    priorRows=rows
    preview(whole?lastFull:year)
  }
  function preview(y){
    if(!chart)return
    const {cursor,keys,x,py,marks}=chart
    cursor.setAttribute('x1',x(y))
    cursor.setAttribute('x2',x(y))
    const info=keys.map((k,i)=>{
      marks[i].setAttribute('cx',x(y))
      marks[i].setAttribute('visibility',value(k,y)===null?'hidden':'visible')
      marks[i].setAttribute('cy',py(value(k,y)??0))
      const tag=node('span',labels[k]+' ')
      tag.style.setProperty('--swatch',clr(k))
      const n=rows[y][k]
      const pct=share(n,base(y))
      tag.append(node('b',absolute?count(n):pct),node('small',' · '+(absolute?pct:count(n))))
      return tag
    })
    const hint=(whole||year!==y?'Vorschau ':'')+y
    const stamp=node('b',hint+(y>lastFull?' · lückenhaft':''))
    get('world-legend').replaceChildren(stamp,...info)
    get('world-year-base').textContent=allBase()?'Für '+y+' beziehen sich die Anteile auf alle '+count(rows[y].all)+' Nennungen.':basisNote(rows[y],false).replace('* ','* '+y+' · ')
    if(whole||year===y){
      slider.value=y
      get('world-date').textContent=String(y)
      get('world-prev').disabled=y===first
      get('world-next').disabled=y===last
    }
    get('world-all').hidden=whole
  }
  function at(e){
    const rect=plot.getBoundingClientRect()
    const rel=((e.clientX-rect.left)*chart.width/rect.width-chart.left)/(chart.right-chart.left)
    return Math.max(first,Math.min(last,Math.round(first+(last-first)*rel)))
  }
  function update(data,isWhole,currentYear,showAll){
    if(full!==showAll)priorRows=undefined
    full=showAll
    series.options[0].textContent=full?'Europa, Asien und offene Fälle':'Europa und Asien'
    rows=data;whole=isWhole;year=currentYear
    const hasFilter=!!rows[0].outside
    labels.rest=hasFilter?'Übrige Nennungen':'Ohne eindeutige Region'
    series.querySelector('[value="rest"]').textContent=labels.rest
    if(panel.hidden)return
    if(rows!==priorRows||!chart)redraw()
    else preview(whole?lastFull:year)
  }
  toggle.onclick=()=>{reveal(panel.hidden);remember()}
  plot.onpointermove=e=>{if(e.pointerType==='mouse'&&chart)preview(at(e))}
  plot.onpointerleave=()=>preview(whole?lastFull:year)
  plot.onclick=e=>{if(chart)onPeriod(false,at(e))}
  slider.oninput=()=>onPeriod(false,+slider.value)
  get('world-prev').onclick=()=>onPeriod(false,+slider.value-1)
  get('world-next').onclick=()=>onPeriod(false,+slider.value+1)
  get('world-all').onclick=()=>{
    onPeriod(true,year)
    get('total').focus({preventScroll:true})
    get('regionen').scrollIntoView({block:'start'})
  }
  series.onchange=remember
  if(hasEstimates)get('audit-trend').onclick=()=>{
    series.value='pruefung'
    scale(false)
    reveal(true)
    history.replaceState(null,'','#world-over-time')
    remember()
    panel.scrollIntoView({block:'start',behavior:'instant'})
    series.focus({preventScroll:true})
  }
  for(const [id,n] of [['world-share',false],['world-number',true]]){
    get(id).onclick=()=>{scale(n);remember()}
  }
  new ResizeObserver(redraw).observe(plot)
  return {update}
}
