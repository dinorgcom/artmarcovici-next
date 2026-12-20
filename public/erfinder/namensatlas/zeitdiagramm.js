import {timePlot,element,setRange} from './kurve.js?v=1'
const get=id=>document.getElementById(id)
const num=v=>v.toLocaleString('de-DE')
const accents=['#ffc371','#f08d78','#58decf','#87bdf8']
export function installTimeline({years,groups,onPeriod,query,onHistory,onTab,labels,colors,share,catalog}){
  const params=query.searchParams
  const picker=get('world-series'),range=get('time-range'),input=get('world-date')
  const sliders=[get('world-slider'),get('group-slider')]
  const play=get('playback'),mini=get('group-play')
  const spaceRule=get('space-rule'),worldRule=get('world-rule'),eng=get('eng')
  spaceRule.replaceChildren(...Array.from(eng.options,o=>o.cloneNode(true)))
  spaceRule.onchange=()=>{eng.value=spaceRule.value;eng.dispatchEvent(new Event('change'))}
  const line=timePlot(get('world-plot'),y=>seek(y))
  const last=years.at(-1),first=years[0],lastFull=Math.min(last,2022)
  const controls=[['compare','Weltregionen'],['sprachen','Vier Namensräume'],...groups.map(k=>[k,labels[k]]),['other','Übrige Regionen'],['rest','Offene Fälle']]
  if(get('rg').querySelector('[value="breit"]'))controls.push(['pruefung','Offene Fälle · Regelvergleich'])
  for(const [k,v]of controls)picker.add(new Option(v,k))
  const more=element('optgroup')
  more.label='Einzelne Namensräume'
  for(const k of catalog.candidates.slice().sort((a,b)=>catalog.label(a).localeCompare(catalog.label(b),'de'))){
    more.append(new Option(catalog.label(k),'s-'+k))
  }
  const extras=element('optgroup')
  extras.label='Offene Fälle im Detail'
  for(const k of ['multi','open','transregional'])extras.append(new Option(labels[k],k))
  extras.append(new Option('Mehrere Namensräume','s-multi'))
  picker.append(more,extras)
  const selected=params.get('verlauf')
  if([...picker.options].some(o=>o.value===selected))picker.value=selected
  if([...range.options].some(o=>o.value===params.get('ab')))range.value=params.get('ab')
  let absolute=params.get('mass')==='anzahl',state,rows,tracks,stamp,playing=null
  const isLang=()=>picker.value==='sprachen'||picker.value.startsWith('s-')
  const primary=()=>picker.value==='pruefung'||picker.value==='rest'
  const full=()=>state.full||primary()
  const base=y=>isLang()?catalog.basis(y):full()?rows[y].all:rows[y].assigned
  const count=(k,y)=>isLang()?catalog.getValue(k,y):rows[y][k]
  function keys(){
    switch(picker.value){
      case 'compare':return state.full?['eu','asia','other','rest']:['eu','asia','other']
      case 'pruefung':return ['proofRest','broadRest','missing']
      case 'sprachen':return ['british','german','japanese','chinese'].filter(k=>catalog.candidates.includes(k))
      default:return [picker.value.replace(/^s-/,'')]
    }
  }
  const label=k=>isLang()?catalog.label(k):k==='rest'&&state.limit!=='alle'?'Übrige Nennungen':labels[k]
  function writeURL(){
    if(state?.tab==='zeitreihe'){
      params.set('verlauf',picker.value==='compare'?'vergleich':picker.value)
      if(absolute)params.set('mass','anzahl')
      else params.delete('mass')
      if(+range.value!==first)params.set('ab',range.value)
      else params.delete('ab')
    }else{
      for(const q of ['verlauf','mass','ab'])params.delete(q)
    }
  }
  function stop(){
    const wasPlaying=playing!==null
    if(wasPlaying)clearInterval(playing)
    playing=null
    play.setAttribute('aria-pressed','false')
    play.querySelector('path').setAttribute('d','M7 4L20 12 7 20Z')
    mini.textContent='▶'
    if(wasPlaying)onHistory()
    for(const control of [play,mini]){
      control.setAttribute('aria-label','Zeitreihe abspielen')
      control.title='Zeitreihe abspielen'
    }
  }
  function seek(y){
    stop()
    if(!Number.isFinite(y))y=state.year
    onPeriod(false,Math.min(last,Math.max(first,Math.round(y))))
  }
  function togglePlay(){
    if(playing!==null){stop();return}
    const from=Number(range.value)
    if(state.year>=lastFull)onPeriod(false,from)
    play.setAttribute('aria-pressed','true')
    play.querySelector('path').setAttribute('d','M6 4h4v16H6zM14 4h4v16h-4z')
    mini.textContent='Ⅱ'
    for(const control of [play,mini]){
      control.setAttribute('aria-label','Zeitreihe anhalten')
      control.title='Zeitreihe anhalten'
    }
    const delay=from>=1990?535:from>=1950?380:265
    playing=setInterval(()=>{
      if(state.tab!=='zeitreihe'||state.year>=lastFull){stop();return}
      onPeriod(false,state.year+1)
      if(state.year>=lastFull)stop()
    },delay)
  }
  function rebuild(){
    more.querySelector('[value="s-british"]').textContent=catalog.label('british')
    const dates=years.filter(y=>y>=Number(range.value))
    const series=keys().map((key,i)=>{
      const values=dates.map(y=>absolute?count(key,y):base(y)?100*count(key,y)/base(y):null)
      const color=picker.value==='sprachen'?accents[i]:isLang()?catalog.shade(key):colors[key]||accents[i]
      return {key,values,color}
    })
    const basis=absolute?'Nennungen':full()?'Anteil an allen Nennungen':'Anteil an zugeordneten Nennungen*'
    get('world-method').textContent=(isLang()?('Sprachhinweise · '+get('eng').selectedOptions[0].textContent):picker.value==='pruefung'?'Erweiterte Belege und breite Schätzung':get('world-rule').selectedOptions[0].textContent)+' · '+basis
    get('world-empty').hidden=series.some(line=>line.values.some(v=>v>0))
    get('world-share').setAttribute('aria-pressed',String(!absolute))
    get('world-number').setAttribute('aria-pressed',String(absolute))
    get('audit-graph-note').hidden=picker.value!=='pruefung'
    const legend=get('world-legend')
    tracks=series.map(({key,color})=>{
      const item=element('div',null,'readout')
      const name=element('span',label(key)),main=element('strong'),other=element('small')
      item.style.setProperty('--swatch',color)
      item.append(name,main,other)
      return {item,main,other,key}
    })
    legend.replaceChildren(...tracks.map(t=>t.item))
    legend.dataset.lines=tracks.length
    const description=series.map(v=>label(v.key)).join(', ')+' · '+dates[0]+' bis '+last+' · '+basis
    line.draw({years:dates,series,description,year:state.year,unit:absolute?'count':'percent'})
  }
  function update(data,next){
    rows=data;state=next
    extras.hidden=extras.disabled=!state.full
    if(!state.full&&extras.contains(picker.selectedOptions[0]))picker.value='compare'
    const language=state.tab==='zeitreihe'&&isLang()
    spaceRule.parentNode.hidden=!language
    worldRule.parentNode.hidden=language
    spaceRule.value=eng.value
    if(state.tab!=='zeitreihe'){stop();stamp=null;writeURL();get('world-show').hidden=false;return}
    const y=state.year
    if(y<+range.value)range.value=first
    const version=[picker.value,state.limit,state.stage,state.full,absolute,range.value,get('eng').value].join('/')
    if(stamp!==version){stamp=version;rebuild()}
    writeURL()
    input.value=y
    get('date-notice').hidden=y<2023
    for(const slider of sliders)setRange(slider,y,Number(range.value))
    get('world-prev').disabled=y===+range.value
    get('world-next').disabled=y===last
    for(const {key,main,other} of tracks){
      const n=count(key,y),ratio=share(n,base(y))
      main.textContent=absolute?num(n):ratio
      other.textContent=absolute?ratio:num(n)
    }
    if(isLang())get('world-base').textContent=catalog.caption(y)
    else if(primary())get('world-base').textContent='* Der Vergleich umfasst alle '+num(rows[y].all)+' Nennungen im Jahr '+y+'.'
    get('world-show').hidden=primary()
    line.point(y)
  }
  const refresh=()=>{
    stop()
    onPeriod(false,Math.max(state.year,+range.value))
  }
  for(const s of sliders)s.oninput=()=>seek(+s.value)
  input.onchange=()=>seek(input.valueAsNumber)
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}}
  play.onclick=mini.onclick=togglePlay
  // Keep the displayed year fixed while the reader inspects a name or edits a filter.
  document.addEventListener('pointerdown',e=>{
    if(playing!==null&&!e.target.closest('#playback,#group-play'))stop()
  },true)
  document.addEventListener('focusin',e=>{
    if(playing!==null&&!e.target.closest('#playback,#group-play'))stop()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
  get('world-prev').onclick=()=>seek(state.year-1)
  get('world-next').onclick=()=>seek(state.year+1)
  picker.onchange=range.onchange=refresh
  get('world-share').onclick=()=>{absolute=false;refresh()}
  get('world-number').onclick=()=>{absolute=true;refresh()}
  get('world-all').onclick=()=>onTab('uebersicht',true)
  get('group-top').onclick=()=>get('atlas-nav').scrollIntoView()
  function open(key,world=true,showAbsolute=false,year){
    stop()
    picker.value=world?key:'s-'+key
    if(!picker.value)picker.value='compare'
    absolute=showAbsolute
    range.value=first
    onTab('zeitreihe',true,false,year)
  }
  get('world-graph').onclick=()=>open('compare')
  get('audit-trend').onclick=()=>open('pruefung')
  return {update,stop,open}
}
