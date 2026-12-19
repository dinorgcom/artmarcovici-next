import {setupRound} from './einzelcheck.js?v=1'
const get=id=>document.getElementById(id)
const stateLabels={clean:'Bereinigt',test:'Strenger Rollentest',roh:'Ursprünglich'}
const area={eu:'Europa',asia:'Asien',africa:'Afrika',americas:'Indigene Namen Amerikas',oceania:'Ozeanien',multi:'Mehrere Regionen',transregional:'Gebietsübergreifend',open:'Ohne Hinweis'}
const unknown=x=>['multi','transregional','open'].includes(x)
const via={
  fixed:'Erweiterte Belege',refresh:'Aktualisierte Belege',word:'Einzelbeleg',pattern:'Grobe Lesart',
  prior:'Bisheriges Schreibmuster',suffix:'Namenszusatz',pair:'Doppelname',accent:'Zeichenvariante',
  lex:'Sprachbeleg und Muster',jp:'Mögliche Umschrift',model:'Zeichenmodell',history:'Modell mit Registerhinweis',still:'Ungeklärt'
}
const colors={evidence:'#99b9e8',variants:'#e2bc78',model:'#86c8bc',rest:'#b0a593',missing:'#837d75',outside:'#655c50'}
const context=[
  ['asia','Nur Asien','#79cebb'],['eu','Nur Europa','#dfbd7d'],['other','Andere Region','#91b8ec'],
  ['mixed','Mehrere Regionen','#ba9ace'],['none','Kein weiterer Hinweis','#898075']
]
const text=(id,value)=>{get(id).textContent=value}
const trim=s=>s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').replace(/[\s'’.,-]+/g,'')
const fmt=new Intl.NumberFormat('de-DE')
const number=n=>fmt.format(n)
const percent=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2,style:'percent'})
const share=(n,all)=>all?(n>0&&n/all<.0001?'< 0,01 %':percent.format(n/all)):'–'
const title=k=>k.replace(/(^|[- '’])(\p{L})/gu,(_,p,x)=>p+x.toUpperCase())
function el(tag,content,cls){
  const item=document.createElement(tag)
  if(content!=null)item.textContent=content
  if(cls)item.className=cls
  return item
}
function bar(parent,key,parts,total){
  parent.replaceChildren()
  key.replaceChildren()
  for(const [label,n,color] of parts){
    if(!n)continue
    const part=el('i')
    part.style.width=n*100/total+'%'
    part.style.backgroundColor=color
    parent.append(part)
    const cell=el('span')
    cell.style.setProperty('--key',color)
    cell.append(label+' ',el('strong',number(n)))
    key.append(cell)
  }
}
function sourceTitle(host){
  const domain=host.hostname.replace(/^(www|en|de)\./,'')
  const explain=s=>{
    try{return decodeURIComponent(s).replaceAll('_',' ').trim().slice(0,70)}
    catch{return ''}
  }
  const last=explain(host.pathname.split('/').filter(Boolean).at(-1)||'')
  const term=host.searchParams.get('surname')
  if(domain==='familysearch.org'&&term)return 'FamilySearch · '+term
  if(domain.startsWith('ancestry.')&&host.pathname.includes('/last-name-meaning/')&&last)return 'Ancestry · '+title(last)
  if(domain==='patents.google.com'&&/^\/patent\/[A-Z]{2}\w+\//.test(host.pathname))return 'Google Patents · '+host.pathname.split('/')[2]
  if(domain==='korean.go.kr'&&host.searchParams.get('c_file_name')?.startsWith('f1b5c36a'))return 'Koreanisches Sprachinstitut · S. 10'
  if(domain==='centers.ibs.re.kr'&&host.pathname.endsWith('/LivinginKorea2019edition.pdf'))return 'Institute for Basic Science · S. 33'
  if(domain==='service.shanghai.gov.cn'&&host.searchParams.get('Id')?.startsWith('dfa8e858'))return 'Stadt Shanghai · Tang'
  if(domain==='xml.arkivverket.no'&&host.pathname.endsWith('/f01425_hefte.pdf'))return 'Norwegisches Nationalarchiv · Hafslo, S. 32'
  if(domain==='api.pageplace.de'&&host.pathname.endsWith('9780199771691_A35477433.pdf'))return 'Oxford · Wörterbuchauszug, S. 16'
  if(domain==='perpus.ahmaddahlan.ac.id'&&host.pathname.includes('Pedoman-Penulisan'))return 'Indonesisches Namensverzeichnis · S. 23'
  if(domain==='jewishgen.org'&&host.pathname.endsWith('surnames.htm'))return 'JewishGen · Namensvarianten'
  if(domain==='jewishencyclopedia.com'&&last==='4454-cohen')return 'Jewish Encyclopedia · Cohen'
  if(domain==='sandbox.feefhs.org'&&last==='jewish research outline.pdf')return 'FEEFHS · Handbuch, S. 43'
  if(domain==='dbs.anumuseum.org.il'&&host.pathname.includes('Family_Name/'))return 'ANU Museum · '+last
  if(domain==='wiktionary.org'&&host.pathname.includes('/wiki/')&&last&&!last.includes(':'))return 'Wiktionary · '+last
  if((domain==='behindthename.com'||domain==='surnames.behindthename.com')&&/\/name\/[a-z-]+(?:-\d)?$/.test(host.pathname)){
    const term=title(last.replace(/-(\d)$/,' ($1)'))
    return (domain==='behindthename.com'?'Rufname':'Familienname')+' · '+term+' (Behind the Name)'
  }
  return domain
}
function source(url,label){
  const link=el('a')
  const host=new URL(url)
  if(host.protocol!=='https:')return el('span','Quelle nicht verfügbar')
  link.href=url
  link.textContent=label||sourceTitle(host)+' ↗'
  link.title=host.hostname
  link.target='_blank'
  link.rel='noopener noreferrer'
  return link
}
function describe(row){
  const [k,, , ,prev,next,method,,,clue]=row
  switch(method){
    case 'model':
    case 'history':
    case 'lex':{
      const add=method==='history'?' Auch ein früher Registereintrag in Frankreich oder den Niederlanden stützt diese Lesart.':method==='lex'?' Hinzu kommt ein passender Wörterbucheintrag.':''
      const block=/^(\^?[a-z]+\$?):(\d+)\/(\d+)$/.exec(clue)
      const part=block?` Die Folge „${block[1].replace(/[\^$]/g,'')}“${block[1][0]==='^'?' am Anfang':block[1].endsWith('$')?' am Ende':''} weist in ${number(+block[2])} von ${number(+block[3])} Lernformen in diese Richtung.`:''
      return 'Das Modell vergleicht Buchstabenfolgen in beiden Leserichtungen.'+part+add+' Das ist eine Schätzung zur Schreibweise.'
    }
    case 'suffix':return 'Ohne den Namenszusatz ist die Grundform „'+title(clue)+'“ regional eingeordnet.'
    case 'pair':return 'Beide Teile des Doppelnamens haben für sich dieselbe regionale Lesart.'
    case 'accent':return 'Nach einem Abgleich von Akzenten und Umlauten entspricht die Schreibung der eingeordneten Form „'+title(clue)+'“.'
    case 'jp':return 'Die Schreibung ähnelt „'+title(clue)+'“ aus dem japanischen Namensverzeichnis JMnedict. Die mögliche Umschrift passt auch zum Zeichenmodell.'
    case 'prior':return 'Die bisherige Regel für Schreibmuster und Varianten ergibt hier eine grobe regionale Lesart.'
    case 'fixed':return 'Die erweiterten Belege führen diese Form bereits in der Region '+area[prev]+'.'
    case 'refresh':return 'Für diese Schreibweise gibt es im aktualisierten Wörterverzeichnis bereits einen regionalen Beleg.'
    default:return next==='multi'?'Es gibt mögliche Lesarten in verschiedenen Weltregionen.':next==='transregional'?'Die sprachlichen Hinweise lassen sich geografisch nicht eingrenzen.':'Für diese Schreibweise reicht der Sprachhinweis noch nicht aus. Auch ein Lesefehler ist möglich.'
  }
}
export function givenUrl(k,y,other=k==='park'?'lee':'park'){
  const params=new URLSearchParams({name:k,vergleich:other})
  if(y>=1837&&y<=2025)params.set('jahr',y)
  if(get('world-show')?.getAttribute('aria-pressed')==='true')params.set('offen','1')
  return '/erfinder/vornamen?'+params.toString()
}
function givenLink(k,y){
  const a=el('a','Vornamen bei '+title(k)+' vergleichen ↗','given-link')
  a.href=givenUrl(k,y)
  return a
}
export function attachEstimates(regional,totals){
  for(const [y,lists] of Object.entries(regional.years)){
    for(const [limit,stages] of Object.entries(lists)){
      const current=totals[y][limit]
      const sum=obj=>Object.values(obj).reduce((a,b)=>a+b,0)
      if(sum(current.b)!==sum(stages.extended))throw Error('Abweichende Basis der Namensprüfung')
      stages.breit=current.b
      const support=regional.openSupported[y]??={}
      const step=support[limit]??={}
      step.breit=current.s
    }
  }
}

export function installAudit({annual,regional,totals,stand,file,query,onRule,onName,onHistory}){
  const root=get('namenspruefung'),panel=get('audit-view'),toggle=get('audit-toggle')
  const select=get('audit-list'),search=get('audit-search'),body=get('audit-rows')
  const params=query.searchParams
  const byMode=new Map()
  const step=10
  let modeKey,state,groupTotal,page=0,raw=[],filtered=[],selection=[],meta,token=0
  let active=params.get('form')||''
  const start=params.get('pruefung')||(['#tausend','#round-compare'].includes(location.hash)?'tausend':'')
  if(Array.from(select.options).some(o=>o.value===start))select.value=start
  panel.hidden=!(start||active||location.hash==='#namenspruefung')
  root.open=!panel.hidden||location.hash==='#audit-method'
  const round=setupRound({get,el,number,share,unknown,area,params,select,panel,active:title,read:memo,
    choose:()=>reveal(true,true),
    reset:clear=>{
      active='';page=0
      if(clear)search.value=''
      if(meta&&raw.length)filterList()
      else if(state)load()
      remember()
    }})
  function refreshToggle(){
    toggle.setAttribute('aria-expanded',String(!panel.hidden))
    toggle.textContent=panel.hidden?'Häufigste Namen prüfen':'Rangliste schließen'
  }
  refreshToggle()
  function remember(){
    if(!panel.hidden)params.set('pruefung',select.value)
    else{
      params.delete('pruefung')
      if(['#namenspruefung','#tausend','#round-compare'].includes(location.hash))history.replaceState(null,'','#regionen')
    }
    if(!panel.hidden&&active)params.set('form',active)
    else params.delete('form')
    round.remember()
    onHistory()
  }
  function update({whole,year,limit,stage}){
    const y=whole?0:year,base=annual[y],data=totals[y][limit],count=data.c
    const post=data.b,pre=regional.years[y][limit].extended
    const all=base.n,missing=all-base.s,outside=base.s-base.sums[limit][1]
    const before=all-(count.fixed||0),after=(count.still||0)+missing+outside
    const delta=before-after,model=(count.model||0)+(count.history||0)
    const rest=count.still||0,word=(count.word||0)+(count.refresh||0),extra=delta-model-word
    const scope=(whole?'1617–2025':year)+' · '+stateLabels[stand]+' · '+get('limit').selectedOptions[0].textContent
    state={y,limit,pre,post,scope,delta,rest,model,data,all,outside,missing}
    text('audit-scope',scope)
    round.update(state)
    get('audit-examples').hidden=!data.h
    text('audit-examples',whole&&stand==='clean'&&limit==='alle'?'1.233 Einzelprüfungen':'Einzelfälle mit Begründung')
    text('audit-before',share(before,all))
    text('audit-after',share(after,all))
    text('audit-before-n',number(before)+' Nennungen')
    text('audit-after-n',number(after)+' Nennungen')
    text('audit-apply',stage==='breit'?'Zu den erweiterten Belegen':'Breite Schätzung anzeigen')
    const details=get('audit-change')
    const gain=(post.eu||0)-(pre.eu||0)
    if(delta){
      const lead=delta===1?'Eine weitere Nennung erhält':number(delta)+' weitere Nennungen erhalten'
      details.replaceChildren(el('strong',lead+' eine Region.'),' Auf Europa entfallen '+number(gain)+', auf Asien '+number((post.asia||0)-(pre.asia||0))+'.')
      if(model)details.append(' Ohne die Modellschätzung für '+number(model)+' Nennungen blieben ',el('strong',share(after+model,all)),' ungeklärt.')
    }else details.textContent='In dieser Auswahl ergibt sich durch die breitere Regel keine zusätzliche regionale Zuordnung.'
    const parts=[[stand==='roh'?'Zusätzliche Belege':'Einzelbelege',word,colors.evidence],['Varianten und Muster',extra,colors.variants],['Zeichenmodell',model,colors.model],['Mit Namen ungeklärt',rest,colors.rest],['Ohne lesbaren Namen',missing,colors.missing],['Außerhalb der Liste',outside,colors.outside]]
    bar(get('audit-bar'),get('audit-key'),parts,before)
    const ar=get('audit-latin')
    ar.textContent='Iberisch · auch in Argentinien ('+number(data.i)+')'
    ar.hidden=!data.i&&select.value!=='ar'
    text('audit-explain',`Der Balken teilt die ${number(before)} anfangs ungeklärten Nennungen auf. Die beiden Prozentwerte beziehen sich auf alle ${number(all)} Nennungen der Auswahl. ${number(data.add)} zusätzliche Schreibweisen erhalten eine Lesart, davon ${number(data.models)} über das Zeichenmodell.`+(stand==='roh'?' Auch nachträglich ergänzte Belege fließen hier ein.':''))
    const key=y+'/'+limit
    if(modeKey!==key){
      if(modeKey!==undefined){active='';page=0;search.value='';params.delete('form')}
      modeKey=key
      if(!panel.hidden)load()
    }
    root.hidden=false
  }
  function memo(part){
    if(!byMode.has(part))byMode.set(part,file('lesarten/'+part+'.bin').catch(e=>{byMode.delete(part);throw e}))
    return byMode.get(part)
  }
  async function getRows(y,limit){
    const rows=(await memo(stand+'-h'+Math.floor(y/10)))[y]||[]
    return limit==='alle'?rows:rows.filter(r=>r[2]<=Number(limit))
  }
  async function group(y,limit,area){
    return (await getRows(y,limit)).filter(r=>r[5]===area).slice(0,100)
  }

  function lists(){
    const {pre,post,data,delta,rest,model}=state
    return {
      tausend:[r=>Boolean(meta.manual[r[0]]?.roundRank),data.round[2],'Der Rang gilt für die gewählte Zeit und Namensliste vor dem Filtern. Der ursprüngliche Prüfrang steht in den Details.'],
      vor:[r=>unknown(r[4]),rest+delta,'Alle lesbaren Namen, die mit erweiterten Belegen noch keiner einzelnen Region zugeordnet sind.'],
      ohne:[r=>r[4]==='open',pre.open||0,'Hier fehlen in der Ausgangsansicht regionale Hinweise. Mehrdeutige und gebietsübergreifende Formen sind ausgeblendet.'],
      einzeln:[r=>Object.hasOwn(meta.manual,r[0]),data.h,'Einzelprüfungen der häufigsten ungeklärten Formen, weiterer offener Namen und besonders häufiger Modellvorschläge. Die Auswahl entstand für die bereinigte Gesamtzeit.'],
      neu:[r=>unknown(r[4])&&!unknown(r[5]),delta,'Schreibweisen, die durch die breitere Regel eine Region erhalten. Die Begründung steht unter dem jeweiligen Namen.'],
      modell:[r=>r[6]==='model'||r[6]==='history',model,'Diese Lesarten sind statistische Vorschläge aus der Buchstabenfolge. Eine konkrete Herleitung kann fehlen.'],
      rest:[r=>unknown(r[5]),rest,'Auch nach der breiten Schätzung bleiben diese Namen mehrdeutig, gebietsübergreifend oder ohne Regionalhinweis.'],
      offen:[r=>r[5]==='open',post.open||0,'Auch im breiten Szenario reicht der Hinweis nicht für eine Zuordnung.'],
      ar:[r=>r[7]===1,data.i,'Schreibweisen aus der iberischen Gruppe mit spanischer oder portugiesischer Lesart, die auch im argentinischen Register von 2021 stehen. Sie bleiben in der Sprachstatistik einmal gezählt. Der Registertreffer belegt keine lateinamerikanische Herkunft.']
    }
  }
  async function load(){
    const id=++token
    const {y,limit}=state
    selection=[];filtered=[];raw=[]
    body.replaceChildren()
    text('audit-description','')
    text('audit-coverage','Namen werden geladen …')
    get('audit-export').disabled=true
    get('audit-page').parentElement.hidden=true
    try{
      const [rows,details]=await Promise.all([getRows(y,limit),memo('hinweise')])
      if(token!==id)return
      meta=details
      raw=rows
      filterList()
    }catch(error){
      if(token!==id)return
      text('audit-coverage','Die Namen konnten nicht geladen werden. Die Rangliste zum Wiederholen schließen und neu öffnen.')
      console.error(error)
    }
  }
  function filterList(){
    const [test,total,description]=lists()[select.value]
    groupTotal=total
    const allManual=select.value==='einzeln'||round.check()
    const max=allManual?Object.keys(meta.manual).length:state.y?100:1000
    const eligible=raw.filter(test).slice(0,max)
    const n=eligible.reduce((s,r)=>s+r[1],0)
    if(n>total||(!eligible.length&&total)||(round.check()&&n!==total))throw Error('Abweichende Basis der Rangliste')
    const chosenKeys=new Set(round.apply(eligible,meta).map(r=>r[0]))
    if(round.check())groupTotal=round.scope()[0]
    selection=eligible.map((r,i)=>[r,i+1]).filter(([r])=>chosenKeys.has(r[0]))
    const caption=get('audit-description')
    caption.textContent=description+' '
    if(select.value==='ar')caption.append(source('https://datos.gob.ar/dataset/distribucion-de-apellidos-en-argentina','RENAPER ↗'))
    if(!allManual&&selection.length===max)caption.append('Gezeigt werden die häufigsten '+number(max)+' Schreibweisen.')
    if(active){
      const ix=selection.findIndex(([r])=>r[0]===active)
      if(ix>=0)page=Math.floor(ix/step)
      else {active='';params.delete('form')}
    }
    filterRows()
  }
  function filterRows(){
    const word=trim(search.value)
    filtered=selection.filter(([r])=>!word||trim(r[0]).includes(word))
    page=Math.min(page,Math.max(0,Math.ceil(filtered.length/step)-1))
    const n=filtered.reduce((s,[r])=>s+r[1],0)
    const denominator=round.check()?round.scope()[1]:'dieser Gruppe'
    text('audit-coverage',filtered.length?
      `${number(filtered.length)} ${filtered.length===1?'Form':'Formen'} · ${number(n)} von ${number(groupTotal)} Nennungen ${denominator} (${share(n,groupTotal)}) · Namen für Details aufklappen`:
      (groupTotal?'Kein Treffer in dieser Auswahl. Ändere die Filter oder den Suchbegriff.':'In dieser Auswahl gibt es keine Nennungen.'))
    if(round.check()&&['min','perlmann'].includes(word)){
      const a=el('button',title(word)+' · ergänzenden Beleg außerhalb der 1.000 öffnen','audit-outside')
      a.type='button'
      a.onclick=()=>onName(word)
      get('audit-coverage').append(' ',a)
    }
    get('audit-export').disabled=!filtered.length
    draw()
  }
  function expand(row){
    const [k,n,, ,prev,next,method,lat,available,,supported]=row
    const wrap=el('div',null,'audit-detail')
    const areaBox=el('div',null,'audit-reason')
    const review=Object.hasOwn(meta.manual,k)?meta.manual[k]:null
    const note=review?.after===next?review:null
    const heading=note?(note.why==='word'?'Einzelprüfung mit Sprachbeleg':note.why==='pattern'?'Einzelprüfung · grobe Lesart':note.why==='ambiguous'?'Einzelprüfung · mehrere Lesarten':'Einzelprüfung · offen'):via[method]
    areaBox.append(el('strong',heading),el('p',note?.note||describe(row)))
    areaBox.append(el('div',number(n)+' Nennungen · '+share(n,groupTotal)+' dieser Gruppe · '+share(n,state.all)+' aller Nennungen','muted'))
    if(Number.isInteger(supported)){
      const info=el('details',null,'team-note audit-support')
      info.append(el('summary','Lesung als Nachname gestützt · '+number(supported)+' von '+number(n)+' ('+share(supported,n)+')'),el('p','Ein eigenes Nachnamensfeld, ein kuratierter Eintrag, eine Aufteilung am Komma oder ein zusätzlicher Abgleich stützen die Erfassung. Auch dann können die sprachliche Herleitung und die Rolle im Patent offenbleiben.'))
      areaBox.append(info)
    }
    if(lat)areaBox.append(el('p','Die gleiche Schreibweise steht im argentinischen Namensregister von 2021.'))
    const actions=el('div',null,'audit-links')
    if(available){
      const profile=el('button','Namensprofil ↗')
      profile.type='button'
      profile.setAttribute('aria-haspopup','dialog')
      profile.onclick=()=>onName(k)
      actions.append(profile)
    }
    if(note?.urls.length){
      for(const [i,url] of note.urls.entries()){
        const link=source(url)
        if(note.urls.length>1)link.textContent=(i+1)+' · '+link.textContent
        actions.append(link)
      }
    }else if(note)actions.append(el('span','Kein gesicherter Einzelbeleg','muted'))
    if(stand==='clean'&&(review||prev==='multi'||next==='multi'||Object.hasOwn(meta.special||{},k)))
      areaBox.append(givenLink(k,state.y))
    round.explain(k,areaBox)
    areaBox.append(actions)
    wrap.append(areaBox)
    const doc=Object.hasOwn(meta.context,k)?meta.context[k]:null
    if(doc&&stand==='clean'&&!state.y){
      const col=el('div',null,'audit-context')
      const pieces=context.map(([code,label,color])=>[label,doc[code]||0,color])
      const graphic=el('div',null,'audit-stacked'),key=el('div',null,'audit-legend')
      graphic.setAttribute('aria-hidden','true')
      bar(graphic,key,pieces,doc.docs)
      col.append(el('strong','Weitere Nachnamen in '+number(doc.docs)+' Patentdokumenten'),graphic,key,
        el('p','Gezählt werden die regionalen Hinweise anderer Nachnamen je Dokument über alle Schreibweisen. Ein Dokument zählt hier einmal. Dieser Kontext beeinflusst die Zuordnung nicht.','muted'))
      wrap.append(col)
    }
    const chart=stand==='clean'?round.contextChart(k,state.y):null
    if(chart)wrap.append(chart)
    return wrap
  }
  function draw(){
    const first=page*step,shown=filtered.slice(first,first+step)
    const items=shown.map(([row,rank])=>{
      const [k,n,,,prev,next]=row
      const item=el('div',null,'audit-item')
      const button=el('button',null,'audit-grid')
      button.type='button'
      const name=title(k)
      const mark=el('b',null,'audit-mark')
      const label=el('span',name,'audit-name')
      const origin=round.check()?meta.manual[k].oldWide:prev
      if(round.check())round.renderTags(k,label)
      const before=el('span',area[origin],'audit-was'),after=el('span',area[next],'audit-now')
      if(round.check()&&meta.manual[k].why==='pattern')after.append(el('small','Näherung'))
      if(unknown(prev)&&!unknown(next))after.classList.add('gain')
      const id='audit-case-'+rank
      button.append(el('span',number(rank),'audit-rank'),label,el('span',number(n),'audit-n'),before,after,mark)
      button.setAttribute('aria-label',`Rang ${rank}, ${name}, ${number(n)} Nennungen. ${get("audit-left").textContent} ${area[origin]}. ${get("audit-right").textContent} ${area[next]}. ${round.check()?round.labels(meta.manual[k]):""}`)
      mark.setAttribute('aria-hidden','true')
      item.append(button)
      function show(open){
        button.setAttribute('aria-expanded',String(open))
        mark.textContent=open?'−':'+'
        if(open){
          const content=expand(row)
          content.id=id
          item.append(content)
          button.setAttribute('aria-controls',id)
        }else{
          button.removeAttribute('aria-controls')
          item.querySelector('.audit-detail')?.remove()
        }
      }
      show(active===k)
      button.onclick=()=>{
        const open=active!==k
        active=open?k:''
        const top=button.getBoundingClientRect().top
        for(const other of body.querySelectorAll('button.audit-grid[aria-expanded=true]')){
          if(other===button)continue
          other.setAttribute('aria-expanded','false')
          other.removeAttribute('aria-controls')
          other.querySelector('.audit-mark').textContent='+'
          other.nextElementSibling?.remove()
        }
        show(open)
        const shift=button.getBoundingClientRect().top-top
        if(shift<0)window.scrollBy({top:shift,behavior:'instant'})
        remember()
      }
      return item
    })
    body.replaceChildren(...items)
    text('audit-page',`${number(first+1)}–${number(first+items.length)} von ${number(filtered.length)}`)
    get('audit-prev').disabled=!page
    get('audit-next').disabled=first+step>=filtered.length
    get('audit-page').parentElement.hidden=filtered.length<=step
  }

  function reveal(open,reset=false){
    panel.hidden=!open
    if(open)root.open=true
    round.mark()
    refreshToggle()
    if(reset){active='';page=0;search.value=''}
    if(open&&state)load()
    else token++
    remember()
  }
  toggle.onclick=()=>reveal(panel.hidden,true)
  for(const [id,list] of [['audit-latin','ar'],['audit-examples','einzeln']])get(id).onclick=()=>{
    select.value=list
    reveal(true,true)
    root.scrollIntoView({block:'start',behavior:'instant'})
    select.focus({preventScroll:true})
    if(panel.getBoundingClientRect().top>window.innerHeight/2)panel.scrollIntoView({block:'start',behavior:'instant'})
  }
  get('audit-apply').onclick=()=>{
    history.replaceState(null,'','#regionen')
    onRule(get('world-rule').value==='breit'?'extended':'breit')
    get('regionen').scrollIntoView({behavior:'instant'})
  }
  select.onchange=()=>{
    page=0;active='';search.value=''
    if(raw.length&&meta)filterList()
    else load()
    remember()
  }
  search.oninput=()=>{
    active='';page=0
    if(meta&&raw.length)filterRows()
    remember()
  }
  for(const [id,diff] of [['audit-prev',-1],['audit-next',1]]){
    get(id).onclick=()=>{
      active=''
      page+=diff
      draw()
      remember()
      panel.scrollIntoView({block:'start',behavior:'instant'})
      body.querySelector('button')?.focus({preventScroll:true})
    }
  }
  get('audit-export').onclick=()=>{
    const quote=s=>'"'+String(s).replace(/^([+=@\-\t\r])/,"'$1").replaceAll('"','""')+'"'
    const lines=[['Zeitraum','Datenstand','Namensliste','Rangliste','Rang','Schreibweise','Nennungen','Gruppe gesamt','Nennungen gesamt','Erweiterte Belege','Breite Schätzung','Verfahren','Einzelprüfung','Begründung','Quellen','Prüfrang 1.000','Vor dem Einzelcheck','Sprachhinweise','Prüfhinweis','Filter Ausgangsgruppe','Filter mindestens ein Hinweis','Filter Ergebnis','Lesung als Nachname gestützt']]
    const filters=round.check()?round.filters():['','','']
    for(const [r,rank] of filtered){
      const [k,n,,,a,b,c]=r
      const review=Object.hasOwn(meta.manual,k)?meta.manual[k]:null
      const note=review?.after===b?review:null
      lines.push([state.y||'1617–2025',stateLabels[stand],get('limit').selectedOptions[0].textContent,select.selectedOptions[0].textContent,rank,k,n,groupTotal,state.all,area[a],area[b],via[c],note?'Ja':'Nein',note?.note||describe(r),note?.urls.join(' | ')||'',review?.roundRank||'',area[review?.oldWide]||'',round.labels(review),({ocr:'Lesefehler möglich',fragment:'Fragment möglich',role:'Rolle prüfen'})[review?.flag]||'',...filters,r[10]])
    }
    const a=el('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(line=>line.map(quote).join(';')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
    a.download=`BIEST-Namenspruefung-${state.y||'1617-2025'}-${stand}-${state.limit}-${select.value}.csv`
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  text('audit-validation','Für die Gegenprobe blieb der Modellvorschlag verborgen. Bei 90 von 120 häufigkeitsgewichtet ausgewählten Formen stimmte die zweite Lesart überein, 29 blieben offen oder mehrdeutig und eine wich ab. Je 60 Vorschläge entfielen auf Europa und Asien. Diese Stichprobe liefert keine Trefferquote für alle Fälle. Die 30 unbestätigten Vorschläge wurden nicht übernommen.')
  window.addEventListener('hashchange',()=>{
    if(['#namenspruefung','#tausend','#round-compare','#audit-method'].includes(location.hash))root.open=true
    if(location.hash==='#namenspruefung'&&panel.hidden)reveal(true)
    if(location.hash==='#tausend')round.pick()
  })
  let compared
  async function addGiven(k,target){
    if(stand!=='clean')return
    try{
      compared??=file('vornamen/index.bin').then(data=>new Map(data.keys.filter(o=>o.id>0).map(o=>[o.key,data.summary[o.id].basis])))
      const row=(await compared).get(k)
      if(!target.isConnected||!row)return
      const area=el('div',null,'given-profile')
      area.append(givenLink(k,state?.y||0))
      if(row.length===7){
        const clear=row[1]+row[2]+row[3],full=params.get('offen')==='1'
        const base=full?row[0]:clear
        const caption=base?'Alle Jahre · '+number(base)+(full?' Nennungen':' Nennungen mit klarem Muster')+'*. Britisch-irisches Muster '+share(row[1],base)+', ostasiatisches Muster '+share(row[2],base)+', andere Vergleichslisten '+share(row[3],base)+'.':'Alle Jahre · Kein klares Vornamenmuster.'
        area.append(el('p',caption,'muted'),el('p','* '+number(row[0]-clear)+' von '+number(row[0])+' Nennungen ohne klares Muster ('+share(row[0]-clear,row[0])+').','basis-note'))
      }else area.append(el('p','Für einen eigenen Vergleich gibt es zu wenige Nennungen oder verschiedene Vornamensformen.','muted'))
      target.hidden=false
      target.append(area)
    }catch{compared=undefined}
  }
  async function profileHint(k,target){
    try{
      const data=await memo('hinweise')
      if(!target.isConnected)return
      const one=Object.hasOwn(data.manual,k)?data.manual[k]:null
      const extra=Object.hasOwn(data.special,k)?data.special[k]:null
      const note=one||extra
      if(!note){await addGiven(k,target);if(target.hidden)target.remove();return}
      target.hidden=false
      const headline=one?.roundRank?'Einzelcheck · Prüfrang '+number(one.roundRank):extra?'Ergänzung außerhalb der 1.000':'Frühere Einzelprüfung'
      target.append(el('strong',headline))
      if(note.tags?.length)target.append(el('p',note.tags.map(t=>data.labels[t]).join(' · '),'profile-labels'))
      target.append(el('p',note.note))
      if(one){
        const hint=one.why==='pattern'?' · Näherung':''
        target.append(el('p','Breite Schätzung · '+area[one.after]+hint+'. Die frühere Sprachzuordnung im Profil bleibt zum Vergleich erhalten.','muted'))
      }
      const links=el('div',null,'audit-links')
      for(const [i,url]of note.urls.entries()){
        const a=source(url)
        if(note.urls.length>1)a.textContent=(i+1)+' · '+a.textContent
        links.append(a)
      }
      if(!note.urls.length)links.append(el('span','Kein gesicherter Einzelbeleg','muted'))
      target.append(links)
      addGiven(k,target)
      if(stand==='clean'){
        const chart=round.contextChart(k,state?.y||0,data)
        if(chart)target.append(chart)
      }
    }catch(e){target.remove();console.warn('Zusätzliche Sprachbelege nicht verfügbar',e)}
  }
  return {update,group,openRound:(...args)=>{root.open=true;round.pick(...args)},profileHint}
}
