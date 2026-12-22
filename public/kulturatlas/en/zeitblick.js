import {tr} from './labels.js'
import {$,esc,fmt,art,point,cat,date,span,yr,icon,count,assessed,limitedReview,undecided,reviewStatus,verdicts,broad,broadInfo,dateWidth,wideFrom,lo,hi,year} from './shared.js'
import {badge,earlier,millennial,statement,formerly,outcome,within} from './niveau.js'

import {trailModes,shortTrail,focusTrail,trailGroups} from './spuren.js'
// The selected set follows the mode. Coverage and catalogue context always refer to the full window.
const thousand=x=>x.model?.gap?.[0]>=1000
const priorDistance=x=>x.model?.gap?.[0]??x.level.gap?.[0]??-1
const maxDistance=(x,y)=>priorDistance(y)-priorDistance(x)
const placed=x=>!!x&&!x.unplaced
const amount=(n,s,p)=>fmt(n)+' '+(n===1?s:p)
const briefPlace=x=>x.unplaced?'Location unknown':tr(x.place)
const timeGap=gap=>!gap?'Interval unknown':(gap[1]===gap[0]?'c. ':'at least ')+fmt(gap[0])+(gap[0]===1?' year':' years')
export function reference(x,lookup,key=''){
 const match=focusTrail(x,key)
 if(match&&key!=='earlier'&&key!=='vorher'&&key!=='tausend'&&key!=='typ'&&key!=='fern'&&(!x.model||trailModes.includes(key)&&key!=='vorlage29'))return shortTrail(match)
 const e=x.level,m=x.model,y=e.other&&lookup(e.other)
 if(m)return {key:tr(m.kind),label:m.label,when:m.start?span(m.start,m.end):'Date unknown',gap:timeGap(m.gap)}
 if(!y||!e.gap||e.gap[0]<=0||e.relation==='hinweis'||e.scope26==='offen')return null
 return {key:e.side26?'Additional comparison · automated':limitedReview(x)?'Catalogue comparison':e.method==='typ'?'Type comparison · automated':e.method==='regel'?'Catalogue comparison':earlier(x)?'Earlier evidence for feature':'Earlier comparison',label:(e.feature26||e.feature||y.title)+' · '+briefPlace(y),when:date(y),gap:timeGap(e.gap)}
}
export function timeBrief(s,lookup,review,ops){
 const strip=$('#time-brief'),dialog=$('#window-read'),selector=$('#window-group'),places=$('#window-country'),list=$('#window-list')
 const small=matchMedia('(max-width:600px)')
 small.addEventListener('change',()=>{if(selection)update(windowRows,visible,selection)})
 const slots=['judged','places','spuren29','earlier','model','type']
 strip.innerHTML=slots.map(k=>'<button type="button" aria-haspopup="dialog" data-inspect="'+k+'"><span></span><b></b><small></small>'+icon('chevron-right',14)+'</button>').join('')
 const parts=Object.fromEntries(slots.map(k=>[k,strip.querySelector('[data-inspect="'+k+'"]')]))
 let windowRows=[],visible=[],mapped=[],models=[],types=[],older=[],ranked=[],evaluation=0,mode='',location='',page=0,group=[],matches=[],selection=null
 function set(key,name,value,note){
  const button=parts[key]
  ;[name,value,note].forEach((value,i)=>{if(button.children[i].textContent!==value)button.children[i].textContent=value})
  button.title=name+' · '+value+' · '+note
 }
 function update(all,shown,selectionRows){
  windowRows=all;visible=shown;selection=selectionRows
  const byCountry=new Map(),byKind={}
  evaluation=0;mapped=[];models=[];types=[];older=[]
  let checked=0,olderT=0,olderG=0,olderBoth=0,partialReviews=0,long=0,remote=0,ancient=0,inside=0,unknown=0
  for(const x of all){
   if(assessed(x))evaluation++
   else if(limitedReview(x))partialReviews++
   if(x.trail){
    checked++
    if(x.trail?.t)olderT++
    if(x.trail?.g)olderG++
    if(x.trail?.first)olderBoth++
   }
   if(x.model){models.push(x);if(thousand(x))long++}
   if(x.level.method==='typ'){
    types.push(x)
    const y=lookup(x.level.other)
    if(placed(x)&&placed(y)&&y.reg!==x.reg)remote++
   }
  }
  for(const x of shown){
   if(placed(x)){mapped.push(x);byCountry.set(x.country,(byCountry.get(x.country)||0)+1)}
   if(x.timeOpen)unknown++;else if(within(x,s))inside++
   if(earlier(x)){older.push(x);if(millennial(x))ancient++}
   byKind[x.g]=(byKind[x.g]||0)+1
  }
  ranked=[...byCountry].sort((a,b)=>b[1]-a[1]||tr(a[0]).localeCompare(tr(b[0]),'en'))
  const off=shown.length-mapped.length,open=all.length-evaluation-partialReviews
  const partial=shown.length-inside-unknown
  const proof=$('#range-proof')
  proof.children[0].textContent=fmt(inside)+' within period'
  proof.children[1].textContent=unknown?fmt(unknown)+' undated':fmt(partial)+' overlapping'
  proof.title=(s.peak?'Global highlights':'All works')+' · '+count(shown.length)+' · Show works by date'
  set('judged','Work assessments',fmt(evaluation)+' of '+fmt(all.length),small.matches?fmt(partialReviews)+' partial':fmt(partialReviews)+' partial · '+fmt(open)+' unrated')
  set('places',small.matches?'Map locations':s.peak?'Global highlight locations':'Map locations by area',ranked.slice(0,small.matches||innerWidth<1470?1:2).map(([k,n])=>tr(k)+' '+fmt(n)).join(' · ')||'No map point',off?small.matches?fmt(off)+' unlocated':fmt(mapped.length)+' mapped · '+fmt(off)+' unknown':amount(ranked.length,'area','areas')+' · '+fmt(mapped.length)+' located')
  set('spuren29','Technique & form',fmt(olderBoth)+' matched',s.peak?'Works reviewed':small.matches?fmt(checked)+' reviewed':fmt(olderT)+' technique · '+fmt(olderG)+' form')
  parts.spuren29.title='Earlier examples for '+fmt(olderBoth)+' of '+fmt(checked)+' works reviewed across the full period, including '+fmt(olderT)+' for technique and '+fmt(olderG)+' for design.'
  set('earlier',s.peak?'With parallels':'Basic comparison',amount(older.length,'match','matches'),fmt(ancient)+' ≥1,000 yrs apart')
  set('model','Model & work',amount(models.length,'example','examples'),s.peak?'All in period':fmt(long)+' ≥1,000 yrs apart')
  parts.type.dataset.inspect=s.peak?'peaks':'type'
  if(s.peak){
   const former=all.filter(x=>formerly(x,s)).length
   set('type',small.matches?'Highlights':'Global highlights',verdicts.ready?amount(selection.length,'work','works'):'Not loaded','of '+fmt(former)+' earlier selections')
   parts.type.title='Open confirmed works for this period · '+fmt(selection.length)+' of '+fmt(former)+' previously selected'
  }else set('type',small.matches?'Type pairs':'Type comparison',amount(types.length,'pair','pairs'),s.peak?'All in period':fmt(remote)+' cross-region')
  for(const el of document.querySelectorAll('#legend button')){
   const k=el.dataset.cat,n=k==='all'?shown.length:byKind[k]||0
   const num=el.querySelector('b')
   if(num&&num.textContent!==fmt(n))num.textContent=fmt(n)
   el.title=(k==='all'?'All':cat[k].label)+' · '+count(n)+' in selection'
  }
  dateNotice(shown,partial)
 }
 // Broad ranges reappear in many windows. The figures follow the visible selection and the existing date filter.
 function dateNotice(shown,partial){
  const note=$('#date-note'),chip=$('#map-dating'),tight=$('#date-tight'),series=s.topic.startsWith('messung-')
  const wide=series?[]:shown.filter(broad),full=s.a===lo&&s.b===hi,bounded=s.dating.startsWith('innen')
  const longest=wide.reduce((n,x)=>Math.max(n,dateWidth(x)),0),rough=series||full?0:shown.filter(x=>x.time==='Näherung').length
  note.hidden=series||!shown.length||!wide.length&&!partial&&!bounded
  chip.hidden=!wide.length
  if(!note.hidden){
   const [head,text]=note.querySelectorAll('span')
   head.textContent=wide.length?fmt(wide.length)+' of '+fmt(shown.length)+(shown.length===1?' match has a broad date range.':' matches have broad date ranges.'):partial?fmt(partial)+' of '+fmt(shown.length)+(shown.length===1?' match extends':' matches extend')+' beyond the time window.':'Only dates entirely within the time window.'
   text.textContent=(wide.length?'More than '+fmt(wideFrom)+' years, at most '+fmt(longest)+'. Such entries appear in many time windows. ':'')
    +(full?'A match in a narrow window then does not establish an exact year of creation.':partial?s.a===s.b?'A match at '+year(yr(s.a),true)+' is not evidence for that exact year.':'An overlapping match is not evidence for this exact period.':'The full date range of every match lies within this period.')
    +(rough?' '+fmt(rough)+(rough===1?' date is approximate':' dates are approximate')+' (“c.”).':'')
   tight.textContent=bounded?'Include overlapping dates':'Only dates entirely within window'
   $('#date-wide').hidden=!wide.length
   tight.hidden=full||!bounded&&!['alle','ohne'].includes(s.dating)
  }
  if(!chip.hidden){
   chip.textContent=fmt(wide.length)+' of '+fmt(shown.length)+' broadly dated'
   chip.title='Date range over '+fmt(wideFrom)+' years · Show works'
  }
 }
 function empty(){
  if(!s.peak||!windowRows.length||visible.length)return null
  const button='Show all '+fmt(windowRows.length),former=windowRows.filter(x=>x.level.peak31).length
  if(!verdicts.ready)return {title:'Global highlights unavailable',note:'The decisions from the strict review could not be loaded, so no works are listed here.',button}
  if(!former)return {title:'No global highlights listed',note:'None of the works here belonged to the earlier selection. Only that selection went through the strict review.',button}
  if(windowRows.some(x=>x.level.peak))return {title:'No matches for this criterion',note:'There are confirmed works here, but none under the selected criterion.',button}
  return {title:'No global highlights confirmed',note:former===1?'There is one previously selected work here. The strict review did not confirm it.':'There are '+fmt(former)+' previously selected works here. The strict review confirmed none of them.',button}
 }
 function groups(){
  const timing='“Within period” and “Overlapping” distinguish date ranges. A broad range cannot establish an exact year.'
  return {
   visible:['Current selection',visible,timing],
   inside:['Within period',visible.filter(x=>within(x,s)),'The entire date range falls within the chosen period. Estimated dates remain approximate.'],
   partial:['Overlapping',visible.filter(x=>!x.timeOpen&&!within(x,s)),'Part of the date range falls before or after the chosen period.'],
   unknown:['Undated',visible.filter(x=>x.timeOpen),'Undated pieces appear only in the full view.'],
   all:['All works',windowRows,'All works in the chosen period that match the filters.'],
   judged:['Work assessments',windowRows.filter(assessed),'Work assessments consider the contribution of the work as a whole. The earlier selection was drawn from this group.'],
   werk32:['New work assessments',windowRows.filter(x=>x.level.scope32==='werk'),'We can explain how the features of these works interact. Open a work to read the new reasoning and the earlier partial assessment.'],
   ...trailGroups(windowRows),
   runde30:['Review of 53 cases',windowRows.filter(x=>x.level.scope30),'We revisited entries previously left open. The review also explains where the evidence limits assessment.'],
   former:['Earlier selection',windowRows.filter(x=>formerly(x,s)),'The earlier selection in this period, based on broader criteria. Each work shows the outcome of the strict review.'],
   unconfirmed:['Previously selected, not confirmed',windowRows.filter(x=>formerly(x,s)&&!x.level.peak),verdicts.ready?'The evidence does not establish a leading position worldwide for these works. Each entry explains why.':'The decisions from the strict review could not be loaded.'],
   kern30:['Earlier core selection',windowRows.filter(x=>formerly(x,s)&&!x.level.add31),'The earlier selection before it was expanded. The selected criterion applies here too.'],
   neu30:['Earlier expansion',windowRows.filter(x=>formerly(x,s)&&x.level.add31),'Works added later to the earlier selection.'],
   limited:['Partial assessments',windowRows.filter(limitedReview),'A specific form, technique or model is documented. This alone cannot establish the standing of the work.'],
   images:['Image review',windowRows.filter(x=>x.level.scope28),'Entries in this period from the 2,509 previously unresolved cases. Open an entry to compare its new assessment with the earlier reasoning.'],
   pairedImages:['Direct image comparisons',windowRows.filter(x=>x.level.peer28),'Open a work and choose “Compare” to see both images and their distinctive features side by side. The other work may fall outside this period.'],
   imagePeaks:['Earlier selection after image review',windowRows.filter(x=>formerly(x,s)&&x.level.scope28&&!x.level.add31),'At the time, these works met a criterion for the earlier selection after comparison of images and sources.'],
   objects:['Individual review · Objects and sculptures',windowRows.filter(x=>x.level.scope27),'Previously unresolved objects and sculptures in this period. Each explanation describes how far the catalogue supports an assessment.'],
   newPeaks:['Earlier selection from individual review',windowRows.filter(x=>formerly(x,s)&&x.level.scope27==='werk'&&!x.level.add31),'Selected at the time from the individual review of 4,486 objects and sculptures. The period and criterion apply here too.'],
   round:['Previous review',windowRows.filter(x=>x.level.scope26),'Entries in this period from the review of 20,560 works. The list shows the current assessment.'],
   pending:['Unrated',windowRows.filter(undecided),'The available evidence is insufficient for an assessment. Each entry explains the limits.'],
   peaks:['Global highlights',selection,verdicts.ready?'Shown to be among the leading international achievements in their field when they were made. The reasoning names the comparison. Specialist sources appear with each work.':'The decisions from the strict review could not be loaded.'],
   wide:['Broad date ranges',visible.filter(broad),'The date range covers more than '+fmt(wideFrom)+' years. Such works appear in many time windows. A match does not establish an exact year of creation. The longest ranges come first.'],
   places:['Mapped',mapped,'A place may refer to production, discovery, performance or a model. The ranking counts entries by present-day territory.'],
   unplaced:['Unmapped',visible.filter(x=>x.unplaced),'The source does not establish a clear location.'],
   earlier:['Earlier evidence for feature',older,'The original comparison includes similar types of work and materials. Choose “Earlier examples” for specific techniques and motifs.'],
   model:['Model and work',models,'The source identifies a model or earlier style. The timeline follows the later work. Each example gives its date and interval.'],
   forms:['Style and form',models.filter(x=>!['Faksimile','Reproduktion'].includes(x.model.kind)),'Earlier styles, forms or statue types, excluding reproductions and facsimiles.'],
   type:['Automated type comparison',types,'The original title search covers pairs at least 500 years apart. If the review could not establish a link, the entry includes a search lead.'],
   remote:['Types across regions',types.filter(x=>{const y=lookup(x.level.other);return placed(x)&&placed(y)&&x.reg!==y.reg}),'The catalogue places the two works in different regions. This does not establish borrowing.']
  }
 }
 let records={}
 function open(key){
  ops.stop()
  records=groups()
  selector.innerHTML=Object.entries(records).map(([key,[name,rows]])=>'<option value="'+key+'">'+esc(name)+' · '+fmt(rows.length)+'</option>').join('')
  $('#window-title').textContent=span(yr(s.a),yr(s.b))
  if(key==='judged'&&s.source==='werk32'&&evaluation)key='werk32'
  if(key==='spuren29')key=trailModes.includes(s.source)?s.source:records[key][1].length?key:'studien29'
  selector.value=key==='judged'&&!evaluation?(windowRows.some(limitedReview)?'limited':'pending'):key==='places'&&!mapped.length?'unplaced':key
  select()
  dialog.showModal()
  dialog.scrollTop=0
 }
 const tabs=$('#trail-tabs')
 tabs.onclick=e=>{const key=e.target.closest('[data-trace]')?.dataset.trace;if(key){selector.value=key;select()}}
 function distance(x){
  if(!trailModes.includes(mode)||mode==='vorlage29')return priorDistance(x)
  if(mode==='technik29'||mode==='form29')return focusTrail(x,mode)?.min??-1
  return x.trail.rows[0]?.min??-1
 }
 function select(){
  mode=selector.value;location='';page=0
  const [name,rows,note]=records[mode]
  const followsMode=['visible','inside','partial','unknown','places','unplaced','earlier','peaks','wide'].includes(mode)
  $('#window-mode').textContent=(followsMode&&s.peak?'Global highlights':'Full period')+' · '+name
  $('#window-note').textContent=note
  const traced=trailModes.includes(mode)
  const awards=['peaks','former','unconfirmed'].includes(mode)
  const reviews=['judged','werk32','limited','pending'].includes(mode)
  tabs.hidden=!(traced||awards||reviews)
  tabs.innerHTML=traced?[['spuren29','Earlier'],['technik29','Technique'],['form29','Design'],['beide29','Both'],['kombi29','Same work'],['ohne29','No matches']].map(([key,title])=>'<button data-trace="'+key+'" aria-pressed="'+(mode===key)+'">'+title+' <b>'+fmt(records[key][1].length)+'</b></button>').join(''):''
  if(awards)tabs.innerHTML=[['peaks','Global highlights'],['former','Earlier selection'],['unconfirmed','Not confirmed']].map(([key,title])=>'<button data-trace="'+key+'" aria-pressed="'+(mode===key)+'">'+title+' <b>'+fmt(records[key][1].length)+'</b></button>').join('')
  if(reviews)tabs.innerHTML=[['judged','Work assessments'],['werk32','New assessments'],['limited','Partial assessments'],['pending','Unrated']].map(([key,title])=>'<button data-trace="'+key+'" aria-pressed="'+(mode===key)+'">'+title+' <b>'+fmt(records[key][1].length)+'</b></button>').join('')
  group=rows.slice()
  if(traced)group.sort((x,y)=>Number(!!y.trail.note&&y.trail.noteKey===focusTrail(y,mode)?.k)-Number(!!x.trail.note&&x.trail.noteKey===focusTrail(x,mode)?.k)||distance(y)-distance(x))
  if(['model','forms','type','remote','earlier'].includes(mode))group.sort(maxDistance)
  if(mode==='wide')group.sort((a,b)=>dateWidth(b)-dateWidth(a))
  const countries=new Map()
  for(const x of group)if(placed(x))countries.set(x.country,(countries.get(x.country)||0)+1)
  places.hidden=!countries.size
  places.innerHTML='<option value="">All areas</option>'+[...countries].sort((a,b)=>b[1]-a[1]||tr(a[0]).localeCompare(tr(b[0]),'en')).map(([name,n])=>'<option value="'+esc(name)+'">'+esc(tr(name))+' · '+fmt(n)+'</option>').join('')
  $('#window-lag').hidden=!(traced&&!['ohne29','vorlage29'].includes(mode))&&!['model','forms','type','remote','earlier'].includes(mode)
  $('#window-millennium').checked=false
  fill()
 }
 function fill(){
  const long=$('#window-millennium').checked
  matches=group.filter(x=>(!location||placed(x)&&x.country===location)&&(!long||distance(x)>=1000))
  const start=page*12
  list.innerHTML=matches.slice(start,start+12).map(x=>{
   if(trailModes.includes(mode)&&mode!=='vorlage29'){
    const primary=focusTrail(x,mode),r=long&&primary?.min<1000?x.trail.rows[0]:primary
    const desc=mode==='kombi29'?x.trail.t.label+' · '+x.trail.g.label+' · '+timeGap([r.min,r.max])+' earlier':r?(r.k==='t'?'Technique':'Design')+' · '+r.label+' · '+(r.min===r.max?'':'at least ')+fmt(r.min)+(r.min===1?' year':' years')+' earlier':x.trail.tWhy===x.trail.gWhy?x.trail.tWhy: 'Technique · '+x.trail.tWhy+' Design · '+x.trail.gWhy
    const hint=r?'Earlier · '+date(r.y)+' · '+esc(point(r.y)):'Catalogue comparison'
    return `<div class="read-row trace-row"><button data-open="${x.id}">${art(x)}<span><small>${date(x)} · ${esc(point(x))}</small><b>${esc(x.title)}</b><span>${esc(desc)}</span><small>${hint}</small></span></button>${r?`<button class="read-prior" data-duo="${x.id}" data-with="${r.y.id}" title="${esc(r.y.title)}" aria-label="Compare with ${esc(r.y.title)}">${art(r.y)}<small>Compare</small></button>`:''}</div>`
   }
   const r=reference(x,lookup,'earlier'),a=!x.model&&x.level.other&&lookup(x.level.other)
   const past=['former','unconfirmed','kern30','neu30','imagePeaks','newPeaks'].includes(mode),decided=past&&x.level.global32?.reason
   const meaning=decided?decided:mode!=='earlier'&&(x.level.scope31||x.level.scope28||x.level.scope27||assessed(x)||undecided(x))?statement(x,review.get(x))||x.note:r?r.key+' · '+r.label+' · '+r.when+' · '+r.gap:x.level.reason||x.note||'Assessment pending'
   const label=past&&outcome(x)?'<span class="judgement">'+esc(outcome(x))+'</span>':assessed(x)?badge(x,true):'<span class="judgement">'+reviewStatus(x)+'</span>'
   return '<div class="read-row"><button data-open="'+x.id+'">'+art(x)+'<span><small>'+date(x)+(broadInfo(x)?' · '+esc(broadInfo(x)):'')+' · '+esc(x.unplaced?'Location unknown':point(x))+' · '+esc(tr(x.where))+'</small><b>'+esc(x.title)+'</b><span>'+esc(meaning)+'</span>'+label+'</span></button>'+(a&&(r||mode==='type'||mode==='remote')?'<button class="read-prior" data-open="'+a.id+'" title="Open earlier work">'+art(a)+'<small>'+(x.level.relation==='hinweis'?'Search lead':'Earlier')+' · '+date(a)+'</small></button>':'')+'</div>'
  }).join('')||'<p class="read-empty">No matching works in this period.</p>'
  $('#window-position').textContent=matches.length?fmt(start+1)+'–'+fmt(Math.min(start+12,matches.length))+' of '+fmt(matches.length):'0 entries'
  $('#window-prev').disabled=!page;$('#window-next').disabled=start+12>=matches.length
  $('#window-save').disabled=!matches.length
  list.scrollTop=0
 }
 strip.onclick=e=>{const k=e.target.closest('button')?.dataset.inspect;if(k)open(k)}
 selector.onchange=select
 places.onchange=()=>{location=places.value;page=0;fill()}
 $('#window-millennium').onchange=()=>{page=0;fill()}
 $('#window-prev').onclick=()=>{if(page){page--;fill()}}
 $('#window-next').onclick=()=>{if((page+1)*12<matches.length){page++;fill()}}
 $('#window-save').onclick=()=>ops.download(matches)
 return {update,empty,open,active:()=>dialog.open?matches:null,close:()=>{if(dialog.open)dialog.close()}}
}