const $=id=>document.getElementById(id)
const num=n=>n.toLocaleString('de-DE',{maximumFractionDigits:5})
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const fold=s=>s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').replace(/ø/g,'o').replace(/ł/g,'l').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/[^\p{L}\d]+/gu,' ').trim()
const title=s=>s.replace(/(^|[- '’])\p{L}/gu,v=>v.toUpperCase())
const sum=arr=>arr.reduce((s,n)=>s+n,0)
const maxPicks=5
const presets=['german','british','chinese','korean']
const windows=(y,n,first)=>n===1||y===first?String(y):Math.max(first,y-n+1)+'–'+y
const collator=new Intl.Collator('de')
const tag=k=>k==='continent'?'Region':k==='union'?'Sammelgruppe':k==='other'?'Übergreifend':''
const root='/erfinder/zeitreise/suche/'
const pct=n=>n>0&&n<.00005?'<0,0001 %':n.toLocaleString('de-DE',{minimumFractionDigits:n>=1?1:2,maximumFractionDigits:n>=1?2:n>=.01?3:4})+' %'

export function readingContrast(primary,combined,isUS=false){
  if(primary===combined)return ''
  const additional=combined-primary,noun=(isUS?'Kennung':'Nennung')+(additional===1?'':'en')
  return `<div class="read-contrast">
    <div><span>Hauptzuordnung</span><b>${num(primary)}</b></div>
    <div><span>Mit weiteren Lesarten</span><b>${num(combined)}</b></div>
    <div aria-hidden="true" class="read-contrast-bar"><i style="width:${100*primary/combined}%"></i></div>
    <div class="read-contrast-note">${num(additional)} ${noun} zusätzlich · ${escape(pct(100*additional/combined))} der erweiterten Zählung. ${additional>primary?'Der größere Teil beruht auf alternativen Lesarten.':''}</div>
  </div>`
}

async function unpack(res){
  if(!res.ok)throw Error('Gruppendaten '+res.status)
  const blob=await res.blob(),header=new Uint8Array(await blob.slice(0,2).arrayBuffer())
  const body=header[0]===31&&header[1]===139?blob.stream().pipeThrough(new DecompressionStream('gzip')):blob
  return new Response(body).json()
}
export async function makeComparison({stand,params,change,stop}){
  const us=stand==='us'
  const res=await fetch(`${root}${stand}/index.${us?'bin':'json'}?v=1`)
  if(!res.ok)throw Error('Gruppenindex '+res.status)
  const {groups:g,first,last,totals,named,supported}=us?await unpack(res):await res.json()
  const options=Object.keys(g).filter(k=>g[k].size[1])
  const label=k=>g[k].name
  const trail=k=>tag(g[k].reg)||g[g[k].parent]?.name||g[g[k].reg]?.name||'Namensraum'
  const dropdown=$('group-menu'),input=$('group-term'),matches=$('group-matches')
  const msg=$('picker-msg'),control=$('alternative'),dialog=$('top-dialog')
  let chosen=[...new Set((params.get('gruppen')||'').split(',').filter(k=>Object.hasOwn(g,k)))].slice(0,maxPicks)
  let absolute=!us&&params.get('wert')==='anzahl',extra=params.get('lesarten')==='1'
  const backing=$('backed')
  let verified=!us&&params.get('gestuetzt')==='1'
  const dataset=k=>verified?g[k].checked:g[k]
  const countForms=k=>dataset(k).size[extra?1:0]
  const lengths=()=>extra?'Mit weiteren Lesarten':'Hauptzuordnung'
  let active=false,highlight=0,keys=[],current,request=0,area='all'
  if(params.get(us?'level':'blick')==='vergleich'&&!chosen.length)chosen=[...presets]
  const country=Object.create(null)
  for(const [k,list] of Object.entries({
    english:'England|Englisch|English',british:'Großbritannien|Britisch|UK|Vereinigtes Königreich|Angelsächsisch',
    german:'Deutschland|Deutsch|German|Deutschsprachig|Deutschland Österreich Schweiz|DACH',
    french:'Frankreich|Französisch',irish:'Irland|Iren',italian:'Italien|Italienisch',scottish:'Schottland|Schottisch',
    dutch:'Niederlande|Holland|Niederländisch',flemish:'Flandern|Flämisch',
    spanish:'Spanien|Spanisch|Castilian',portuguese:'Portugal|Portugiesisch',nordic:'Nordeuropa|Nordisch',
    scandinavia:'Skandinavien',danish:'Dänemark',swedish:'Schweden',norwegian:'Norwegen',finnish:'Finnland',
    polish:'Polen|Polnisch',greek:'Griechenland|Griechisch',russian:'Russland|Russisch',slavic:'Slawisch',
    ukrainian:'Ukraine|Ukrainisch',czech:'Tschechien|Tschechisch',hungarian:'Ungarn|Ungarisch',
    japanese:'Japan|Japanisch',chinese:'China|Chinesisch',korean:'Korea|Südkorea|Koreanisch|Süd Korea|South Korea',
    eastasian:'Ostasien|Ostasiatisch|Ost Asien',arabic:'Arabisch',southslav:'Südslawisch',
    'south-asia':'Indien|Südasien|Indisch|Indian', 'southeast-asia':'Südostasien|Südost Asien',
    'east-europe':'Osteuropa|Osteuropäisch','south-europe':'Südosteuropa|Balkan'
  }))for(const item of list.split('|'))country[fold(item)]=k
  const terms={}
  for(const k of options){
    const row=g[k],name=fold(label(k)),alias=fold(row.q+' '+k)
    const parents=[row.parent,row.reg].filter(p=>g[p]).flatMap(p=>[fold(label(p)),fold(p)])
    const ancestors=options.filter(p=>g[p].children?.includes(k)).flatMap(p=>[fold(label(p)),fold(p)])
    terms[k]={name,alias,words:[...name.split(' '),...alias.split(' ')],parents:[...parents,...ancestors]}
  }
  function regionOf(k,seen=new Set()){
    if(seen.has(k))return 'other'
    const row=g[k]
    if(row.reg==='continent')return k
    if(row.reg==='union'){
      const regions=new Set(row.children.map(child=>regionOf(child,new Set([...seen,k]))))
      return regions.size===1?[...regions][0]:'other'
    }
    return ['eu','asia','africa','americas','oceania'].includes(row.reg)?row.reg:'other'
  }
  const inArea=Object.fromEntries(options.map(k=>[k,regionOf(k)]))
  function score(k,query){
    const t=terms[k]
    if(!query)return 1
    if(['usa','us amerikanisch','united states','vereinigte staaten'].includes(query))return Infinity
    if(country[query]===k)return -1
    if(t.name===query||k===query)return 0
    if(t.name.startsWith(query))return 1
    if(t.words.includes(query))return g[k].parent?2:g[k].children?4:3
    if(t.words.some(w=>w.startsWith(query)))return 5
    if(t.alias.includes(query)||t.name.includes(query))return 6
    if(t.parents.some(p=>p.startsWith(query)))return 7
    const parent=country[query]
    if(parent&&(g[k].parent===parent||g[k].reg===parent||g[parent].children?.includes(k)))return 7
    if(!country[query]&&g[k].parent&&terms[g[k].parent]?.words.includes(query))return 8
    if(query.includes(' ')&&query.split(' ').every(w=>t.words.some(r=>r.startsWith(w))))return 8
    return Infinity
  }
  function mark(next,scroll=true){
    if(!keys.length){input.removeAttribute('aria-activedescendant');return}
    highlight=(next+keys.length)%keys.length
    const id='pick-'+keys[highlight]
    matches.querySelector('.hot')?.classList.remove('hot')
    const row=$(id)
    row.classList.add('hot')
    input.setAttribute('aria-activedescendant',id)
    if(scroll)row.scrollIntoView({block:'nearest'})
  }
  function setOpen(on){
    dropdown.hidden=!on
    for(const node of [input,$('browse-groups')])node.setAttribute('aria-expanded',String(on))
    if(!on)input.removeAttribute('aria-activedescendant')
  }
  function find(){
    stop()
    const term=fold(input.value)
    const scores=Object.fromEntries(options.map(k=>[k,score(k,term)]))
    for(const button of document.querySelectorAll('#group-filters button'))button.setAttribute('aria-pressed',String(area===button.dataset.region))
    keys=options.filter(k=>(area==='all'||inArea[k]===area)&&isFinite(scores[k])).sort((a,b)=>scores[a]-scores[b]||collator.compare(label(a),label(b)))
    $('group-status').textContent=keys.length?`${keys.length} ${keys.length===1?'Treffer':term?'Treffer':'Gruppen und Regionen'} · ${active?chosen.length:0}/${maxPicks} gewählt`:(area!=='all'?'Keine Treffer in dieser Auswahl. Wähle „Alle“, um überall zu suchen.':(['usa','us amerikanisch','united states','vereinigte staaten'].includes(term)?'Für die USA gibt es viele Namensräume. Suche nach einer Sprache oder öffne die US-Auswertung.':'Keine Treffer. Suche nach Land oder Sprache, etwa „Polen“ oder „Irisch“.'))
    matches.innerHTML=keys.map(k=>{
      const selected=active&&chosen.includes(k),size=countForms(k)
      return `<div role="option" aria-selected="${selected}" id="pick-${k}" data-pick="${k}"><span>${label(k)}<small>${trail(k)}</small></span><small>${size?num(size)+(size===1?' Form':' Formen'):verified&&!dataset(k).size[1]?'Ohne gestützten Treffer':'Nur weitere Lesarten'}</small><b aria-hidden="true">${selected?'✓':'+'}</b></div>`
    }).join('')
    setOpen(true)
    matches.scrollTop=0
    mark(0,false)
  }
  function hide(){setOpen(false);input.value='';area='all'}
  function apply(next){
    hide()
    chosen=next
    change(next.length?'vergleich':'spaces')
  }
  function relates(k,ancestor,seen=new Set()){
    if(!k||seen.has(k)||!g[k])return false
    if(k===ancestor)return true
    seen.add(k)
    const row=g[k],links=[row.parent,row.reg]
    for(const [a,group] of Object.entries(g))if(group.children?.includes(k))links.push(a)
    return links.some(a=>relates(a,ancestor,seen))
  }
  function toggle(k){
    if(!options.includes(k))return
    const prev=active?chosen:[]
    if(prev.includes(k)){apply(prev.filter(t=>t!==k));return}
    if(prev.length>=maxPicks){
      hide();msg.textContent='Schon fünf Reihen ausgewählt. Entferne eine Gruppe über das × neben ihrem Namen.';return
    }
    if(!prev.length&&dataset(k).size[0]===0&&dataset(k).size[1])extra=true
    apply([...prev,k])
  }
  input.addEventListener('focus',find)
  input.addEventListener('input',find)
  input.addEventListener('click',()=>{if(dropdown.hidden)find()})
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!dropdown.hidden){e.preventDefault();e.stopPropagation();hide();return}
    if(e.key==='Tab')return
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      if(dropdown.hidden)find()
      else mark(highlight+(e.key==='ArrowDown'?1:-1))
    }
    if(e.key==='Enter'&&!e.isComposing){
      e.preventDefault()
      if(dropdown.hidden)find()
      else if(keys.length)toggle(keys[highlight])
    }
  })
  $('browse-groups').onmousedown=e=>e.preventDefault()
  $('browse-groups').onclick=()=>{
    if(!dropdown.hidden){hide();return}
    input.value='';input.focus();find()
  }
  $('group-filters').onmousedown=e=>e.preventDefault()
  $('group-filters').onclick=e=>{
    const button=e.target.closest('[data-region]')
    if(button){area=button.dataset.region;input.focus({preventScroll:true});find()}
  }
  matches.onmousedown=e=>e.preventDefault()
  matches.onclick=e=>{const el=e.target.closest('[data-pick]');if(el)toggle(el.dataset.pick)}
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.typeahead'))hide()})
  document.addEventListener('focusin',e=>{if(!e.target.closest('.typeahead'))hide()})
  $('picked').onclick=e=>{
    const button=e.target.closest('[data-remove]')
    if(button)apply(chosen.filter(k=>button.dataset.remove!=='all'&&button.dataset.remove!==k))
  }
  $('presets').onclick=e=>{
    const button=e.target.closest('[data-set]')
    if(button)apply(button.dataset.set.split(',').filter(k=>options.includes(k)))
  }
  for(const button of document.querySelectorAll('[data-unit]'))button.onclick=()=>{
    absolute=button.dataset.unit==='anzahl';change('vergleich')
  }
  if(backing)backing.onchange=()=>{verified=backing.checked;change('vergleich')}
  control.onchange=()=>{extra=control.checked;change('vergleich')}
  $('browse-groups').textContent=options.length+' ▾'
  $('browse-groups').ariaLabel='Alle '+options.length+' Gruppen und Regionen anzeigen'
  input.placeholder='Gruppe oder Region suchen'
  function raw(){
    if(!chosen.length)chosen=[...presets]
    return Object.fromEntries(chosen.map(k=>[k,us?(extra&&g[k].values[1]||g[k].values[0]):(extra&&dataset(k).more||dataset(k).n)]))
  }
  function draw(view,on){
    current=view;active=on
    $(us?'regionen':'zeit').classList.toggle('has-compare',on)
    $('presets').hidden=on
    $('picker-options').hidden=$('picked').hidden=!on
    if(!us)$('focus-key').hidden=on
    if(!us)$('ranking').classList.toggle('compare-list',on)
    msg.textContent=''
    if(!on)return
    control.checked=extra
    if(backing)backing.checked=verified
    for(const button of document.querySelectorAll('[data-unit]'))button.setAttribute('aria-pressed',String((button.dataset.unit==='anzahl')===absolute))
    $('picked').innerHTML=chosen.map(k=>`<button data-remove="${k}" style="--c:${view.color(k)}" aria-label="${label(k)} entfernen"><i></i>${label(k)} <span aria-hidden="true">×</span></button>`).join('')+`<button data-remove="all" id="clear-picked">Auswahl löschen</button>`
    const small=chosen.filter(k=>countForms(k)>0&&countForms(k)<20)
    const unavailable=chosen.filter(k=>!countForms(k))
    if(unavailable.length)msg.textContent=unavailable.map(label).join(', ')+(verified&&unavailable.some(k=>!dataset(k).size[1])?' · Keine gestützten Treffer in dieser Auswahl.':unavailable.some(k=>g[k].size[1])?' · Nur über „Weitere Lesarten“ sichtbar.':' · Für diesen Datenstand liegen keine Treffer vor.')
    else if(extra)msg.textContent=us?'Eine Kennung zählt pro passender Gruppe einmal. Die Gruppen können sich überschneiden.':'Mehrdeutige Schreibweisen zählen in jeder passenden Reihe einmal. Die Reihen können sich überschneiden.'
    else if(chosen.some(k=>chosen.some(a=>a!==k&&relates(k,a))))msg.textContent='Einige Gruppen überschneiden sich. Die Reihen lassen sich deshalb nicht addieren.'
    if(verified)msg.textContent+=(msg.textContent?' ':'')+'Gezählt werden nur gestützte Nachnamen. Der Nenner umfasst weiterhin alle Nennungen.'
    if(small.length){
      const basis=small.map(k=>label(k)+' ('+num(countForms(k))+')').join(', ')
      msg.textContent+=(msg.textContent?' ':'')+'Wenige Schreibweisen im gesamten Zeitraum bei '+basis+'. Einzelne Namen können die Kurve bestimmen.'
    }
  }

  function switchChart(y,length,amount){
    const link=$('cross-sample'),end=us?Math.min(2022,y):y>=1976?y:2024
    const params=new URLSearchParams({gruppen:chosen.join(',')})
    if(extra)params.set('lesarten','1')
    if(us){
      params.set('jahr',end);params.set('blick','vergleich');params.set('fenster',length===10?10:1)
      if(amount)params.set('wert','anzahl')
      link.href='/erfinder/zeitreise?'+params+'#zeit'
      link.textContent='Historisch · '+end+' ↗'
    }else{
      params.set('level','vergleich');params.set('variable',amount?-1:0)
      params.set('resolution',length===10&&end>=1985?'t':'y');params.set('geoslider',end)
      link.href='/erfinder/konzentration?'+params+'#regionen'
      link.textContent='US-Kennungen · '+end+' ↗'
    }
  }
  function bounds(k,j,length){
    const from=Math.max(0,j-length+1)
    const {n,more}=dataset(k)
    const counted=sum(n.slice(from,j+1))
    return [counted,more?sum(more.slice(from,j+1)):counted]
  }
  function quality(j,length){
    const from=Math.max(0,j-length+1)
    const n=sum(named.slice(from,j+1)),s=sum(supported.slice(from,j+1))
    return {n,s,rate:n?pct(100*s/n):'–',low:s*2<n}
  }
  function rank(view,at){
    headline(view,at,true)
    const {dates,length,all,rank,series,counts,share,color}=view
    const year=dates[at],j=year-first
    switchChart(year,length,absolute)
    const rows=rank[at],max=series[rows[0]][at]
    const period=windows(year,length,first)
    const buttons=rows.map(k=>{
      const c=counts[k][j],p=escape(pct(share[k][j]))
      const bar=max>0?100*series[k][at]/max:0
      return `<button class="r-row" data-top="${k}" style="--c:${color(k)};--pct:${bar}%" title="Die häufigsten Namen · ${label(k)}" aria-haspopup="dialog"><span><i></i>${label(k)}</span><b>${absolute?num(c):p}</b><em>${absolute?p:num(c)}</em><small></small></button>`
    }).join('')
    const tip=max?'Wähle eine Zeile für die häufigsten Nachnamen.':'Keine Nennungen im Zeitfenster. Wähle ein anderes Jahr oder weitere Lesarten.'
    const focused=$('ranking').contains(document.activeElement)?document.activeElement?.dataset.top:null
    const q=quality(j,length)
    const guard=verified&&q.low?'Wenige gestützte Namen. Die Kurve hängt hier besonders stark von der Quellenlage ab. ':''
    const sample=verified?`<span class="sample-quality${q.low?' low':''}">${num(q.s)} von ${num(q.n)} lesbaren Namen gestützt · ${escape(q.rate)}</span>`:''
    $('ranking').innerHTML=`<h3>${period}</h3><p>${num(all[j])} Nennungen insgesamt<br>${lengths()}${sample}</p><div class="r-row r-head"><span>Gruppe</span><span>${absolute?'Anzahl':'Anteil'}</span><span>${absolute?'Anteil':'Anzahl'}</span></div>${buttons}<p>${tip}</p>`
    if(focused)document.querySelector('[data-top="'+focused+'"]')?.focus({preventScroll:true})
    $('coverage').textContent=`${period} · Bei ${num(q.n)} von ${num(all[j])} Nennungen ist ein Nachname lesbar. Davon sind ${num(q.s)} gestützt (${q.rate}). ${guard}Die Anteile beziehen sich auf alle Nennungen. Sprachliche Hinweise zu Nachnamen belegen keine persönliche Herkunft oder Verwandtschaft. Teilgruppen und zusätzliche Lesarten können sich überschneiden. Der Quellenumfang variiert nach Sprache und Jahr.`
  }
  function headline(v,at,summaryOnly=false){
    const {dates,series,lanes,length,rank,limit,start,end}=v
    const recent=rank[at],k=recent[0],value=series[k][at]
    const period=windows(dates[at],length,first)
    const unit=n=>absolute?num(n)+(n===1?' Nennung':' Nennungen'):pct(n)
    const highest=key=>Math.max(...series[key])
    const noResults=!lanes.some(highest)
    const peak=highest(k),when=dates[series[k].indexOf(peak)]
    const lastLeaders=v.leaders[at]
    const q=verified?quality(dates[at]-first,length):null
    if(q?.low)$('lead').textContent=q.s?`${period} sind nur ${q.rate} der lesbaren Nachnamen gestützt. Ein Rückgang der Kurven kann an der geringeren Abdeckung liegen.`:`Für ${period} fehlen gestützte Nachnamen. Öffne den Vergleich ohne diesen Filter, um die übrigen Nennungen zu sehen.`
    else if(noResults)$('lead').textContent='Für diese Auswahl gibt es im sichtbaren Zeitraum keine Nennungen. Prüfe den Zeitraum und die weiteren Lesarten.'
    else if(lanes.length===1)$('lead').textContent=`${label(k)} erreicht ${windows(when,length,first)} den höchsten Wert im Ausschnitt mit ${unit(peak)}. Im Zeitraum ${period} sind es ${unit(value)}.`
    else if(!value)$('lead').textContent='Im ausgewählten Zeitfenster ist für diese Gruppen keine Nennung verzeichnet.'
    else if(lastLeaders.length===1)$('lead').textContent=`${label(k)} liegt ${period} mit ${unit(value)} vorn. Den höchsten Wert dieser Reihe sehen wir ${windows(when,length,first)} mit ${unit(peak)}.`
    else $('lead').textContent=`${lastLeaders.map(label).join(' und ')} liegen ${period} mit je ${unit(value)} gleichauf.`
    if(summaryOnly)return
    $('leaders-title').textContent='Höchstwerte im Ausschnitt'
    $('eras').innerHTML=lanes.map(k=>{
      const high=highest(k),y=dates[series[k].indexOf(high)]
      return `<button class="era" data-at="${y}" data-from="${y}" style="--c:${v.color(k)}" ${high?'':'disabled'}><b>${label(k)}</b><span>${high?windows(y,length,first)+' · '+unit(high):'Keine Nennungen'}</span></button>`
    }).join('')
    $('runs').hidden=lanes.length===1||noResults
    document.querySelector('.under span').textContent=(lanes.length===1?'Die Farbe markiert Jahre mit Nennungen. ':'Die Farbe markiert Platz 1, Grau Zeiten ohne Treffer. ')+'Ein Klick führt zum ersten Höchstwert.'
    $('axis').textContent='Höhe · 0–'+num(limit)+(absolute?' Nennungen':' % aller Nennungen')
  }
  const cache=new Map()
  async function getTops(chip){
    const key=(verified?'u':'t')+chip
    if(cache.has(key))return cache.get(key)
    const res=await fetch(`${root}${stand}/${key}.bin?v=1`)
    if(!res.ok)throw Error('Namensliste '+res.status)
    const data=await unpack(res)


    cache.set(key,data)
    return data
  }
  async function showTop(k,v,at){
    stop()
    const token=++request
    const {dates,length,counts,all,share}=v
    const year=dates[at],j=year-first
    const period=windows(year,length,first),amount=counts[k][j],item=g[k]
    const periodSum=xs=>sum(xs.slice(Math.max(0,j-length+1),j+1))
    const [primary,combined]=bounds(k,j,length)
    const full=periodSum(extra&&g[k].more||g[k].n)
    const backed=periodSum(extra&&g[k].checked.more||g[k].checked.n)
    const sources=item.children?'Enthalten sind '+item.children.map(label).join(', ')+'.':item.parent?'Teilgruppe von „'+label(item.parent)+'“. Nur Schreibweisen mit einem eigenen Sprachhinweis zählen mit.':k==='british'?'Englische, schottische und walisische Schreibweisen einschließlich der einzeln geprüften Erweiterung.':item.reg==='continent'?'Erweiterte Regionalbelege ohne Schreibmuster.':'Sprachliche Hinweise aus der Namensprüfung.'
    $('tops-period').textContent=period+' · '+lengths()+(verified?' · gestützt':'')
    $('tops-label').textContent=label(k)
    const body=$('tops-body')
    body.textContent='Namen werden geladen …'
    dialog.showModal();dialog.scrollTop=0
    try{
      const data=(await getTops(item.chip))[k]
      if(token!==request||!dialog.open)return
      const selected=extra&&data[1]||data[0]
      const rows=(selected[length]||[])[j]||[]
      const distinct=selected['f'+length]?.[j]
      const distinctInfo=distinct==null?'':'<div class="top-sub">'+num(distinct)+(distinct===1?' Schreibweise im Zeitfenster':' verschiedene Schreibweisen im Zeitfenster')+' · '+num(countForms(k))+' im gesamten Bestand von '+first+' bis '+last+'</div>'
      const list=rows.map(([name,n,f],i)=>{
        const href='/erfinder/namensatlas?stand='+stand+'&jahr='+year+'&name='+encodeURIComponent(name)
        const display=escape(title(name))
        const term=f&2?display:`<a href="${href}" target="_blank" rel="noopener">${display} ↗</a>`
        return `<tr><td>${i+1}</td><th scope="row">${term}${f&1?' <small>weitere Lesart</small>':''}</th><td>${num(n)}</td><td>${escape(pct(n*100/amount))}</td></tr>`
      }).join('')
      const concentration=rows.length&&rows[0][1]*2>=amount?` Auf ${escape(title(rows[0][0]))} entfallen ${escape(pct(rows[0][1]*100/amount))} dieser Nennungen.`:''
      const compare=readingContrast(primary,combined)
      const support=full?`<p>Bei ${num(backed)} von ${num(full)} Nennungen dieser Gruppe ist der Nachname in der Quelle gestützt (${escape(pct(100*backed/full))}).${verified?' Du siehst nur diese Treffer.':''}</p>`:''
      body.innerHTML=`<p>${sources}${concentration}</p>${compare}${support}<div class="top-sum"><strong>${num(amount)}</strong> von ${num(all[j])} Nennungen · ${escape(pct(share[k][j]))}${distinctInfo}</div>`+(rows.length?`<table><caption>Häufigste Schreibweisen · ${period}</caption><thead><tr><th>Nr.</th><th>Nachname</th><th>Anzahl</th><th>Gruppe</th></tr></thead><tbody>${list}</tbody></table><p>Die letzte Spalte zeigt den Anteil innerhalb von „${label(k)}“. Verlinkte Namen öffnen das Einzelprofil im Atlas für ${year}. Die Gruppen beschreiben die Schreibweisen.</p>`:'<p>Keine Nennungen in diesem Zeitfenster.</p>')
    }catch(error){if(token===request)body.textContent='Die Namensliste konnte nicht geladen werden. Öffne die Zeile erneut.';console.error(error)}
  }
  dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}})
  if(!us)$('pick-export').onclick=()=>{
    stop()
    const v=current
    const lines=['Fenster ab;Fenster bis;Datenstand;Lesarten;Erfassung;Gruppe;Nennungen;Alle Nennungen;Anteil in Prozent;Nachname lesbar im Bestand;Davon gestützt im Bestand;Nennungen Hauptzuordnung;Nennungen mit weiteren Lesarten']
    if(document.documentElement.lang==="en")lines[0]='Window start;Window end;Data version;Interpretations;Coverage;Group;Mentions;All mentions;Share (%);Readable surname;Of these with evidence;Primary classification;Additional interpretations'
    for(const y of v.dates)for(const k of chosen){
      const j=y-first
      lines.push([Math.max(first,y-v.length+1),y,$('stand').selectedOptions[0].textContent,extra?'Weitere':'Hauptzuordnung',verified?'Nur gestützt':'Alle',label(k),v.counts[k][j],v.all[j],v.share[k][j].toFixed(7).replace('.',','),quality(j,v.length).n,quality(j,v.length).s,...bounds(k,j,v.length)].join(';'))
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
    a.download=`BIEST-Namensgruppen-${stand}${verified?'-gestuetzt':''}-${v.start}-${v.end}.csv`
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return {raw,label,draw,rank,headline,showTop,totals,switchChart,
    get extra(){return extra},
    info:k=>g[k],
    getNames:async (k,key)=>{
      const set=(await getTops(g[k].chip))[k]
      return (extra&&set[1]||set[0])[key]
    },
    get absolute(){return absolute},
    state:on=>({gruppen:on?chosen.join(','):null,wert:on&&absolute?'anzahl':null,lesarten:on&&extra?'1':null,gestuetzt:on&&verified?'1':null})
  }
}
