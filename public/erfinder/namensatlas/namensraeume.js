import {element as el,vector,motion} from './kurve.js?v=1'
import {basisNote} from './weltregionen.js?v=6'
const get=id=>document.getElementById(id)
const num=v=>v.toLocaleString('de-DE')
const percent=(n,d)=>!d?'–':n>0&&n/d<.00005?'< 0,01 %':(100*n/d).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' %'
const fold=s=>s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/[\W_]+/g,' ').trim()
const short={british:'Englischer Sprachraum',german:'Deutscher Sprachraum',dutch:'Niederländisch und Flämisch',nordic:'Nordeuropa','east-europe':'Osteuropa','south-europe':'Südosteuropa','south-asia':'Südasien','southeast-asia':'Südostasien','west-asia':'Westasien','east-asia':'Weitere ostasiatische Formen',multi:'Mehrere Namensräume',eu:'Europa',asia:'Asien',africa:'Afrika',americas:'Indigene Namen Amerikas',oceania:'Ozeanien',transregional:'Gebietsübergreifend',open:'Ohne regionalen Hinweis'}
const ambiguous=k=>['multi','open','transregional'].includes(k)
const tones={eu:'#ffc371',asia:'#58decf',other:'#b7abfb',open:'#afa69e'}
function linePath(path,values){
  const max=Math.max(1,...values)
  const coordinates=values.map((n,i)=>[i*110/(values.length-1),26-23*n/max].map(v=>v.toFixed(1)))
  const d='M'+coordinates.map(c=>c.join(',')).join('L')
  path.append(vector('path',{d:d+'V27H0Z',fill:'currentColor',opacity:.1}),vector('path',{d,stroke:'currentColor','stroke-width':1.35,fill:'none','stroke-linejoin':'round'}))
  return coordinates
}
export function installCatalog({data,review,regional,omitted,years,stand,details,file,query,onGroup,onName,onSeries,onLeaders,onHistory}){
  const search=get('area-search'),box=get('groupbars'),params=query.searchParams
  const meta=details?.meta||{},subs=details?.groups||{}
  const children=Object.keys(meta).filter(k=>meta[k].parent)
  const topics=Object.keys(data.years[0].spaces.alle).filter(k=>!ambiguous(k))
  const candidates=[...topics,...children]
  const order=new Intl.Collator('de')
  const label=k=>k==='british'&&get('eng').value==='eng'?'Englisch (eng)':short[k]||meta[k]?.label||data.labels.spaces[k]||k
  const area=k=>{
    if(ambiguous(k))return 'open'
    const a=meta[k]?.area||k
    return ['eu','asia'].includes(a)?a:'other'
  }
  const shade=k=>tones[area(k)]
  const keywords=Object.fromEntries(candidates.map(k=>[k,fold([label(k),k,meta[k]?.search||''].join(' '))]))
  let layer=['eu','asia','other'].includes(params.get('gebiet'))?params.get('gebiet'):'all'
  let childOf=children.some(k=>meta[k].parent===params.get('gruppe'))?params.get('gruppe'):''
  let current,activePage=0,cached,stamp='',extraNames,loaded=false
  const historyCache=new Map(),rowNodes=new Map()
  search.value=(params.get('suche')||'').slice(0,82)
  const source=(y,limit,rule)=>{
    const groups=data.years[y].spaces[limit],values={...groups}
    const [more,thomas]=review.years[y][limit]
    const move=rule==='eng'?0:more+(rule==='test'?thomas:0)
    if(move){
      values.british=(groups.british||0)+move
      values.multi=(groups.multi||0)-move
    }
    const assigned=Object.entries(values).reduce((s,[k,n])=>s+(ambiguous(k)?0:n),0)
    return {values,assigned,all:data.years[y].n}
  }
  function prepare(state){
    current=state
    const code=[state.limit,state.stage,state.full,get('eng').value].join('/')
    if(code===stamp)return
    stamp=code
    historyCache.clear();rowNodes.clear()
    cached=Object.fromEntries([0,...years].map(y=>[y,source(y,state.limit,get('eng').value)]))
  }
  const getValue=(k,y,world=false)=>{
    if(world)return regional.years[y][current.limit][current.stage][k]||0
    if(meta[k]?.parent)return subs[current.limit][k]?.[y?y-1836:0]||0
    return cached[y].values[k]||0
  }
  const basis=y=>current.full?cached[y].all:cached[y].assigned
  function caption(y){
    const v=data.years[y]
    return basisNote({all:v.n,assigned:cached[y].assigned,missing:v.n-v.s,outside:v.s-v.sums[current.limit][1],forms:omitted?.[y]?.[current.limit]?.[get('eng').value]},current.full)
  }
  function rankData(k,world){
    const id=(world?'r:':'s:')+k
    if(!historyCache.has(id))historyCache.set(id,years.filter(y=>y<=2022).map(y=>getValue(k,y,world)))
    return historyCache.get(id)
  }
  const context=k=>meta[k]?.parent?label(meta[k].parent):''
  function entry(k,world){
    const id=(world?'r:':'s:')+k
    if(rowNodes.has(id))return rowNodes.get(id)
    const name=world?(k==='multi'?'Mehrere Regionen':short[k]||data.labels.worlds[k]):label(k)
    const row=el('div',null,'atlas-row')
    row.style.setProperty('--swatch',tones[area(k)])
    row.dataset.group=k
    const button=el('button',null,'rank-main')
    button.type='button'
    button.setAttribute('aria-haspopup','dialog')
    const rank=el('span',null,'place')
    const caption=el('span',null,'space-name')
    caption.append(el('span',name),el('i','↗'))
    if(!world&&context(k))caption.append(el('small',context(k)))
    const rail=el('span',null,'rail'),bar=el('i')
    rail.append(bar)
    const amount=el('span',null,'bar-amount'),ratio=el('strong',null,'bar-value')
    button.append(rank,caption,rail,amount,ratio)
    const trend=el('button',null,'spark')
    trend.type='button'
    trend.title=name+' · Nennungen bis 2022 · Vollständige Zeitreihe öffnen'
    trend.setAttribute('aria-label',trend.title)
    const graphic=vector('svg',{viewBox:'0 0 110 29','aria-hidden':'true',preserveAspectRatio:'none'})
    const coords=linePath(graphic,rankData(k,world))
    const marker=vector('circle',{r:3,fill:'currentColor',stroke:'#182023','stroke-width':1})
    graphic.append(marker);trend.append(graphic)
    trend.onclick=()=>onSeries(k,world)
    button.onclick=()=>{
      if(!world&&meta[k]?.parent)openSubgroup(k)
      else onGroup(world?'worlds':'spaces',k)
    }
    row.append(button,trend)
    const kids=children.filter(c=>meta[c].parent===k&&getValue(c,0))
    if(!world&&kids.length){
      const expand=el('button','+','show-parts')
      expand.type='button'
      expand.title='Untergruppen von '+name
      expand.setAttribute('aria-label',expand.title)
      expand.onclick=()=>{
        childOf=k;search.value='';layer='all';activePage=0
        render()
        get('area-list').querySelector('[data-space="up"]')?.focus({preventScroll:true})
      }
      row.append(expand)
    }
    const record={row,update(i,n,den,max,year){
      rank.textContent=String(i).padStart(2,'0')
      amount.textContent=num(n);ratio.textContent=percent(n,den)
      bar.style.transform='scaleX('+(n/max)+')'
      marker.setAttribute('visibility',year&&year<=2022?'visible':'hidden')
      if(year&&year<=2022){marker.setAttribute('cx',coords[year-1837][0]);marker.setAttribute('cy',coords[year-1837][1])}
      button.setAttribute('aria-label',name+', Rang '+i+' · '+num(n)+' Nennungen · '+percent(n,den)+'. Häufigste Nachnamen öffnen')
    }}
    rowNodes.set(id,record)
    return record
  }
  // Consecutive years have one stop only while the same name space leads.
  // Limit the comparison to years with at least 100 documents through 2022.
  let leadership,periods=[]
  const firstPlace=get('leaders'),eras=get('eras')
  const compact={british:'Englisch',german:'Deutsch',japanese:'Japanisch',chinese:'Chinesisch'}
  const stopColors={british:'#ffc371',german:'#f08d78',japanese:'#58decf',chinese:'#87bdf8'}
  get('leaders-chart').onclick=()=>onLeaders(current.year)
  function showLeaders(visible){
    firstPlace.hidden=!visible
    if(!visible)return
    const code=current.limit+'/'+get('eng').value
    if(code!==leadership){
      leadership=code
      periods=[]
      for(const y of years){
        if(y>2022)break
        const winners=topics.map(k=>[k,getValue(k,y)]).sort((a,b)=>b[1]-a[1])
        const k=winners[0]?.[1]?winners.filter(pair=>pair[1]===winners[0][1]).map(pair=>pair[0]).join('/'):null
        if(!k)continue
        const previous=periods.at(-1)
        if(previous?.key===k&&previous.end===y-1)previous.end=y
        else periods.push({key:k,start:y,end:y})
      }
      eras.replaceChildren(...periods.map(p=>{
        const text=p.key.split('/').map(k=>compact[k]||label(k)).join(' / ')
        const b=el('button',null,'era')
        b.type='button'
        b.dataset.start=p.start
        b.style.setProperty('--swatch',stopColors[p.key]||tones[area(p.key)])
        const span=String(p.start)+(p.start===p.end?'':'–'+p.end)
        b.append(el('span',span),el('strong',text))
        b.title='Rang 1 · '+span+' · '+text+' · Im Diagramm ansehen'
        b.setAttribute('aria-label',text+' auf Rang 1, '+span+' · '+p.start+' vergleichen')
        b.onclick=()=>onLeaders(p.start)
        p.node=b
        return b
      }))
    }
    for(const period of periods){
      const on=!current.whole&&current.year>=period.start&&current.year<=period.end
      if(on)period.node.setAttribute('aria-current','date')
      else period.node.removeAttribute('aria-current')
    }
  }
  function render(){
    if(!current)return
    const {whole,year,limit,stage,full}=current,y=whole?0:year
    const world=get('level').value==='worlds'
    const v=data.years[y]
    const all=world?regional.years[y][limit][stage]:cached[y].values
    const assigned=world?Object.entries(all).reduce((n,[k,m])=>n+(ambiguous(k)?0:m),0):cached[y].assigned
    const den=full?v.n:assigned
    const term=fold(search.value),region=get('area-list')
    const extras=children.filter(k=>meta[k].parent===childOf)
    const intra=!!childOf&&!world
    const select=Object.keys(all).filter(k=>full||!ambiguous(k))
    const available=intra?extras:term&&!world?[...select,...children]:select
    const match=k=>{
      if(!world&&layer!=='all'&&area(k)!==layer)return false
      if(!term)return true
      const text=world?fold(short[k]||k):keywords[k]||fold(label(k))
      return term.split(' ').every(w=>text.split(' ').some(piece=>piece.startsWith(w)))
    }
    const ordered=available.filter(match).map(k=>[k,getValue(k,y,world)]).filter(([,n])=>n>0)
      .sort(([a,n],[b,m])=>m-n||order.compare(label(a),label(b)))
    const max=ordered[0]?.[1]||1
    const end=activePage?ordered.length:10
    const visible=ordered.slice(0,end)
    showLeaders(!world&&!intra&&!term&&layer==='all')
    region.hidden=world
    get('country-title').textContent=world?'Weltregionen im Detail':intra?label(childOf):'Länder und Namensräume'
    search.placeholder=world?'Region suchen':'Deutschland, Japan, Polen …'
    search.setAttribute('maxlength','82')
    region.querySelector('[data-space="up"]')?.remove()
    if(intra){
      const back=el('button','← Alle Namensräume')
      back.type='button';back.dataset.space='up';region.prepend(back)
    }
    for(const btn of region.children){
      btn.hidden=intra&&btn.dataset.space!=='up'
      btn.setAttribute('aria-pressed',String(btn.dataset.space===layer))
    }
    get('group-period').textContent=whole?'1617–2025':String(year)+(year>2022?' · lückenhaft':'')
    get('group-clock').hidden=whole
    get('group-year').textContent=year
    const hint=world?'Anteile der Weltregionen':intra?'Teilgruppen von '+label(childOf):'Sprachliche Zuordnung'
    const note=world?'':intra||term?' Untergruppen sind in ihrer Hauptgruppe enthalten.':
      layer==='other'?' Hier stehen auch Sprachen, die in mehreren Weltregionen verbreitet sind.':
      ' Ein Klick auf einen Balken zeigt die Nachnamen. Mit + öffnest du die Untergruppen.'
    get('scope').textContent=hint+' · '+num(den)+(full?' Nennungen insgesamt.':' zugeordnete Nennungen*.')+note
    const base=world?basisNote({all:v.n,assigned,missing:v.n-v.s,outside:v.s-v.sums[limit][1],forms:omitted?.[y]?.[limit]?.[stage]},full):caption(y)
    get('group-base').textContent=base
    get('ranking-head').children[1].textContent=world?'Region':'Namensraum'
    const top=motion()&&loaded&&box.getBoundingClientRect().top<innerHeight
      ?new Map([...box.children].map(c=>[c,c.offsetTop])):null
    const rows=visible.map(([k,n],index)=>{
      const item=entry(k,world)
      item.update(index+1,n,den,max,y)
      return item.row
    })
    box.replaceChildren(...rows)
    if(top){
      const offsets=rows.map(node=>top.has(node)?top.get(node)-node.offsetTop:0)
      rows.forEach((node,i)=>{
        if(offsets[i])node.animate([{transform:'translateY('+offsets[i]+'px)'},{transform:'translateY(0)'}],{duration:245,easing:'cubic-bezier(.15,.7,.25,1)'})
      })
    }
    if(!rows.length)box.append(el('p',term?'Keine Treffer in dieser Auswahl. Ändere das Suchwort oder den Zeitraum.':'Keine zugeordneten Namen in dieser Auswahl.','blank'))
    get('allgroups').hidden=ordered.length<=10
    get('allgroups').textContent=activePage?'Weniger anzeigen ↑':'Alle '+ordered.length+' Gruppen anzeigen ↓'
    loaded=true
    for(const [key,val]of Object.entries({gebiet:layer==='all'?'':layer,gruppe:childOf,suche:search.value.trim()})){
      if(val&&!world)params.set(key,val)
      else params.delete(key)
    }
    onHistory()
  }
  async function openSubgroup(k){
    const y=current.whole?0:current.year,limit=current.limit,amount=getValue(k,y)
    const dialog=get('detail'),body=get('body')
    get('name-title').textContent=label(k)
    const busy=el('p','Nachnamen werden geladen …')
    body.replaceChildren(busy);dialog.showModal();dialog.scrollTop=0
    try{
      extraNames??=file('blick/'+stand+'-namen.bin')
      const names=(await extraNames)[k]?.[limit]?.[y]||[]
      if(!busy.isConnected||!dialog.open)return
      const tag=context(k)+' · '+(y||'1617–2025')+' · '+num(amount)+' Nennungen'
      body.replaceChildren(el('p',tag,'eyebrow'),el('p','Häufigste Schreibweisen dieser Teilgruppe. Der Anteil bezieht sich auf die Teilgruppe.'))
      const list=el('div',null,'group-detail')
      for(const [i,[name,n,canOpen]] of names.entries()){
        const row=el(canOpen?'button':'div')
        if(canOpen)row.onclick=()=>onName(name)
        row.append(el('span',i+1),el('span',name.replace(/(^|[- ’'])\p{L}/gu,c=>c.toUpperCase())+(canOpen?' ↗':'')),el('span',num(n)),el('span',percent(n,amount)))
        list.append(row)
      }
      body.append(list)
      const jump=el('button','Zeitreihe dieser Gruppe →','text-btn')
      jump.onclick=()=>{dialog.close();onSeries(k,false)}
      body.append(jump)
    }catch{
      extraNames=null
      if(busy.isConnected)busy.textContent='Die Liste konnte nicht geladen werden. Öffne die Gruppe erneut.'
    }
  }
  function chooseRegion(k){
    childOf='';layer=k;activePage=0;search.value=''
    if(get('level').value!=='spaces'){get('level').value='spaces';get('level').dispatchEvent(new Event('change'))}
    else render()
  }
  get('area-list').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    chooseRegion(btn.dataset.space==='up'?'all':btn.dataset.space)
  }
  search.oninput=()=>{childOf='';activePage=0;render()}
  get('allgroups').onclick=()=>{activePage=activePage?0:1;render()}
  return {prepare,render,label,shade,candidates,basis,caption,getValue,
    reveal:k=>{
      chooseRegion(k)
      get('gruppen').scrollIntoView({block:'start'})
      get('area-list').querySelector('[data-space="'+k+'"]').focus({preventScroll:true})
    }}
}
