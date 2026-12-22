const root = '/erfinder/namensatlas/vornamen/'
const get = id => document.getElementById(id)
const count = n => new Intl.NumberFormat('de-DE').format(n)
const decimals = new Intl.NumberFormat('de-DE', {minimumFractionDigits:2, maximumFractionDigits:2})
const percent = (n,total) => !total ? '–' : (n && n / total < .00005 ? '< 0,01' : decimals.format(n * 100 / total)) + ' %'
const keyOf = s => s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').replace(/[\s'’.,-]+/g,'')
const pretty = s => s.replace(/(^|[- '’])(\p{L})/gu,(_,p,x)=>p+x.toUpperCase())
const elem = (tag,text,cls) => {
  const x = document.createElement(tag)
  if (text != null) x.textContent = text
  if (cls) x.className = cls
  return x
}
const txt = (id,val) => get(id).textContent = val
const button = (text,cls,act) => {
  const b = elem('button',text,cls)
  b.type = 'button'
  b.onclick = act
  return b
}
async function load(file) {
  const r = await fetch(root + file + '.bin?v=1')
  if (!r.ok) throw Error(file)
  const b = await r.blob()
  const magic = new Uint8Array(await b.slice(0,2).arrayBuffer())
  if (magic[0]===31 && magic[1]===139)
    return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).json()
  return JSON.parse(await b.text())
}
const alias = new Map([[-1,'mehrere'],[-2,'erweitert'],[-3,'tausend']])
const groups = new Map([[-1,'Mehrere Regionen'],[-2,'Mehrere Regionen'],[-3,'Einzelcheck']])
const groupTitle = new Map([[-1,'breit'],[-2,'erweitert'],[-3,'1.000 Namen']])
const style = ['','uk','ea','other','open','open','open']
const labels = ['Gesamt','Britisch-irisch','Ostasiatisch','Andere','Kein klarer Abstand','Zu selten','Nicht auswertbar']
const rules = {
  basis:'Standard', eng:'Vierfacher Abstand', breit:'Zwei Nachnamen',
  formen:'Jede Form einmal', patentsview:'Nur PatentsView', erst:'Erstes Wort',
  zeit:'Zeitgetrennt', belegt:'Gestützter Nachname', paare:'Referenzpaare einmal'
}
const url = new URL(location.href)
const query = url.searchParams
const state = {a:2,b:8,rule:'basis',point:0,year:1984,abs:false,full:query.get("offen")==="1"}
let index,series,tests,byId,byKey,items,supplement
const value = (z,u=state.point,rule=state.rule) =>
  (u===0 ? index.summary[z][rule] : series[z][rule][u]) ?? [0]
const enough = row => row?.length===7
const assigned = v => v[1]+v[2]+v[3]
const denominator = v => state.full ? v[0] : assigned(v)
const excluded = v => v[0]-assigned(v)
const openText = v => count(excluded(v))+' von '+count(v[0])+' ('+percent(excluded(v),v[0])+')'
const fullName = z => z<0 ? byId.get(z).key : pretty(byId.get(z).key)
const shortName = z => z<0 ? groups.get(z)+' · '+groupTitle.get(z) : fullName(z)
const unit = () => state.rule==='formen' ? 'Formen' : 'Nennungen'
const pair = () => [state.a,state.b]
const nameKey = z => alias.get(z) || byId.get(z).key
const pointText = u => u>=1837 ? String(u) : u===0 ? 'Alle Jahre' : u===1 ? 'Bis 1949' : index.times[u].join('–')
const detailText = u => u>=1837 ? String(u) : index.times[u].join('–')
const shown = u => pointText(u) + ((u>=2023 || u===8) ? ' †' : '')
const inRange = n => n>=1837 && n<=2025 && Number.isInteger(n)
function remember() {
  const args = {name:nameKey(state.a),vergleich:nameKey(state.b),regel:state.rule==='basis'?'':state.rule,
    jahr:state.point>=1837 ? state.point : '',zeit:state.point>0 && state.point<9 ? index.times[state.point][0] : '',
    werte:state.abs?'anzahl':'',offen:state.full?'1':''}
  for (const [k,v] of Object.entries(args)) if (v) query.set(k,v); else query.delete(k)
  url.hash = location.hash
  history.replaceState(null,'',url)
}
function restore() {
  const readId = (p,fallback) => {
    const input=(query.get(p)||'').trim().normalize('NFC').toLowerCase()
    const hit=byKey.get(input)
    if(input && !hit) {
      get('load-status').hidden=false
      txt('load-status','Diese Schreibweise gehört nicht zur Auswahl. Die Namenssuche zeigt alle verfügbaren Formen.')
    }
    return hit?.id ?? fallback
  }
  state.a=readId('name',2)
  state.b=readId('vergleich',state.a===8?2:8)
  if(state.a===state.b) state.b=state.a===8?2:8
  if(Object.hasOwn(index.summary[2],query.get('regel')))state.rule=query.get('regel')
  const yr=Number(query.get('jahr'))
  const from=Number(query.get('zeit'))
  if(inRange(yr)) state.year=state.point=yr
  else state.point=Math.max(0,index.times.findIndex(([y],i)=>i>0 && y===from))
  state.abs=query.get('werte')==='anzahl'
  get('rule').value=state.rule
}
function rail(v) {
  const row=elem('span',null,'rail')
  row.setAttribute('aria-hidden','true')
  const total=denominator(v)
  if(!total)return elem('span','Kein klares Muster','small-cell')
  const parts=[['uk',v[1]],['other',v[3]],['ea',v[2]]]
  if(state.full)parts.splice(2,0,['open',excluded(v)])
  for(const [color,n] of parts) {
    if(!n)continue
    const part=elem('i',null,color)
    part.style.width=n*100/total+'%'
    row.append(part)
  }
  return row
}
function measure(v) {
  if(!enough(v))return elem('span',v.length===0?'Kleine Basis':v[0]?count(v[0])+' · zu wenig':'Keine Daten','small-cell')
  if(!denominator(v))return elem('span','Kein klares Muster','small-cell')
  const fmt=i=>state.abs?count(v[i]):percent(v[i],denominator(v))
  const part=elem('span',null,'measure')
  part.append(elem('span',fmt(1),'txt-uk'),rail(v),elem('span',fmt(2),'txt-ea'))
  return part
}
function paintRow(u) {
  const row=button(null,'twin period',()=>{if(u!==state.point)chooseTime(u)})
  row.dataset.p=u
  row.setAttribute('aria-pressed',String(state.point===u))
  row.append(elem('span',shown(u),'time'))
  const context=[shown(u)]
  for(const z of pair()) {
    const v=value(z,u)
    const cell=measure(v)
    const line=enough(v)?[count(denominator(v))+' '+unit()+(state.full?' insgesamt':' mit klarem Muster'),
      ...labels.slice(1,state.full?7:4).map((text,j)=>text+' '+percent(v[j+1],denominator(v))+' ('+count(v[j+1])+')'),
      'Ohne klares Muster '+openText(v)].join(' · '):cell.textContent
    context.push(shortName(z)+' · '+line)
    cell.title=shortName(z)+' · '+line
    row.append(cell)
  }
  row.setAttribute('aria-label',context.join('. '))
  return row
}
function chart() {
  const {rule,full}=state
  get('open-key').hidden=!full
  get('show-open').setAttribute('aria-pressed',String(full))
  txt('show-open',full?'Nur zugeordnete anzeigen':'Offene Fälle einblenden')
  for(const a of document.querySelectorAll('.to-atlas'))a.href='/erfinder/namensatlas?jahr=alle&stufe=breit'+(full?'&offen=1':'')+'#regionen'
  const factor=rule==='eng'?'viermal':'doppelt'
  const min=rule==='breit'?'zwei':'drei'
  const extra=rule==='formen'?' Jede auswertbare Form zählt pro Zeitraum und Nachname einmal.':rule==='patentsview'?' Hier zählen nur Nennungen aus PatentsView.':''
  txt('criterion',(full?'Basis je Balken · alle '+unit()+'. ':'Basis je Balken · nur '+unit()+' mit klarem Muster*. ')+`Eine Vornamensform zählt für eine Liste, wenn sie dort anteilig mindestens ${factor} so häufig ist wie in jeder der beiden anderen und bei mindestens ${min} Nachnamensstämmen vorkommt.${extra}`)
  for(const side of ['a','b']) {
    const z=state[side], b=get('pick-'+side)
    b.replaceChildren(elem('span',groups.get(z)||fullName(z)),elem('i','⌄'))
    b.lastChild.setAttribute('aria-hidden','true')
    b.setAttribute('aria-label',shortName(z)+' ändern')
    const row=value(z,0)
    const n=enough(row)?count(denominator(row))+' '+unit()+(full?' gesamt':'*'):message(row)
    txt('sum-'+side,(z<0?groupTitle.get(z)+' · ':'')+n)
    get('sum-'+side).title='Alle Jahre · '+n+(full||!enough(row)?'':' mit klarem Muster')
  }
  get('pct').setAttribute('aria-pressed',String(!state.abs))
  get('abs').setAttribute('aria-pressed',String(state.abs))
  get('periods').replaceChildren(...index.times.map((_,i)=>paintRow(i)))
  finding()
}


function finding() {
  const box=get('finding')
  box.hidden=true
  // Only compare like-for-like annual rows. Exclude incomplete years and stop at any gap.
  const sustained=pair().map(z=>{
    let y=2022
    for(;y>=1837;y--) {
      const row=value(z,y)
      if(!enough(row)||row[2]<=row[1])break
    }
    const before=value(z,y)
    return y<=2017 && enough(before) && before[2]<=before[1] ? y+1 : null
  })
  if(sustained.every(Boolean)) {
    const [a,b]=pair().map(shortName)
    const result=sustained[0]===sustained[1]?
      `Bei ${a} und ${b} liegt der ostasiatische Anteil von ${sustained[0]} bis 2022 jedes Jahr über dem britisch-irischen.`:
      `Der ostasiatische Anteil liegt bei ${a} ab ${sustained[0]}, bei ${b} ab ${sustained[1]} durchgehend bis 2022 über dem britisch-irischen.`
    box.replaceChildren(elem('strong',result+' '),elem('span','Der Beginn dieser Reihe hängt von der Vergleichsregel und den verwendeten Listen ab.'))
    box.hidden=false
  }
}
function tableHeader(table,labels) {
  const head=table.createTHead(),r=head.insertRow()
  for(const name of labels) {
    const th=elem('th',name)
    th.scope='col'
    r.append(th)
  }
  return table.createTBody()
}
function heading(row,label,cls='') {
  const th=elem('th',null)
  th.scope='row'
  th.append(elem('span',label,cls))
  row.append(th)
}
function message(v) {
  if(v.length===0)return 'Kleine Basis'
  if(!v[0])return 'Keine Daten'
  return 'Zu kleine Basis'
}
function atlasLink(z) {
  if(z>500000) {
    if(!byId.get(z).j)return elem('span',fullName(z)+' liegt außerhalb der Profilrangliste.','caption')
    const entry=elem('a','Einzelprüfung '+fullName(z)+' ↗')
    entry.href='/erfinder/namensatlas?jahr=alle&stufe=breit'+(state.full?'&offen=1':'')+'&pruefung=tausend&form='+encodeURIComponent(byId.get(z).key)+'#namenspruefung'
    return entry
  }
  const a=elem('a',z>0?'Namensprofil '+fullName(z)+' ↗':shortName(z)+' im Atlas ↗')
  const x=new URL('/erfinder/namensatlas',location.origin)
  x.searchParams.set('jahr',state.point>=1837?state.point:'alle')
  x.searchParams.set('stufe',z===-2?'extended':'breit')
  if(state.full)x.searchParams.set('offen','1')
  if(z>0)x.searchParams.set('name',byId.get(z).key)
  else if(z===-3){x.searchParams.set('pruefung','tausend');x.hash='tausend'}
  else x.hash='regionen'
  a.href=x
  return a
}
function details() {
  const p=state.point, both=pair().map(z=>value(z,p))
  txt('breakdown',detailText(p))
  const basis=state.full?'Die Anteile beziehen sich auf alle '+unit()+' der Auswahl.':
    'Die Anteile beziehen sich auf '+unit()+' mit klarem Muster*.'
  const gaps=p===8||p>=2023?' Für diese Zeit fehlen Teile der Patentbestände.':p===0?' Die Gesamtsumme umfasst auch die lückenhaften Jahrgänge ab 2023.':''
  txt('period-note',basis+gaps)
  const table=get('value-table')
  table.replaceChildren()
  const body=tableHeader(table,[unit(),...pair().map(shortName)])
  for(const i of state.full?[1,2,3,4,5,6,0]:[1,2,3,0]) {
    const row=body.insertRow()
    heading(row,!i&&!state.full?'Mit Muster*':labels[i],i?'dot '+style[i]:'')
    for(const v of both) {
      const cell=row.insertCell()
      if(!enough(v)) {
        cell.textContent=i?'–':state.full&&v[0]?count(v[0]):message(v)
        continue
      }
      const total=denominator(v)
      cell.append(elem('span',count(i?v[i]:total)))
      cell.append(elem('small',percent(i?v[i]:total,total),i&&i<4?'txt-'+style[i]:''))
    }
  }
  const observations=[],alerts=[]
  const flags={role:'mögliche andere Rolle im Patent',ocr:'möglicher Lesefehler',fragment:'möglicher Teil eines Namens oder einer Adresse'}
  for(const [i,z] of pair().entries()) {
    const v=both[i]
    const name=shortName(z)
    if(enough(v)) {
      const prefix=state.rule==='formen'?'Formen':'Nennungen'
      const forms=state.rule==='basis'?excluded(value(z,p,'formen')):supplement?.forms?.[state.rule]?.[z]?.[p]
      const spellings=!forms?'':', darunter '+(forms===1?'eine lesbare Vornamensform':count(forms)+' verschiedene lesbare Vornamensformen')+(z<0?' je Nachname gezählt':'')
      observations.push(name+' · '+count(excluded(v))+' '+prefix+' ohne klares Muster ('+percent(excluded(v),v[0])+')'+spellings+'.')
    }
    const label=flags[tests.flags[z]]
    if(label)alerts.push(fullName(z)+' · '+label+' laut Einzelprüfung.')
    const list=state.rule==='patentsview'?'patentsview':'basis'
    if(state.rule!=='formen'&&tests.limits[list][z]?.includes(p))
      alerts.push('Bei '+fullName(z)+' entfällt mindestens ein Viertel der Nennungen auf eine Vornamensform. Prüfe zum Vergleich „Jede Schreibweise einmal“.')
  }
  const noteLines=pair().map((z,i)=>shortName(z)+' '+(enough(both[i])?openText(both[i]):'· '+message(both[i])))
  get('excluded').replaceChildren(elem('strong','* '+pointText(p)+' · '+unit()+' ohne klares Muster'+(state.full?' (enthalten)':' (ausgenommen)')),elem('span',noteLines.join(' · ')))
  get('basis-facts').hidden=!observations.length
  get('basis-facts').replaceChildren(elem('strong','* '+(state.full?'In der Summe enthalten':'Von der Verteilung ausgenommen')), ...observations.map(s=>elem('span',s)))
  get('caution').hidden=!alerts.length
  txt('caution',alerts.join(' '))
  const msg=both.map((v,i)=>enough(v)?'':shortName(pair()[i])+' · '+message(v)+(v[0]?' ('+count(v[0])+' '+unit()+' insgesamt)':'')).filter(Boolean)
  const note=get('no-small')
  note.hidden=!msg.length
  note.textContent=msg.join('. ')+'. Anteile erscheinen ab 30 Nennungen und zehn verschiedenen Vornamensformen. Die Schwellen gelten auch für die US-Auswahl.'
  get('profiles').replaceChildren(...pair().map(atlasLink))
}
function chooseTime(point) {
  state.point=point
  const on=inRange(point)
  if(on)state.year=point
  for(const r of get('periods').children)r.setAttribute('aria-pressed',String(+r.dataset.p===point))
  get('single').hidden=!on
  if(on)get('single').replaceChildren(paintRow(point))
  get('slider').value=get('year').value=state.year
  get('prev').disabled=state.year<=1837
  get('next').disabled=state.year>=2025
  txt('year-toggle',on?'Alle Jahre':'Jahr anzeigen')
  details()
  remember()
}
const ruleName = key => rules[key]
function testsFor(z,mode) {
  return Object.hasOwn(index.summary[z],mode) ? index.summary[z][mode] : tests.control[z]?.[mode]
}
function robustness() {
  txt('robust-base',state.full?'Alle Jahre · Die Anteile beziehen sich je Messung auf alle Fälle.':'Alle Jahre · Die Anteile beziehen sich je Messung auf Fälle mit klarem Muster. Unter jedem Wertepaar steht, wie viele Fälle offen blieben.*')
  const table=get('sensitivity')
  table.replaceChildren()
  const body=tableHeader(table,['Messung',...pair().map(shortName)])
  for(const rule of Object.keys(rules)) {
    const row=body.insertRow()
    heading(row,ruleName(rule))
    for(const z of pair()) {
      const cell=row.insertCell(), v=testsFor(z,rule)
      if(!enough(v)) { cell.textContent='–'; continue }
      cell.append(elem('span',percent(v[1],denominator(v)),'txt-uk'),elem('span',percent(v[2],denominator(v)),'txt-ea'))
      if(!state.full)cell.append(elem('small','* '+count(excluded(v))+' offen','open-size'))
      cell.setAttribute('aria-label','Britisch-irisch '+percent(v[1],denominator(v))+', ostasiatisch '+percent(v[2],denominator(v))+', ohne klares Muster '+openText(v))
    }
  }
  const spread=get('spread')
  spread.replaceChildren()
  for(const z of pair()) {
    const measures=tests.spreads[z]
    if(!measures)continue
    const sizes=supplement?.spreads[z]
    if(!state.full&&!sizes)continue
    const values=measures.map((x,i)=>x[1]/(state.full?byId.get(z).n:sizes[i])).filter(Number.isFinite)
    if(values.length===5)spread.append(elem('span',`Bei ${shortName(z)} reicht der ostasiatische Anteil über fünf Zusammenstellungen der Referenzlisten von ${percent(Math.min(...values),1)} bis ${percent(Math.max(...values),1)}. `))
  }
}
function render() {
  chart()
  chooseTime(state.point)
  robustness()
  quality()
}
function quality() {
  txt('test-base',state.full?'Verteilung je Testgruppe unter allen Nennungen.':'Verteilung je Testgruppe unter den Nennungen mit klarem Muster*.')
  const detail=get('test-detail')
  detail.replaceChildren()
  const data=tests.qa.rotation
  txt('test-total','* '+openText(data.all.all)+' Nennungen ohne klares Muster'+(state.full?' sind enthalten.':' sind ausgenommen.'))
  const table=elem('table',null,'quality')
  table.setAttribute('aria-label','Ergebnisse der Gegenprobe an zurückgehaltenen Nachnamen')
  const body=tableHeader(table,['Testgruppe','Nachnamen','Verteilung der Vornamen','Britisch-irisch','Ostasiatisch'])
  for(const k of ['eng','ost','korean','chinese','japanese','rest']) {
    const r=body.insertRow()
    const {l,all}=data[k]
    const sub=['korean','chinese','japanese'].includes(k)
    if(sub)r.className='sub'
    heading(r,tests.names[k])
    r.insertCell().textContent=count(l)
    r.insertCell().append(rail(all))
    detail.append(elem('p',tests.names[k]+' · '+openText(all)))
    for(const i of [1,2]) {
      const c=r.insertCell()
      c.className='txt-'+style[i]
      c.textContent=percent(all[i],denominator(all))
    }
  }
  get('test-grid').replaceChildren(table)
  const kr=data.korean.all,rest=data.rest.all
  txt('check-note',`Bei ${percent(kr[5],kr[0])} aller Nennungen mit koreanischen Vergleichsnamen ist die Vornamensform für die Regel zu selten. Das britisch-irische Muster tritt auch bei ${percent(rest[1],rest[0])} aller Nennungen der weiteren Vergleichsliste auf.`)
}
function validate() {
  const demo=tableHeader(get('words'),['Vorname','Britisch-irisch','Ostasiatisch','Weitere Liste','Befund'])
  for(const [k,v]of Object.entries(tests.examples)) {
    const r=demo.insertRow()
    heading(r,k)
    for(const x of v.slice(0,3))r.insertCell().textContent=decimals.format(x)
    const i=({2:1,3:2,4:3,5:4})[v[3]]
    r.insertCell().append(elem('span',i===4?'Offen':labels[i],'txt-'+style[i]))
  }
  txt('coverage',`Untersucht sind ${count(tests.n)} Schreibweisen mit ${count(tests.sums)} Nennungen. Dazu gehören alle ${count(tests.q[-1])} Formen unter „Mehrere Regionen“ in der breiten Schätzung, alle ${count(tests.q[-2])} unter den erweiterten Belegen sowie die bisherigen Einzelprüfungen und Ergänzungen. Überschneidungen sind einmal enthalten. ${count(tests.enough)} Schreibweisen erreichen insgesamt die Mindestgröße von 30 Nennungen und zehn verschiedenen Vornamensformen. In der breiten Gruppe sind es ${count(tests.enoughMulti)} mit ${percent(tests.totalMulti,value(-1,0,'basis')[0])} ihrer Nennungen. Die Gruppensummen enthalten auch kleine Fälle.`)
  const {eng,ost,rest:others}=tests.ref
  txt('references',`Die feste Auswertung verwendet ${count(eng.anz)} britische und irische Nachnamen, ${count(ost.anz)} koreanische, chinesische und japanische sowie eine Sammelliste mit ${count(others.anz)} weiteren aus Europa und Asien. Die drei Listen enthalten ${count(eng.den)}, ${count(ost.den)} und ${count(others.den)} auswertbare Nennungen. Für die Gegenprobe wechseln die jeweils zurückgehaltenen Namen. Die britisch-irische Liste dient als Annäherung an den englischen Sprachgebrauch. Die ostasiatische Liste deckt einen Teil Asiens ab.`)
}


let current='a',page=0
const step=24
function pick(z) {
  const other=current==='a'?'b':'a'
  if(state[other]===z) state[other]=state[current]
  state[current]=z
  get('picker').close()
  get('load-status').hidden=true
  render()
}
function list() {
  const raw=get('pick-search').value.trim(),word=keyOf(raw)
  const filter=Number(get('pick-list').value)
  const rows=items.filter(o=>(!filter||o.flags.includes(filter))&&(!word||o.normal.includes(word)))
  rows.sort((a,b)=>Number(b.normal===word)-Number(a.normal===word)||
    Number(b.normal.startsWith(word))-Number(a.normal.startsWith(word))||b.n-a.n)
  const last=Math.max(0,Math.ceil(rows.length/step)-1)
  page=Math.min(last,page)
  const candidates=rows.slice(page*step,(page+1)*step)
  const n=rows.reduce((s,r)=>s+r.n,0)
  txt('pick-status',rows.length?`${count(rows.length)} Formen · ${count(n)} Nennungen über alle Jahre`:'Keine Treffer. Ändere die Schreibweise oder die Liste.')
  get('pick-total').hidden=!filter||Boolean(raw)
  const list=get('pick-results')
  const options=[]
  if(!filter&&!word&&!page)for(const z of [-1,-2,-3]) {
    const row=button(null,'pick-item bundled',()=>pick(z))
    row.append(elem('span',shortName(z)),elem('small',count(tests.q[z])+' Namen'),elem('b',count(byId.get(z).n)))
    options.push(row)
  }
  for(const entry of candidates) {
    const r=button(null,'pick-item',()=>pick(entry.id))
    const out=entry.flags.includes(-1)?'Mehrere Regionen':entry.flags.includes(-2)?'Mehrere · erweitert':entry.j?'Einzelcheck':'Ergänzung'
    r.append(elem('span',fullName(entry.id)),elem('small',entry.ok?out:'Kleine Basis'),elem('b',count(entry.n)))
    r.setAttribute('aria-current',String(state[current]===entry.id))
    options.push(r)
  }
  list.replaceChildren(...options)
  list.scrollTop=0
  txt('pick-page',rows.length?`${page+1} / ${last+1}`:'–')
  get('pick-back').disabled=!page
  get('pick-more').disabled=page===last
}
function picker(side) {
  current=side
  page=0
  get('pick-search').value=''
  get('pick-list').value='0'
  txt('picker-title',side==='a'?'Erste Auswahl':'Zweite Auswahl')
  list()
  get('picker').showModal()
  get('pick-search').focus()
}
function download() {
  const head=['Nachname oder Gruppe','Zeitraum','Messung','Einheit',...labels,'Hinweis','Mit klarem Muster','Offen zusammen','Offen in Prozent von Gesamt',...labels.slice(1,4).map(n=>n+' in Prozent von Gesamt'),...labels.slice(1,4).map(n=>n+' in Prozent mit klarem Muster')]
  if(document.documentElement.lang==="en")head.forEach((s,i)=>{head[i]=window.inventorText?.(s)??s})
  const ratio=(n,d)=>d?(n*100/d).toFixed(8).replace('.',','):''
  const rows=[head]
  for(const z of pair()) {
    for(const period of [0,...Object.keys(series[z][state.rule]).map(Number).sort((a,b)=>a-b)]) {
      const row=value(z,period)
      const msg=[]
      if(!enough(row))msg.push(message(row))
      if(period===0||period===8||period>=2023)msg.push('Ab 2023 unvollständig')
      if(period===0)msg.push('Gesamtsumme')
      if(period>0&&period<9)msg.push('Zeitabschnitt')
      if(period>=1837)msg.push('Einzeljahr')
      rows.push([fullName(z),detailText(period),ruleName(state.rule),unit(),
        ...(enough(row)?row:[row[0]??'','','','','','','']),msg.join(' · '),
        ...(enough(row)?[assigned(row),excluded(row),ratio(excluded(row),row[0]),
          ...[row[0],assigned(row)].flatMap(n=>row.slice(1,4).map(m=>ratio(m,n)))]:Array(9).fill(''))])
    }
  }
  const esc=field=>{
    const t=String(field).replaceAll('"','""')
    return '"'+(/^[=+\-@\t\r]/.test(t)?"'":'')+t+'"'
  }
  const source='\ufeff'+rows.map(v=>v.map(esc).join(';')).join('\r\n')+'\r\n'
  const a=elem('a')
  a.href=URL.createObjectURL(new Blob([source],{type:'text/csv;charset=utf-8'}))
  a.download=`BIEST-Vornamen-${state.a}-${state.b}-${state.rule}.csv`
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function events() {
  get('show-open').onclick=()=>{state.full=!state.full;render()}
  get('rule').onchange=e=>{state.rule=e.currentTarget.value;render()}
  for(const id of ['abs','pct']) get(id).onclick=()=>{state.abs=id==='abs';render()}
  get('slider').oninput=e=>chooseTime(Number(e.currentTarget.value))
  const enter=()=>{
    const n=Number(get('year').value)
    if(inRange(n))chooseTime(n)
    else get('year').value=state.year
  }
  get('year').onchange=enter
  get('year').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();enter()}}
  get('prev').onclick=()=>chooseTime(Math.max(1837,state.year-1))
  get('next').onclick=()=>chooseTime(Math.min(2025,state.year+1))
  get('year-toggle').onclick=()=>chooseTime(state.point>=1837?0:state.year)
  for(const side of ['a','b']) get('pick-'+side).onclick=()=>picker(side)
  get('pick-close').onclick=()=>get('picker').close()
  get('set-picker').onclick=()=>picker('a')
  get('pick-list').onchange=get('pick-search').oninput=()=>{page=0;list()}
  get('pick-search').onkeydown=e=>{
    if(e.key==='Enter'&&e.currentTarget.value.trim()&&get('pick-results').firstElementChild){
      e.preventDefault()
      get('pick-results').firstElementChild.click()
    }
  }
  get('pick-total').onclick=()=>{const z=Number(get('pick-list').value); if(z)pick(z)}
  get('pick-back').onclick=()=>{page--;list()}
  get('pick-more').onclick=()=>{page++;list()}
  get('examples').onclick=()=>{state.a=2;state.b=8;get('load-status').hidden=true;render()}
  get('selection').onclick=()=>{state.a=-1;state.b=-2;get('load-status').hidden=true;render()}
  get('csv').onclick=download
}
async function start() {
  const resources=await Promise.all([...['index','zeit','test'].map(load),load('basis').catch(()=>null)])
  index=resources[0]
  series=resources[1]
  tests=resources[2]
  supplement=resources[3]
  if(index.keys.length!==tests.n+3||index.summary[2].basis[0]!==387157||index.summary[8].basis[0]!==160361)
    throw Error('Datenstände passen nicht zusammen')
  byId=new Map(index.keys.map(o=>[o.id,o]))
  byKey=new Map(index.keys.map(o=>[nameKey(o.id),o]))
  items=index.keys.filter(o=>o.id>0).map(o=>({...o,normal:keyOf(o.key)}))
  get('load-status').hidden=true
  restore()
  events()
  render()
  validate()
  get('view').hidden=false
  window.addEventListener('hashchange',followSection)
  followSection()
}
function followSection() {
  const hash=location.hash.slice(1)
  if(['verfahren','pruefung','daten','diagramm','zahlen','robust'].includes(hash)){
    const section=get(hash)
    if(section.tagName==='DETAILS')section.open=true
    section.scrollIntoView({behavior:'instant'})
  }
}
start().catch(e=>{
  console.error(e)
  get('view').hidden=true
  const msg=get('load-status')
  msg.hidden=false
  msg.replaceChildren('Die Grafik ist gerade nicht verfügbar. Die CSV-Tabellen stehen unten bereit. ',button('Erneut laden','under',()=>location.reload()))
})
