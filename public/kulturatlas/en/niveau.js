import {tr} from './labels.js'
import {$,fmt,esc,at,lo,hi,year,span,yr,cat,categories,icon,art,point,place,date,external,download,count,assessed,limitedReview,undecided,reviewStatus,processName,basis32,basis31,verdicts,broad,broadInfo,dateWidth,wideFrom} from './shared.js'

import {detailTrail,trailFields,trailColumns} from './spuren.js'
// A work has one editorial decision. Changing the visible pool must never promote a local maximum.
export const honours={
 R:['Outstanding measurement','One measurement stands out for its time. We specify what was measured and how reliable the comparison is. A large bell can crack as it cools. We can still measure its mass, but we may never know its sound.'],
 T:['New technique or insight','A demonstrable advance changes how people solve a problem, observe something or explain it. We ask what changed compared with earlier solutions. A first mention alone is insufficient.'],
 P:['Technical mastery','A technique may already be familiar. What matters is how far the work pushes the limits of materials, construction, precision or execution. Each assessment identifies the specific feature.'],
 G:['Design or argument','We consider distinctive forms, new ways of telling stories and precisely formulated arguments. Deciding which solutions go furthest calls for reasoned judgement. You can view this group separately or hide it.']
}
const kinds={t:'Type comparison',k:'Catalogue evidence',e:'Early evidence',b:'Principle already documented',v:'Variant or adaptation',s:'Development',g:'Design or idea',d:'Transmission or continuation',o:'Assessment pending'}
const geography={ort:'Known location',raum:'Regional attribution',erweitert:'Additional region',bezug:'Other location link'}
const kindName=x=>x.level.scope30==='grenze'?'Unrated':(x.level.scope32||x.level.scope31||x.level.scope30||x.level.scope28||x.level.scope27||x.level.scope26)==='werk'?kinds[x.level.type]:limitedReview(x)?reviewStatus(x):x.level.scope26==='offen'?'Assessment pending':(x.model&&tr(x.model.kind))||kinds[x.level.type]
const peakName=x=>x.level.peer42?'Leading group':axisNames[x.level.axis37]||honours[x.level.peak]?.[0]||''
const newCriteria={gruppe51:'New to the leading group',stand50:'Before this edition',gruppe50:'Modern era · highlights',stand49:'Before the modern pairs',gruppe49:'Early and modern pairs · highlights',stand48:'Before the era comparison',gruppe48:'Technology · leading group',stand47:'Before the technology review',gruppe47:'History and modernity · highlights',stand46:'Before history and modernity',gruppe46:'Across the ages · leading works',stand45:'Before the new works',gruppe45:'Source review · additions',stand44:'Selection before the source review',gruppe44:'Follow-up additions',stand43:'Before the follow-up',gruppe43:'Second expansion',stand42:'Before the second expansion',gruppe42:'First expansion',stand41:'Original selection',neu39:'New works · knowledge and technology',pruefung38:"Image review · newly confirmed","zuwachs": "Newly confirmed", "technik37": "New · Technology", "form37": "New · Form", "idee37": "New · Ideas"}
const axisNames={"T": "Technical breakthrough", "F": "Breakthrough in form", "K": "Conceptual breakthrough"}
const criterionName=k=>newCriteria[k]||(k==='bisher'?'From earlier core selection':k==='neu'?'From earlier expansion':honours[k]?.[0]||(k==='technik'?'Technology and knowledge':k==='kern'?'Measurements and new approaches':'All global highlights'))
export const earlier=x=>x.level.relation==='gleich'
export const millennial=x=>earlier(x)&&x.level.gap[0]>=1000
export const areaOf=x=>x.level.region||x.reg
export const extended=x=>x.level.geo==='erweitert'
export const eligible=(x,s)=>x.level.geo!=='bezug'&&!(s?.direct&&extended(x))
export const within=(x,s)=>!x.timeOpen&&x.from>=s.a&&x.to<=s.b
const meets=(peak,added,k)=>!!peak&&(k==='bisher'?!added:k==='neu'?!!added:k==='alle'||(k==='technik'?peak!=='G':k==='kern'?['R','T'].includes(peak):peak===k))
export const qualifies=(x,s)=>{
 const e=x.level,k=s.criterion
 if(!e.peak)return false
 if(k==='gruppe51')return x.set==='neu51'
 if(k==='stand50')return x.set!=='neu51'
 if(x.set==='neu51'&&['stand49','stand48','stand47','stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe50')return x.set==='neu50'
 if(k==='stand49')return x.set!=='neu50'
 if(x.set==='neu50'&&['stand48','stand47','stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe49')return x.set==='neu49'||!!x.rechecked49
 if(k==='stand48')return x.set!=='neu49'&&!x.rechecked49
 if(x.set==='neu49'&&['stand47','stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe48')return x.set==='neu48'
 if(k==='stand47')return x.set!=='neu48'
 if(x.set==='neu48'&&['stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe47')return x.set==='neu47'
 if(k==='stand46')return x.set!=='neu47'
 if(x.set==='neu47'&&['stand41','stand42','stand43','stand44','stand45','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe46')return x.set==='neu46'
 if(k==='stand45')return x.set!=='neu46'
 if(x.set==='neu46'&&['stand41','stand42','stand43','stand44','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='stand41')return !e.peer42
 if(k==='gruppe42')return !!e.peer42&&!e.round43
 if(k==='gruppe43')return !!e.peer42&&e.review43&&!e.round44
 if(k==='gruppe45')return !!e.peer42&&e.round45
 if(k==='stand44')return !e.round45
 if(k==='gruppe44')return !!e.peer42&&e.round44&&!e.round45
 if(k==='stand43')return !e.round44
 if(k==='stand42')return !e.round43
 if(e.peer42&&['neu39','pruefung38','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='neu39')return x.set==='neu39'
 if(k==='pruefung38')return !!e.global32?.review&&e.global32.ok
 if(k==='zuwachs')return !!e.axis37&&e.round37
 if(['form37','idee37','technik37'].includes(k))return e.axis37===({form37:'F',idee37:'K',technik37:'T'})[k]
 if(e.axis37&&(k==='bisher'||k==='neu'))return false
 return meets(e.peak,e.add30,k)
}
export const formerly=(x,s)=>meets(x.level.peak31,x.level.add31,newCriteria[s.criterion]?'alle':s.criterion)
export const awardSources=['spitze31','kern30','neu30','spitze28','spitze27','spitze26']
export const geoMatch=(x,filter,s)=>filter==='regional'?eligible(x,s):filter==='erweitert'?extended(x):filter==='eindeutig'?x.level.geo==='ort':filter==='indirekt'&&!eligible(x)
export const seesEffect=(x,review)=>!!(x.level.out?.length||x.level.effect||review.get(x)&&review.get(x).impact!=='offen')
export const levelSource=(x,k,review)=>k==='vorher'&&earlier(x)||k==='tausend'&&millennial(x)||k==='offen'&&x.level.type==='o'||k==='wirkung'&&seesEffect(x,review)
export const rationale=(x,d)=>x.level.reason||[d?.novelty,d?.benchmark].filter(Boolean).join(' ')
// An award always comes with the reasoning that confirmed it, never with the one from the earlier selection.
export const statement=(x,d)=>x.level.peak?x.level.global32.reason:rationale(x,d)
export const outcome=x=>(x.neu60||x.nach60||x.neu59||x.pruefung59)&&!x.level.peak?(x.level.global32?.stage==='G'?"Significance open":"No breakthrough established"):x.neu58&&!x.einzeln58?"Automated catalogue comparison":x.level.round43&&!x.level.peak?(x.level.whole43?'Counted with the complete work':x.level.wait42?'Comparison open':'Not confirmed'):x.level.wait42?'Candidate · evidence pending':['neu41','neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set)&&!x.level.peak?(x.level.global32?.stage==='G'?'Impact open':'No breakthrough established'):x.level.global32?.review&&!x.level.peak?(x.level.global32.stage==='G'?'Impact unresolved':'Breakthrough not established'):!x.level.peak31||x.level.peak?'':x.level.global32?'Previously selected · not confirmed':verdicts.ready?'Previously selected · decision missing':'Previously selected · review not loaded'
const proofLinks=(x,compact=false)=>(x.level.global32?.urls||[]).map((url,i,all)=>external(url,compact?'Source '+(i+1):(x.level.global32.ok?'Specialist source':'Source')+(all.length>1?' '+(i+1):'')+' · '+new URL(url).hostname.replace(/^www\./,''))).join('')
const picture60=x=>{if(x.nach63)return external(x.photo63,{"werk":"Image of the work reviewed","detail":"Detail view reviewed","gruppe":"Group photograph reviewed","vergleich":"Comparative image"}[x.bild63]+(x.photo63.startsWith("https://coimages.sciencemuseumgroup.org.uk/")?" · Science Museum Group":""));if(x.nach62)return external(x.photo62,{"werk":"Image of the work reviewed","detail":"Detail view reviewed","zubehoer":"Cover only","vergleich":"Comparative image","modell":"Scale model","kontext":"Image from the same archaeological context"}[x.bild62]+(x.photo62.startsWith("https://coimages.sciencemuseumgroup.org.uk/")?" · Science Museum Group":""));if(x.nach61)return external(x.photo61,{"werk":"Image of the work reviewed","detail":"Detail view reviewed","zubehoer":"Accessory or packaging only","vergleich":"Comparative image"}[x.bild61]+(x.photo61.startsWith("https://coimages.sciencemuseumgroup.org.uk/")?" · Science Museum Group":""));if(!x.nach60)return "";const label={"werk":"Image of work reviewed","modell":"Image of same model","vergleich":"Comparative image","text":"Sources reviewed · image pending"}[x.bild60];return x.photo60?external(x.photo60,label):"<small>"+esc(label)+"</small>"}
export function verdictBrief(x){
 if(x.level.wait42)return ''
 if(!x.neu60&&!x.nach60&&!x.neu59&&!x.pruefung59&&!x.neu58&&!x.pruefung58&&!x.level.peak31&&!x.level.peak&&!x.level.global32?.review&&!['neu41','neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set))return ''
 const d=x.level.global32,links=proofLinks(x,true)
 return `<div class="world-why${d?.ok?'':' former'}"><strong>${d?.ok?icon('crown',14)+'Why a global highlight?':esc(outcome(x))}</strong>${d?'<p title="'+esc(d.reason)+'">'+esc(d.reason)+'</p>':''}${links?'<div class="proof-links">'+picture60(x)+links+'</div>':''}</div>`
}
function evidence38(x){
 const r=x.level.global32?.review
 if(!r)return ''
 return `<div class="evidence38">
  <div><strong>${esc(r.pictureLabel)}</strong>${r.seen?'<p>'+esc(r.seen)+'</p>':''}</div>
  <div><strong>${esc(r.sourceLabel)}</strong>${r.fact?'<p>'+esc(r.fact)+'</p>':''}</div>
 </div>`
}
function verdict(x){
 const former=honours[x.level.peak31]?.[0],d=x.level.global32
 if(x.level.peer42&&d?.ok){
  const peer=esc(x.level.peer42)
  const groupName=x.level.round45?'Source review · additions':x.level.round44?'Follow-up additions':x.level.review43?'Second expansion':'First expansion'
  const place=x.level.peerId?`<a href="?objekt=${esc(x.level.peerId)}">${peer}</a>`:peer
  return `<section class="world-verdict" tabindex="-1" aria-labelledby="verdict-title">
   <p class="kicker">${groupName} · ${({T:'Technology',K:'Concept',F:'Form'})[d.stage]}</p>
   <h3 id="verdict-title">${icon('crown',19)}Global highlights</h3>
   <p><strong>Compared with</strong> ${place}</p><p>${esc(d.reason)}</p>
   <div class="proof-links">${proofLinks(x)}</div>
  </section>`
 }
 if(x.level.round43&&d&&!d.ok){
  const peer=x.level.compare43
  return `<section class="world-verdict former" tabindex="-1" aria-labelledby="verdict-title">
   <p class="kicker">${x.level.round45?'Source review':'Individual review'}</p>
   <h3 id="verdict-title">${esc(outcome(x))}</h3>
   ${peer?'<p><strong>Comparison</strong><br>'+esc(peer)+'</p>':''}
   <p>${esc(d.reason)}</p>
   ${x.level.whole43?'<p><a href="?objekt='+encodeURIComponent(x.level.whole43)+'">View the complete work</a></p>':''}
   ${d.urls.length?'<div class="proof-links">'+picture60(x)+proofLinks(x)+'</div>':''}
  </section>`
 }
 if(x.level.wait42)return `<section class="world-verdict former"><strong>Candidate · evidence pending</strong><p>The initial screening suggests a close comparison. This work remains outside the confirmed selection.</p></section>`
 if(x.set==='katalog41'||!former&&!d)return ''
 const links=proofLinks(x)
 if(d?.stage)return `<section class="world-verdict${d.ok?'':' former'}" tabindex="-1" aria-labelledby="verdict-title">
  <p class="kicker">Global comparison · ${d.ok?axisNames[d.stage]:'Impact'}</p>
  <h3 id="verdict-title">${d.ok?icon('crown',19)+'Global highlight':d.stage==='G'?'Impact unresolved':'Breakthrough not established'}</h3>
  <p>${esc(d.reason)}</p>
  ${x.level.comparison46?'<p><strong>Comparison</strong><br>'+(x.level.pair47?'<a href="?objekt='+encodeURIComponent(x.level.pair47)+'">'+esc(x.level.comparison46)+'</a>':esc(x.level.comparison46))+'</p>':''}
  ${['neu48','neu49','neu50','neu51'].includes(x.set)&&x.level.pair47?'<p><a href="/kulturatlas/en/paare.html#'+encodeURIComponent(x.id)+'">Compare two works ↗</a></p>':''}
  ${evidence38(x)}
  ${broad(x)?'<small>The date range is broad. It does not establish a specific year.</small>':''}
  ${links?'<div class="proof-links">'+picture60(x)+links+'</div>':''}
 </section>`
 return `<section class="world-verdict${d?.ok?'':' former'}" tabindex="-1" aria-labelledby="verdict-title">
  <p class="kicker">${'Strict review'}</p>
  <h3 id="verdict-title">${d?.ok?icon('crown',19)+'Global highlight':d?'Not confirmed as a global highlight':'Global highlight status unknown'}</h3>
  <p class="verdict-claim">${d?.ok?'Shown to be among the leading international achievements in its field when it was made.':'Previously selected under “'+esc(former)+'”. '+(d?'The evidence does not establish a leading position worldwide for this achievement. This is no judgement on the value of the work.':verdicts.ready?'The strict review holds no decision for this work.':'The decision from the strict review could not be loaded.')}</p>
  ${d?'<p>'+esc(d.reason)+'</p>':''}
  ${broad(x)?'<small>'+'The date range spans '+fmt(dateWidth(x))+' years. It does not establish an exact year of creation.'+'</small>':''}
  ${links?'<div class="proof-links"><strong>'+(d.ok?'Additional specialist sources':'Sources for the decision')+'</strong>'+links+'</div>':''}
 </section>`
}
export const badge=(x,short=false)=>{
 const k=x.level.peak
 if(x.level.round43&&!x.level.peak)return '<span class="judgement">'+esc(outcome(x))+'</span>'
 if(x.level.wait42)return '<span class="judgement">Candidate · evidence pending</span>'
 return `<span class="judgement${k?' honour':''}" data-merit="${k||''}">${k?icon('crown',14)+'<span>'+(short?'':'Global highlights · ')+peakName(x)+'</span>':kindName(x)}</span>`
}
const period=s=>span(yr(s.a),yr(s.b))
const none='The atlas has yet to examine the later impact.'
const gapText=(e,approximate)=>{
 const [a,b]=e.gap
 if(a<=0)return 'The dates overlap. The order remains uncertain.'
 const range=a===b?fmt(a):fmt(a)+' to '+fmt(b)
 return (approximate?'Approximate interval · ':'Interval based on dates · ')+range+(b===1?' year':' years')
}
const detailsHref='https://biest.com/kulturatlas/en?objekt='


const terms={t:'Technique',b:'Construction',f:'Form and motif',m:'Material',z:'Function',w:'Knowledge and writing',s:'Arrangement'}
const pathwayNames={direkt:'Documented link',tradition:'Shared tradition',offen:'Link uncertain',parallel:'Independent development',gleichzeitig:'Observed at the same time'}
const pastGroups={...terms,wege:'Link reviewed',direkt:'Documented link'}
const matchesFeature=(x,k)=>k==='wege'?!!x.level.path:k==='direkt'?x.level.pathKind==='direkt':x.level.featureType===k
const pathwayButton=e=>e.path?`<button class="path-check" data-pair="${e.path}" title="Open evidence for the relationship between the two works">${icon('route',15)}${pathwayNames[e.pathKind]}${icon('arrow-right',14)}</button>`:''
export const priorView=s=>['vorher','tausend','typ','fern'].includes(s.source)
export const priorMatch=(x,s)=>!priorView(s)||s.source==='typ'||s.source==='fern'||((s.source==='tausend'?millennial(x):earlier(x))&&(!s.feature||matchesFeature(x,s.feature)))
const featureText=x=>terms[x.level.featureType]||''
export function configurePast(s,changed){
 const box=$('#precedents'),selector=$('#shared-feature'),reset=$('[data-previous="alle"]')
 selector.innerHTML='<option value="">All features</option>'+Object.entries(pastGroups).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')
 selector.onchange=()=>{s.feature=selector.value;changed()}
 box.onclick=e=>{
  const k=e.target.closest('[data-previous]')?.dataset.previous
  if(!k)return
  s.source=s.source===k?'alle':k
  if(s.source==='alle')s.feature=''
  $('#source').value=s.source
  changed()
 }
 return function updatePast(pool){
  if(s.source==='typ'||s.source==='fern'){box.hidden=true;return}
  const show=priorView(s)
  if(!show&&s.source!=='alle'){box.hidden=true;return}
  const a=pool.filter(x=>earlier(x)&&(!s.peak||qualifies(x,s))&&dated(x,s))
  const visible=s.feature&&show?a.filter(x=>matchesFeature(x,s.feature)):a
  box.hidden=!show&&!visible.length
  reset.hidden=$('#precedent-type').hidden=$('#prior-note').hidden=!show
  selector.value=s.feature
  for(const el of box.querySelectorAll('button:not(.quiet)')){
   const k=el.dataset.previous
   const n=k==='vorher'?visible.length:visible.filter(millennial).length
   el.querySelector('b').textContent=fmt(n)
   el.disabled=!n&&k!==s.source
   marked(el,s.source===k)
  }
  if(show){
   const pool=s.source==='tausend'?a.filter(millennial):a
   for(const opt of selector.options){
    const c=opt.value?pool.filter(x=>matchesFeature(x,opt.value)).length:pool.length
    const name=opt.value?pastGroups[opt.value]:'All features'
    opt.textContent=name+' ('+fmt(c)+')'
    opt.disabled=!!opt.value&&c===0&&opt.value!==s.feature
   }
  }
 }
}
export function juxtaposed(row,lookup){
 const x=lookup(row.id),e=x.level,y=lookup(e.other)
 const item=(o,prior)=>`<button data-open="${o.id}" class="past-thumb">
   <span class="thumb">${art(o)}</span>
   <span class="past-title"><span class="tiletime">${date(o)}</span><b>${esc(o.title)}</b>${place(o)}${o.caption?`<span class="depiction">Image · ${esc(o.caption)}</span>`:''}${prior?'':badge(o,true)}</span>
  </button>`
 const gap=e.gap[0]
 return `<article class="paired" aria-label="${esc(e.feature26||e.feature)}">
   <div class="past-copy"><div class="past-context"><p class="kicker">${e.relation==='hinweis'?'Search lead · unconfirmed':e.side26?'Additional comparison · automated':e.method==='typ'?'Type comparison · automated':featureText(x)}</p>${pathwayButton(e)}</div><h3>${esc(e.feature26||e.feature)}</h3></div>
   <div class="side-pair">${item(y,true)}${item(x,false)}</div>
   <button class="compare-two" data-duo="${y.id}" data-with="${x.id}" aria-label="Compare ${esc(y.title)} and ${esc(x.title)}">
   <span>${e.gap[1]>gap?'At least ':''}${fmt(gap)} ${gap===1?'year':'years'} earlier${x.time==='Näherung'||y.time==='Näherung'?' *':''}</span>
   <b>Compare ${icon('arrow-right',16)}</b></button></article>`
}

export function assessment(entries,find,review,links){
 const paths=new Map(links.map(d=>[d.key,d]))
 const outgoing=x=>(x.level.out||[]).map(k=>paths.get(k))
 const act=(x,d)=>x.level.effect||d?.effect||outgoing(x).map(r=>r.title).join(' · ')||none
 const fields=['Work ID','Type of contribution in brief comparison','Highlights','Highlight criterion','Reasoning in historical context','Comparison work','Link to comparison work','Historical relationship','Minimum interval in years','Maximum interval in years','Feature documented at least 1,000 years earlier','Regional status','Additional evidence for brief comparison','Later impact in brief comparison','Evidence of subsequent use','Shared feature','Feature category','Region in extended comparison','Region in strict comparison','Reason for regional attribution','Regional source','Review of link to comparison work','Link to review of relationship','Sources for relationship between works','Highlight group','Review result','Reasoning before review','Review of partial assessments','Basis for new work assessment','Previous partial assessment','Image and source review','Evidence used in this round','Assessment before image review',...trailFields]
 function columns(x){
  const e=x.level,p=review.get(x),y=find(e.other)
  const prior=e.gap?.[0]>0
  return [x.id,kindName(x),['neu39','neu41','katalog41','neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set)?'New entry':e.peak31?'Yes':e.scope30==='grenze'?'Unrated':assessed(x)?'Not selected':limitedReview(x)?'Partial assessment':'Open',honours[e.peak31]?.[0],rationale(x,p),y?.title,y?detailsHref+y.id:'',y?e.side26?'Additional feature comparison · automated':e.relation==='hinweis'?'Search lead':earlier(x)?'Earlier evidence for feature':prior?'Earlier comparison':'Overlap':'',prior?e.gap[0]:'',prior?e.gap[1]:'',earlier(x)?millennial(x)?'Yes':'No':'',geography[e.geo],[...(e.sources||[]),...(e.source31?[e.source31]:[]),...(e.source32?[e.source32]:[])].map(t=>t[1]).join(' | '),act(x,p),outgoing(x).flatMap(r=>r.sources.map(t=>t[1])).join(' | '),e.feature26||e.feature,featureText(x),eligible(x)?tr(areaOf(x)):'',eligible(x,{direct:true})?tr(areaOf(x)):'',e.areaReason,e.areaSource,pathwayNames[e.pathKind],e.path?'https://biest.com/kulturatlas/en?ansicht=vergleich&thema=wege&fall='+e.path:'',paths.get(e.path)?.sources.map(t=>t[1]).join(' | '),e.peak31?(e.add31?'Newly added':'Previous selection'):'',e.scope30?(e.scope30==='bezug'?(x.model?'Model documented':'Feature documented'):reviewStatus(x)):'',e.before30,e.scope31?(e.before31?'New work assessment':'Still a partial assessment'):'',basis31(x),e.before31,e.scope32?(e.before32?'New work assessment':'Still partial'):'',basis32(x),e.before32,...trailColumns(x)]
 }
 function postscript(x){
  const e=x.level,p=review.get(x),y=find(e.other),peer=e.peer28&&find(e.peer28)
  const paths=outgoing(x)
  const head=x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58?"Scope of assessment":e.peer42||e.round43?'Earlier assessment':e.before32||e.before31?'Work assessment':e.scope30==='grenze'?'Unrated':e.peak31?'Earlier assessment':limitedReview(x)?'Partial assessment':e.type==='o'?'Assessment pending':'Historical comparison'
  const connect=y?e.side26?'Additional feature comparison · automated':e.relation==='hinweis'?'Search lead · unconfirmed':e.method==='typ'?'Earlier type comparison':earlier(x)?'Earlier evidence for feature':e.gap[0]>0?'Earlier work for comparison':'Overlapping dates':''
  const location=x.unplaced?'No confirmed location. Listed only in the timeline and time series.':extended(x)?'Additional attribution to '+tr(areaOf(x))+'. Map point · '+tr(x.where)+'.':e.geo==='ort'?'Counted at the stated location in regional comparisons.':e.geo==='raum'?'Only the region counts in regional comparisons. The precise workshop or workplace may be unknown.':'This point helps locate the work on the map and is excluded from regional comparisons.'
  const note=e.source32?[...(e.sources||[]),e.source32]:e.source31?[...(e.sources||[]),e.source31]:e.sources||[]
  return `<section class="study" tabindex="-1" aria-label="Assessment in historical context">
   <div class="study-head"><h3>${head}</h3><button data-criteria class="quiet" title="How we assess works">${icon('info-circle',16)}Criteria</button></div>
   <div class="study-verdict">${x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58?"":e.peak31?'<span class="judgement">Earlier selection · '+honours[e.peak31][0]+'</span>'+(e.type!=='g'?'<span> · '+kindName(x)+'</span>':''):badge(x,true)+(assessed(x)?'<span> · Outside the earlier selection</span>':'')}</div>
   ${x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58||x.note&&x.note===rationale(x,p)?'':'<p>'+esc(rationale(x,p))+'</p>'}
   ${e.peak31?'<small class="review-method">This reasoning comes from the earlier selection. It is not evidence for the decision of the strict review.</small>':''}
   ${x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58?'<small class="review-method">'+(x.nach63?"Reviewed with collection records and additional specialist sources. The image label identifies the work, a detail, a group photograph or a comparison.":x.nach62?"Reviewed with collection records and additional specialist sources. The image label identifies the work, a detail, model, cover, comparison or archaeological context.":x.nach61?"Reviewed using collection records and additional sources. The image link distinguishes the work, a detail, an accessory and a comparative work.":x.nach60?"Detailed comparison using the cited sources. The image label identifies the subject inspected.":x.pruefung59&&!x.level.peak?"Reviewed individually from catalogue data. A match in date, type or material alone does not establish direct influence.":x.einzeln58?"Individual assessment using the linked evidence and a historical comparison.":"Dates and attributes of two catalogue records were compared. This does not rank the work as a whole.")+'</small>':e.scope26||e.add31?`<small class="review-method">${esc(processName(x))}${limitedReview(x)?' · No ranking of the work as a whole.':''}</small>`:e.method?`<small class="review-method">${e.recheck?'Individual AI assessment based on museum catalogues · Luna, cross-checked with Astra 6.3.'+(e.featureType==='m'?' The automated comparison below concerns the material alone.':''):x.addition==='sammlung23'?'Individual assessment based on the linked museum or exhibition source.':x.addition?'Individual assessment based on the linked research literature and excavation reports.':'Individual review based on museum information'}</small>`:''}
   ${e.dateConflict29?'<small class="review-method">'+esc(e.dateConflict29)+'</small>':e.redated29?'<small class="review-method">Date corrected using catalogue · '+esc(x.original)+'</small>':''}
   ${e.before32||e.before31?`<details class="visual-prior"><summary>Previous partial assessment</summary><p>${esc(e.before32||e.before31)}</p></details>`:''}
   ${e.before30?`<details class="visual-prior"><summary>${e.add31?'Previous assessment':'Finding before review'}</summary><p>${esc(e.before30)}</p></details>`:''}
   ${detailTrail(x)}
   ${peer?`<div class="preceding visual-twin"><strong>Direct image comparison</strong><p>${esc(e.pairText28)}</p>
    <div><button data-related="${peer.id}">${art(peer)}<span><b>${esc(peer.title)}</b><small>${date(peer)} · ${esc(point(peer))}</small></span></button>
    <button class="match-btn" data-duo="${x.id}" data-with="${peer.id}" title="Both images side by side" aria-label="Compare with ${esc(peer.title)}">${icon('scale',18)}<span>Compare</span></button></div></div>`:''}
   ${e.previous28?`<details class="visual-prior"><summary>What was unresolved before the image review?</summary><p>${esc(e.previous28)}</p></details>`:''}
   ${e.group28?`<small class="review-method">Category after image review · ${esc(cat[e.group28].name)} → ${esc(cat[x.g].name)}</small>`:''}
   ${e.group27?`<small class="review-method">Catalogue attribution corrected · ${esc(cat[e.group27].name)} → ${esc(cat[x.g].name)}</small>`:''}
   ${e.cohort26?`<div class="geo-evidence"><strong>Comparison group · ${esc(e.cohort26[0])}</strong><p>${fmt(e.cohort26[1])} other catalogue entries in the review batch share this field and designation. Of these, ${fmt(e.cohort26[2])} are clearly earlier and ${fmt(e.cohort26[3])} overlap in date. The designation can be very broad.</p></div>`:''}
   ${y?`<div class="preceding">
    <strong>${x.trail?'Previous comparison · ':''}${connect}</strong>${e.feature?`<span class="common-feature">${esc(e.feature26||e.feature)}</span>`:''}
    <div><button data-related="${y.id}">${art(y)}<span><b>${esc(y.title)}</b><small>${date(y)} · ${esc(tr(y.place))}</small></span></button>
    <button class="match-btn" data-duo="${x.id}" data-with="${y.id}" title="Both works side by side" aria-label="Compare with ${esc(y.title)}">${icon('scale',18)}<span>Compare</span></button></div>
    <small>${gapText(e,x.time==='Näherung'||y.time==='Näherung')}${earlier(x)&&!e.path?'. The interval alone does not establish borrowing.':''}</small>
    ${pathwayButton(e)}
   </div>`:x.model||x.wave||e.scope28?'':'<small>The atlas lacks a suitable comparison for this question.</small>'}
   <div class="study-effect"><strong>Later impact</strong>
    ${e.effect||p||!paths.length?'<p>'+esc(act(x,p))+'</p>':''}
    ${paths.map(r=>`<button class="under" data-pair="${r.key}">${esc(r.title)}${icon('arrow-right',15)}</button>`).join('')}
   </div>
   <small class="study-geo">${icon('map-pin',15)}${esc(location)}</small>
   ${e.areaReason?`<div class="geo-evidence"><p>${esc(e.areaReason)}</p>${e.areaSource?external(e.areaSource,'Regional link · '+new URL(e.areaSource).hostname.replace(/^www\./,'')):''}</div>`:''}
   ${note.length?`<div class="study-sources"><strong>Further evidence for the comparison</strong>${note.map(([k,u])=>external(u,k)).join('')}</div>`:''}
   ${p?`<button class="under" data-profile="${p.key}">Detailed review and evidence${icon('arrow-right',15)}</button>`:''}
   <button class="under small-sources" data-jump="sources">View sources for this work${icon('chevron-down',15)}</button>
  </section>`
 }
 return {fields,columns,postscript,verdict}
}

export function strictIntro(rows){
 const former=rows.filter(x=>x.level.peak31),confirmed=rows.filter(x=>x.level.peak&&!x.level.peer42),recent=rows.filter(x=>x.level.round37)
 const peers=rows.filter(x=>x.level.peer42),waiting=rows.filter(x=>x.level.wait42)
 const current=rows.filter(x=>x.level.round45),fresh=current.filter(x=>x.level.peak),openNow=current.filter(x=>x.level.wait42)
 const parts=current.filter(x=>x.level.whole43).length
 const wave=rows.filter(x=>x.set==='neu51'),leaders=wave.filter(x=>x.level.peak),prior=rows.filter(x=>x.set==='neu50'&&x.level.peak)
 const total=confirmed.length+peers.length
 const accepted=recent.filter(x=>x.level.peak&&!x.level.peer42),pending=recent.filter(x=>(x.level.old42||x.level.global32)?.stage==='G').length
 const loose=confirmed.filter(broad).length
 const latest=confirmed.filter(x=>x.set==='neu39')
 const additions=rows.filter(x=>x.set==='neu41'),catalogue=rows.filter(x=>x.set==='katalog41')
 const modernPeaks=additions.filter(x=>x.level.peak&&!x.level.peer42)
 const earlierCount=confirmed.length-accepted.length-latest.length-modernPeaks.length-leaders.length-prior.length
 const checked=recent.filter(x=>(x.level.old42||x.level.global32)?.review).map(x=>x.level.old42?{...x,level:{...x.level,global32:x.level.old42,peak:null}}:x),added=checked.filter(x=>x.level.peak)
 const im=checked.filter(x=>x.level.global32.review.img==='B').length
 const evidenceStats=k=>checked.filter(x=>x.level.global32.review.img===k).length
 const invent=checked.filter(x=>x.level.global32.review.kind==='m').length
 const incomplete=checked.filter(x=>x.level.global32.review.kind==='c').length
 if(!verdicts.ready)return '<p role="alert">Review decisions could not be loaded.</p>'
 return `<p><strong>${fmt(confirmed.length+peers.length)} works</strong> belong to the leading group. Several contemporary works may reach a comparable level. Priority or a record alone does not determine inclusion.</p>
 <p>Our <a href="/kulturatlas/en/paare.html?feld=neu51">comparisons from 1750 to 2000</a> cover <a href="?bestand=neu51&amp;ansicht=chronik">${fmt(wave.length)} new works</a> in industry, transport, medicine, communication and science. <a href="?auswahl=spitze&amp;kriterium=gruppe51&amp;ansicht=chronik">${fmt(leaders.length)} join the leading group</a>. The <a href="?auswahl=spitze&amp;kriterium=stand50&amp;ansicht=chronik">previous selection</a> included ${fmt(total-leaders.length)} leading works. Both works in a pair, one or neither may qualify. This curated selection is not representative.</p>
 <p>We compare specific achievements of works close in time. The sources document the underlying facts. Inclusion in the leading group is an editorial judgement. Several works of the same period may qualify. For the new additions, identified partial views count with the whole work. All figures refer to catalogue entries.</p>
 <h4>What did the review find?</h4>
 <p>Of <a href="?bestand=runde44&amp;ansicht=chronik">198 follow-up reviews</a>, 60 initially led to inclusion, 66 to exclusion and two entries were counted as parts of a pair.</p>
 <p>We rechecked the evidence for the <a href="?bestand=runde45&amp;ansicht=chronik">remaining ${fmt(current.length)} cases</a>. ${fmt(fresh.length)} works now qualify. For <a href="?bestand=ab45&amp;ansicht=chronik">${fmt(current.length-fresh.length-openNow.length-parts)} works</a> the documented achievement fell short of the threshold. <a href="?bestand=pruefliste42&amp;ansicht=chronik">${fmt(waiting.length)} comparisons remain open</a>. Each record explains the gap in the evidence.</p>
 <p>Claude Opus 5.6 first screened brief assessments of 25,619 works. Of the 1,690 shortlisted works, the first review examined 461 and added 319, plus the Zaghouan aqueduct. The <a href="?bestand=runde43&amp;ansicht=chronik">second review</a> added 1,050. Together these reviews left 198 entries for closer study. In the second review, four partial views counted with the corresponding complete works.</p>
<p>In the original catalogue of 24,419 entries, the leading group grew from 554 to 1,350. The total for the full atlas also includes the later expansion.</p> <h4>How was the previous selection made?</h4>
 <p>Before the expansion into modernity, <a href="?bestand=altbestand&amp;auswahl=spitze&amp;kriterium=stand41&amp;ansicht=chronik">298 of 24,419 works</a> were confirmed. In 21,198 cases the same generic sentence was recorded for the global comparison. The new screening identified 229 particularly promising cases among them. All 229 received an individual review. We included 118, declined 42 and left 69 open.</p>
 <p>${fmt(earlierCount)} of an earlier ${fmt(former.length)} candidates remained. Another ${fmt(accepted.length)} followed from a review of ${fmt(recent.length)} works, ${fmt(latest.length)} from knowledge and technology, and ${fmt(modernPeaks.length)} from ${fmt(additions.length)} individual reviews of modern works. The supplementary catalogue of ${fmt(catalogue.length)} works draws on Wikidata and requires articles in both German and English. Coverage varies by region.</p>
<p>We look for a specific achievement. In the arts this can mean a new way to represent an idea. In philosophy it can mean a powerful concept or argument. Comparable solutions can qualify together, even when some came later. The assessment refers to the dated version of a work.</p>
 <p>Four questions guide the comparison.</p>
  <ol class="strict-rules"><li><strong>Level of achievement</strong> Which specific technical, artistic or conceptual challenge did the work meet at or near the highest level of its time?</li><li><strong>A specific international comparison</strong> Which leading work of the period tackles a similar challenge? How closely do the achievements compare?</li><li><strong>Specialist evidence</strong> A specialist source, such as a museum or university, supports this particular achievement. Evidence that the object exists is not enough.</li><li><strong>Sound dating</strong> Date and attribution are secure to the extent that the claim depends on them.</li></ol>
 <p>Beauty, fame, precious materials, size without comparison, good preservation and later influence are not enough on their own. There are no quotas for regions or periods. We compare individual achievements within a field. They do not support a ranking of cultures. A lack of confirmation is no judgement on the value of a work.</p>
 <h4>What did the individual review find?</h4>
 <p>The initial screening by Claude Opus 5.6 and the cross-check by Astra 6.3 led to 37 additions after 276 detailed comparisons. <a href="?bestand=bild38&amp;ansicht=chronik">All ${fmt(checked.length)} unresolved entries</a> then received individual reviews using available images and sources. These confirmed <a href="?auswahl=spitze&amp;kriterium=pruefung38">${fmt(added.length)} further works</a>. <a href="?bestand=offen38&amp;ansicht=chronik">${fmt(pending)} cases remain unresolved</a>. No breakthrough was established for ${fmt(checked.length-pending-added.length)}.</p>
 <p>Official Cleveland Museum of Art and Metropolitan Museum of Art records were checked for ${fmt(invent)} museum objects. There were ${fmt(im)} views of individual works and ${fmt(evidenceStats('D'))} images of textual or musical sources. In ${fmt(evidenceStats('U'))} cases images show context or later representations only. No usable image was available in ${fmt(evidenceStats('X'))} cases. One image conflicts with its catalogue entry. For writing, music and philosophical arguments, the original text or score may provide better evidence than an image. A portrait, later reconstruction or general view cannot establish details of the original. Only indirect evidence was available in ${fmt(incomplete)} cases. The review used catalogue records, research reports, editions and digitised sources. Each entry describes its evidence.</p>
 <p>These are AI-assisted assessments. They remain open to revision as evidence improves.</p>
 ${confirmed.length?'<p>Broad date ranges distort the picture over time. '+fmt(loose)+' of the '+fmt(confirmed.length)+' confirmed works '+(loose===1?'has':'have')+' a date range of more than '+fmt(wideFrom)+' years and therefore '+(loose===1?'appears':'appear')+' in many time windows. A match at the year 500 is not evidence for that exact year. Choose the filter for dates entirely within the window to count only works dated wholly inside the selected period.</p>':''}`
}
export function standards(rows){
 const peaks=rows.filter(x=>x.level.peak)
 const total=fmt(rows.length),n=fmt(peaks.length)
 const analogue=fmt(rows.filter(millennial).length)
 return `<p>The atlas contains ${total} entries. ${fmt(rows.filter(assessed).length)} have a work assessment. ${fmt(rows.filter(limitedReview).length)} have a partial assessment covering form, technique, material or model. For ${fmt(rows.filter(undecided).length)} we decided after review to leave the work unrated. Across the whole atlas, ${n} are now global highlights. An earlier parallel does not rule out an exceptional innovation in another aspect.</p>
 <p>The slider counts entries. Parts of a larger work may have separate entries. Map locations also include findspots, performance venues and places of publication. Regional comparisons use stricter criteria. Coverage is patchy, especially after 1800.</p>
 <p>These four groups classify confirmed works. Breakthroughs in art and philosophy fall under form or argument. New additions can also be filtered by technology, form or ideas.</p>
 <div class="standards-grid">${Object.entries(honours).map(([k,[name,why]])=>`<div data-merit="${k}"><strong>${name} <span>${fmt(peaks.filter(x=>x.level.peak===k).length)}</span></strong><p>${why}</p></div>`).join('')}</div>
 <p>For the 3,300 museum objects added to the collection, we distinguish individual reviews from automated catalogue comparisons. A second model checked the individual AI assessments of 1,389 previously unresolved works. Only individually reviewed works entered the earlier selection. Review coverage remains uneven, so counts of global highlights cannot establish a ranking of cultures.</p>
 <p>The <a href="?bestand=spitze31">earlier selection</a> still lists the previous candidates. <a href="?bestand=neu37&amp;ansicht=chronik">See additions from that review</a></p>
 <p>We compare the specific task with works from the same or an earlier period. A stepped platform may follow an ancient design while its water system merits a separate technical assessment. A familiar principle can still lead to exceptional execution. Neither great effort nor later fame is enough on its own.</p>
 <p>“Technology and knowledge” combines the first three criteria. “Measurements and new approaches” covers the first two. Neither group requires the work to be the very first of its kind. Under “All collections”, “At least 1,000 years earlier” shows ${analogue} cases where a comparable feature appears at least a millennium earlier. We compare the end of the earlier date range with the start of the later one. For dates marked “c.” we use the recorded estimate. Similarity does not prove knowledge transfer. For ${fmt(rows.filter(x=>earlier(x)&&x.level.path).length)} of the ${fmt(rows.filter(earlier).length)} earlier parallels, we also examine how the works are connected. Choose “Documented link” to find these connections.</p>
 <h4>What the map counts</h4>
 <p>Each entry counts once in its main field. Regional comparisons use construction sites, places of creation and identifiable areas of activity. The location alone establishes this for ${fmt(peaks.filter(x=>eligible(x,{direct:true})).length)} of the ${n} confirmed works.</p>
 <p>For another ${fmt(peaks.filter(extended).length)} confirmed works, context and sources support a broader regional attribution. Use “Include additional regions” to include or exclude these cases. For example, a poetry collection written in Boston and printed in London counts towards North America in the regional analysis. “Places” still shows where it was printed. For ${fmt(peaks.filter(x=>!eligible(x)).length)} confirmed works, the region remains unclear. The region filter uses the attributed area and the country filter uses the map point.</p>
 <p>Dark bars count works whose entire recorded date range falls within the period. Hatched sections add overlapping ranges. “Narrow place &amp; time” shows only the first group on the map. Estimated years remain approximate. A date may also refer to transmission, printing or a first performance. Each entry identifies the event. Measurement series use their own reference years.</p>
 <p>The approximate dates switch applies to the map, timeline and analysis. It shows or hides all dates explicitly marked “c.” Other dates can also be uncertain. The table of fields indicates when excluding approximate dates or including longer date ranges changes which region has the most entries.</p>
 <p>“Places” groups nearby map points. A circle may span several regions. “Regions” shows totals at fixed positions regardless of distance between sites. When the collection has at least two regions to compare, red marks the highest count. Tied values appear in red together. A plus sign marks dates that overlap only part of the period.</p>
 <p>Under “Shifting centres”, each cell shows the region with the most entries for a field and period. The number refers to that region. An equals sign indicates how many regions share the highest count. A neutral cell with a code means only one region is represented. Each number links back to the works.</p>
 <p>Regions vary in size and documentation. A high count may reflect better survival of evidence or the focus of the collection. An empty cell tells us nothing about achievements elsewhere.</p>`
}

const marked=(button,t)=>button.setAttribute('aria-pressed',String(t))
const closeMarkup=`<button class="toolbtn" type="button" data-close title="Close" aria-label="Close">${icon('x')}</button>`
const displayReg=r=>tr(r)
const regionOrder=(rows,include,all)=>[...new Set(all.map(areaOf))].map(reg=>{
 const total=all.filter(x=>areaOf(x)===reg)
 const works=rows.filter(x=>areaOf(x)===reg)
 const core=works.filter(include)
 return {reg,total,works,core,n:core.length}
}).sort((a,b)=>b.n-a.n||b.works.length-a.works.length||tr(a.reg).localeCompare(tr(b.reg),'en'))
const subjects=(s)=>categories.filter(k=>!s.g.size||s.g.has(k))
const showPeriod=s=>period(s)+(s.topic.startsWith('messung-')?' · Reference year':'')
const inTime=(x,s)=>within(x,s)?x.time==='Näherung'&&!x.ms?'Approximate date within period':'Within period':'Overlaps period'
const writing=(x,s)=>!eligible(x,s)?tr(x.where)+(extended(x)?' · Additional region hidden':' · no regional evidence'):inTime(x,s)+(extended(x)?' · Additional region '+tr(areaOf(x)):x.level.geo==='raum'?' · Region assigned':'')
const titleFor=(s)=>s.g.size?subjects(s).map(g=>cat[g].label).join(', '):'All fields'
const shortCat=k=>({F:'Weapons',A:'Other art'}[k]||cat[k].label)

// A comparison changes only with an explicit choice. These notes test two
// alternative boundaries against the same works without reclassifying any.
const approximate=x=>!x.ms&&x.time==='Näherung'
const noCirca=s=>s.dating.endsWith('ohne')
const bounded=s=>s.dating==='innen'||s.dating==='innen-ohne'
const dateCaption=s=>s.topic.startsWith('messung-')?'Reference year':$('#date-kind').selectedOptions[0].textContent
function sensitivity(baseline,selected,s,register){
 const enough=rows=>new Set(rows.map(areaOf)).size>1
 const whole=x=>within(x,s)
 const keep=x=>!approximate(x)
 const leaders=(base,rows)=>{
  if(!rows.length||!enough(base))return {key:'',name:'',best:0}
  const by=new Map()
  for(const x of rows)by.set(areaOf(x),(by.get(areaOf(x))||0)+1)
  const best=Math.max(...by.values())
  const top=[...by.keys()].filter(k=>by.get(k)===best).sort()
  return {key:top.join('|'),name:top.length>3?fmt(top.length)+' regions':top.map(displayReg).join(' and '),n:top.length,best}
 }
 const order=x=>x.n===1?`${esc(x.name)} has the most entries (${fmt(x.best)})`:`${esc(x.name)} have equal counts (${fmt(x.best)} each)`
 const info=[]
 const base=s.loose?baseline:baseline.filter(whole),shown=s.loose?selected:selected.filter(whole)
 const main=leaders(base,shown)
 if(!main.key&&!selected.length)return ''
 if(!noCirca(s)&&shown.some(approximate)&&main.key){
  const reduced=shown.filter(keep),data=base.filter(keep),alternative=leaders(data,reduced)
  const amount=shown.length-reduced.length
  const scope=amount===1?'Excluding one approximate date':'Excluding the '+fmt(amount)+' approximate dates'
  if(alternative.key&&alternative.key!==main.key){
   info.push(`<button data-toggle-circa>${scope}</button>, ${order(alternative)}.`)
  }else if(!reduced.length){
   info.push(`<button ${register('counted-circa','Approximate dates',shown)}>${amount===1?'The only entry is':'All '+fmt(amount)+' entries are'} approximately dated.</button>`)
  }else if(!enough(data)){
   info.push(`<button data-toggle-circa>${scope}</button> only one region remains.`)
  }
 }
 if(selected.some(x=>!whole(x))){
  const alt=leaders(s.loose?baseline.filter(whole):baseline,s.loose?selected.filter(whole):selected)
  if(alt.key&&alt.key!==main.key){
   const label=s.loose?'With only dates fully within the period':'Including all overlapping dates'
   info.push(`<button data-widen>${label}</button>, ${order(alt)}.`)
  }else if(s.loose&&main.key&&!alt.key&&!selected.some(whole)){
   info.push('All selected dates extend beyond this period.')
  }
 }
 return info.length?`<span class="recheck">${info.join(' ')}</span>`:''
}

export function dated(x,s){
 if(x.timeOpen)return s.a===lo&&s.b===hi&&s.dating==='alle'
 if(s.dating==='alle'||s.dating==='ohne')return x.from<=s.b&&x.to>=s.a
 if(bounded(s))return within(x,s)
 const date=s.dating==='ende'?x.to:at(x)
 return date>=s.a&&date<=s.b
}

// Work in continuous ordinals. The next interval after -1 v. Chr. starts at 1 n. Chr.
export function timeSlices(s){
 const spanSize=s.b-s.a+1
 const slots=[]
 if(s.periods==='auto'&&spanSize<=1500&&s.walk==='fenster'){
  const first=Math.max(-7,-Math.floor((s.a-lo)/spanSize))
  const last=Math.min(first+14,Math.floor((hi-s.b)/spanSize))
  for(let i=Math.max(last-14,-Math.floor((s.a-lo)/spanSize));i<=last;i++){
   slots.push({a:s.a+i*spanSize,b:s.b+i*spanSize})
  }
 }else{
  const w=s.periods==='auto'?(s.a>=1?100:s.a>=-2999?300:1000):Number(s.periods)
  const start=w===100?1:w===300?-2999:lo
  for(let a=start;a<=hi;a+=w)slots.push({a,b:Math.min(hi,a+w-1)})
 }
 return slots.map(t=>({...s,...t}))
}
function evolution(source,s){
 const spans=timeSlices(s),base=source.filter(x=>eligible(x,s)&&(!s.peak||!!x.level.global32))
 const slots=spans.map(t=>{
  const pool=base.filter(x=>dated(x,t))
  const scope=s.loose?pool:pool.filter(x=>within(x,t))
  const hits=s.peak?scope.filter(x=>qualifies(x,s)):scope
  const byRegion=new Map()
  for(const x of scope){
   const cell=byRegion.get(areaOf(x))||{count:0,works:[]}
   cell.count++
   if(!s.peak||qualifies(x,s))cell.works.push(x)
   byRegion.set(areaOf(x),cell)
  }
  const max=Math.max(0,...[...byRegion.values()].map(v=>v.works.length))
  const high=byRegion.size<2?[]:[...byRegion].filter(([_,v])=>max&&v.works.length===max).map(([name])=>name)
  return {t,scope,hits,byRegion,max,high}
 })
 const allReg=[...new Set(base.map(areaOf))]
 const groups=allReg.map(reg=>{
  const cells=slots.map(d=>d.byRegion.get(reg)||{count:0,works:[]})
  const size=new Set(cells.flatMap(d=>d.works.map(x=>x.id))).size
  return {reg,cells,size}
 }).sort((a,b)=>b.size-a.size||tr(a.reg).localeCompare(tr(b.reg),'en'))
 return {groups,slots}
}
function exportPeriods(grid,s){
 const header=['From','To','Selection','Date ranges','Region','Fields',s.peak?'Regional works in the review':'Regional works in collection','Of which selected','Highest count','Tie','Work IDs','Regional attribution','Of which additional','Date filter','Of which approximate']
 const lines=grid.slots.flatMap(({t,high},i)=>grid.groups.map(({reg,cells})=>{
  const cell=cells[i]
  return [yr(t.a),yr(t.b),s.peak?criterionName(s.criterion):'All works',s.loose?'Include overlaps':'Within period',tr(reg),titleFor(s),cell.count,cell.works.length,high.includes(reg)?'Yes':'',high.includes(reg)&&high.length>1?'Yes':'',cell.works.map(x=>x.id).join(' | '),s.direct?'Strict':'With additions',cell.works.filter(extended).length,dateCaption(s),cell.works.filter(approximate).length]
 }))
 download('Culture-Atlas-Timeline.csv',[header,...lines])
}
// One cell per field and time interval. The pool before the merit filter
// is kept so that a single represented region is never declared a winner.
const palette={
 'Europa':['EUR','#245655'],'Nordafrika':['NAF','#945616'],'Afrika südlich der Sahara':['SSA','#903e68'],
 'West- & Zentralasien':['WCA','#6a5296'],'Südasien':['SAS','#8f421f'],'Ostasien':['EAS','#a63228'],'Südostasien':['SEA','#526823'],
 'Nordamerika':['NAM','#23658a'],'Mittelamerika & Karibik':['CAC','#6d522e'],'Südamerika':['SAM','#4556a3'],'Ozeanien':['OCE','#006c79'],'Antarktis':['ANT','#40758d'],'Antarctica':['ANT','#40758d']
}
function distribution(d,k){
 const pool=d.scope.filter(x=>x.g===k),hits=d.hits.filter(x=>x.g===k)
 const totals=new Map()
 for(const x of pool){
  const reg=areaOf(x)
  if(!totals.has(reg))totals.set(reg,{reg,all:0,n:0})
  totals.get(reg).all++
 }
 for(const x of hits)totals.get(areaOf(x)).n++
 const rows=[...totals.values()].sort((a,b)=>b.n-a.n||tr(a.reg).localeCompare(tr(b.reg),'en'))
 const best=rows[0]?.n||0
 const top=best&&rows.length>1?rows.filter(v=>v.n===best):[]
 return {t:d.t,k,rows,best,pool,hits,top}
}
function highlights(grid,s){
 return subjects(s).map(k=>({k,cells:grid.slots.map(slot=>distribution(slot,k))}))
}
const conclusion=d=>!d.rows.length?'No works in collection':!d.best?'No matches for selected criterion':!d.top.length?'Only one region in collection':d.top.length>1?'Tie':'Most entries'
function shortReading(d,s){
 const start=cat[d.k].label+' · '+period(d.t)+' · '
 const title=conclusion(d)+' · '
 const report=d.rows.map(r=>tr(r.reg)+' '+fmt(r.n)+(s.peak?' of '+fmt(r.all):'')).join(', ')
 return start+title+report
}
function exportHighlights(grid,s){
 const header=['From','To','Field','Selection','Date ranges','Regional attribution','Comparison','Regions in collection','Works in collection','Works in selection','Regions with highest count','Highest count per region','Count per region (selected of total)','Selected work IDs','Work IDs in collection','Date filter','Of which approximate']
 const lines=highlights(grid,s).flatMap(({k,cells})=>cells.map(d=>[
  yr(d.t.a),yr(d.t.b),cat[k].label,s.peak?criterionName(s.criterion):'All works',s.loose?'Include overlaps':'Within period',s.direct?'Strict':'With additions',conclusion(d),
  d.rows.length,d.pool.length,d.hits.length,d.top.map(r=>tr(r.reg)).join(' | '),d.top.length?d.best:'',
  d.rows.map(r=>tr(r.reg)+' '+r.n+' of '+r.all).join(' | '),d.hits.map(x=>x.id).join(' | '),d.pool.map(x=>x.id).join(' | '),dateCaption(s),d.hits.filter(approximate).length]))
 download('Culture-Atlas-Shifting-Centres.csv',[header,...lines])
}
function drawHighlights(grid,s,register,table,legend,reading,words){
 const rows=highlights(grid,s),cells=rows.flatMap(r=>r.cells),rated=cells.filter(d=>d.top.length)
 const comparable=rated.length,shared=rated.filter(d=>d.top.length>1).length
 const solo=cells.filter(d=>d.rows.length===1&&d.best).length
 const relevant=new Set(cells.flatMap(d=>d.rows.map(c=>c.reg)))
 const badges=Object.entries(palette).filter(([reg])=>relevant.has(reg)).map(([reg,[code,color]])=>`<span><b style="--area:${color}">${code}</b>${esc(displayReg(reg))}</span>`).join('')
 const lead=s.peak?'confirmed works':'works'
 const leadCount=s.peak?'number of confirmed works':'number of works'
 const note=`Each cell shows the ${leadCount} in a field and period. The number beside the code applies to that region. ${s.loose?'Dates may fall into several periods.':'The entire date range must fit within a single period.'}${s.direct?' Additional regions are hidden.':''} Click a cell to see the individual works and their distribution across all represented regions. Counts also depend on how much evidence survives.`
 const sentence=comparable?`In <strong>${comparable===1?'one cell':fmt(comparable)+' cells'}</strong> there are matches and at least two regions in the collection.${shared?' In '+(shared===1?'one':fmt(shared))+' of these, several regions tie.':''}`:solo?'Only one region is represented in each cell with matches.':cells.some(d=>d.pool.length)?'No confirmed works in these periods meet the selected criterion.':'No works in these periods have a regional attribution.'
 reading.innerHTML=`${sentence} <span>${grid.slots.length} periods of ${words}.</span>`
 legend.innerHTML=`<div class="area-legend">${badges}</div>
  <div class="lead-legend"><span><i class="lead-sample"></i> Most ${lead}</span><span><i class="lead-sample pale"></i> Single entry</span><span><i class="lead-sample even">=</i> Tie</span><span><i class="lead-sample alone"></i> Only one region represented</span>${s.peak?'<span>· &nbsp; No confirmed work</span>':''}<span>– &nbsp; No works in collection</span></div>`
 $('#land-note').textContent=note
 table.setAttribute('aria-label','Regions with the most entries by field and period')
 function cell(d,i,j){
  if(!d.pool.length)return '<td class="absent">–</td>'
  const one=d.rows[0],refs=d.top.length?d.top:[one]
  const [code,colour]=palette[one.reg]
  const tied=refs.length>1,empty=!d.best,alone=!d.top.length
  const cls=empty?'empty':alone?'alone':tied?'even':d.best===1?'pale':'strong'
  const title=empty?'·':tied?'= '+refs.length:code
  const score=empty?'':fmt(d.best)+(tied?' each':'')
  const hint=shortReading(d,s)
  return `<td><button class="focus-cell ${cls}" style="--area:${colour}" aria-label="${esc(hint)}" title="${esc(hint)}" ${register('lead'+i+'-'+j,cat[d.k].label,empty?d.pool:d.hits,d.t,d)}>
   <span>${title}</span>${score?`<small>${score}</small>`:''}</button></td>`
 }
 return rows.map(({k,cells},i)=>`<tr><th scope="row"><button title="Timeline for ${esc(cat[k].label)}" data-subject="${k}" style="--cat:${cat[k].color}">${icon(cat[k].icon,16)}${esc(shortCat(k))}</button></th>${cells.map((d,j)=>cell(d,i,j)).join('')}</tr>`).join('')
}
function summaryPanel(d,view,switchTo,showAll){
 const status=conclusion(d)
 const scope=view.peak?'Global highlights':'Works'
 const high=d.top.map(r=>r.reg)
 const chart=d.rows.map(({reg,all,n})=>{
  const [code,color]=palette[reg]
  return `<li class="${high.includes(reg)?'first-place':''}" style="--area:${color}">
   <span><b>${code}</b> ${esc(displayReg(reg))}</span><span class="rank-line"><i style="width:${100*n/Math.max(1,d.best)}%"></i></span>
   <span>${fmt(n)}${view.peak?' <small>of '+fmt(all)+'</small>':''}</span></li>`
 }).join('')
 return `<section class="summary-choice"><h3>${status}${high.length?' · '+esc(high.map(displayReg).join(', ')):''}</h3>
   <p>${view.peak?count(d.pool.length)+' · including '+fmt(d.hits.length)+' confirmed':count(d.pool.length)} · ${fmt(d.rows.length)} ${d.rows.length===1?'Region':'regions'} in collection</p>
   <ul aria-label="${scope} by region">${chart}</ul>
   ${view.peak&&d.hits.length&&d.hits.length!==d.pool.length?`<button class="under" data-moreproof="${switchTo}">${showAll?'Confirmed works only ('+fmt(d.hits.length)+')':'View full collection ('+fmt(d.pool.length)+')'}${icon('switch-horizontal',16)}</button>`:''}
   </section>`
}

function drawPeriods(grid,s,register,table,legend,reading){
 const {groups,slots}=grid
 const start=slots[0].t,last=slots.at(-1).t
 const w=start.b-start.a+1
 const partial=last.b-last.a+1!==w
 const chosen=slots.findIndex(d=>d.t.a===s.a&&d.t.b===s.b)
 const distinct=new Set(slots.flatMap(d=>d.hits.map(x=>x.id))).size
 const n=slots.filter(d=>d.hits.length).length
 const haveTies=slots.filter(d=>d.high.length>1).length
 const words=w===1?'one year each':fmt(w)+' years each'
 const summary=s.peak?'confirmed works':'works'
 $('#land-period').textContent=span(yr(start.a),yr(last.b))+' · '+(s.peak?criterionName(s.criterion):'All works')+' · '+titleFor(s)
 $('#land-save').disabled=!groups.length
 reading.innerHTML=`<strong>${slots.length} periods</strong> of ${words}${partial?' (last period '+fmt(last.b-last.a+1)+' years)':''}. ${n?fmt(n)+' have matching entries'+(haveTies?', with '+haveTies+' ties for the highest count':'')+'.':'No matches for this period.'} ${s.loose?'Overlapping dates may appear in several columns.':'The entire date range must fit within a single period.'}`
 $('#land-note').textContent='Each column compares regions in one period. Totals below the table count '+summary+' per period. '+(s.peak?'The “Collection” row counts reviewed entries matching the region and dates. ':'')+'The timeline includes '+fmt(distinct)+' distinct works in this selection. Surviving evidence varies by region.'+(s.dating==='alle'||s.dating==='innen'?'':' The selected time reference also applies here.')
 legend.innerHTML=`<span><i class="lead-block"></i> Highest count in period</span>${s.peak?'<span>· &nbsp; No confirmed work</span>':''}<span>– &nbsp; No works in collection</span><span>Highest counts shown for two or more regions</span><span>Click years for the map and counts for works</span>`
 table.setAttribute('aria-label','Works by region and period')
 table.classList.remove('all-comparison')
 if(!groups.length){table.innerHTML='';return}
 function head({t},i){
  const first=yr(t.a),last=yr(t.b)
  const label=first===last?year(first):Math.sign(first)===Math.sign(last)?Math.abs(first)+'<br>'+Math.abs(last):year(first)+'<br>'+year(last,true)
  const name=period(t)+' on map'
  return `<th scope="col" class="epoch-head${i===chosen?' current-period':''}"><button data-window="${t.a},${t.b}" title="${esc(name)}" aria-label="${esc(name)}" ${i===chosen?'aria-current="true"':''}>${label}</button></th>`
 }
 function cell(r,i,c,j){
  const {t,max,high}=slots[j]
  const n=c.works.length
  const name=period(t)+' · '+tr(r.reg)+' · '+fmt(n)+(s.peak?' of '+fmt(c.count):'')+(high.includes(r.reg)?high.length>1?' · Joint highest count':' · Highest count':'')
  if(!n)return `<td class="absent" title="${esc(name)}" aria-label="${esc(name)}">${c.count?'·':'–'}</td>`
  return `<td><button class="heat${high.includes(r.reg)?' best':''}" style="--strength:${Math.round(11+45*n/max)}%" title="${esc(name)}" aria-label="${esc(name)}" ${register('epoch'+i+'-'+j,tr(r.reg),c.works,t)}>${fmt(n)}</button></td>`
 }
 const epochs=[]
 for(const {t}of slots){
  const era=t.b<=0?'BCE':t.a>0?'CE':'Jahreswechsel'
  if(epochs.at(-1)?.era!==era)epochs.push({era,size:0})
  epochs.at(-1).size++
 }
 const years=epochs.map(d=>`<th class="era" scope="colgroup" colspan="${d.size}">${d.era==='Jahreswechsel'?'':d.era}</th>`).join('')
 const body=s.shifts?drawHighlights(grid,s,register,table,legend,reading,words+(partial?' (last period '+fmt(last.b-last.a+1)+' years)':'')):groups.map((r,i)=>`<tr><th scope="row">${esc(tr(r.reg))}</th>${r.cells.map((c,j)=>cell(r,i,c,j)).join('')}</tr>`).join('')
 const foot=slots.map(({t,hits},i)=>`<td>${hits.length?`<button class="read-works" title="${period(t)} · ${count(hits.length)}" ${register('epoch-total-'+i,'All regions',hits,t)}>${fmt(hits.length)}</button>`:'–'}</td>`).join('')
 const key=[slots.length,start.a,w,chosen,s.shifts].join('/')
 const center=key!==table.dataset.active
 table.dataset.active=key
 table.innerHTML=`<table class="epoch-table${s.shifts?' shifts':''}" style="--columns:${slots.length}"><thead><tr><th scope="col" rowspan="2">${s.shifts?'Field':'Region'}</th>${years}</tr><tr>${slots.map(head).join('')}</tr></thead>
  <tbody>${body}</tbody><tfoot><tr><th scope="row">${s.peak?'Global highlights':'Works'}</th>${foot}</tr>${s.peak?`<tr><th scope="row">Collection</th>${slots.map(d=>'<td>'+fmt(d.scope.length)+'</td>').join('')}</tr>`:''}</tfoot></table>`
 if(center){
  const periodCell=table.querySelector('.current-period')
  if(periodCell)table.scrollLeft+=periodCell.getBoundingClientRect().left-table.getBoundingClientRect().left-table.clientWidth*.55
  else table.scrollLeft=0
 }
}

export function geographyPanel(s,entries,review,ops){
 const list=$('#members'),explain=$('#standards'),land=$('#landscape')
 const all=$('#mode-all'),peak=$('#mode-peak'),pick=$('#criterion'),strict=$('#limits'),example=$('#example')
 const scope=$('#regions'),card=$('#feature'),more=$('#broader'),info=$('#r-summary'),bars=$('#r-bars'),message=$('#r-caveat')
 const reading=$('#land-reading'),table=$('#land-table'),legend=$('#land-scale')
 const dictionary=new Map()
 let matrix=[],keys=[],sorted='',restoreFilter=null,openRows=[],grid
 const evidence=$('#include-area'),circa=$('#include-circa')
 function changeCirca(){
  if(!['alle','innen','ohne','innen-ohne'].includes(s.dating)||measure())return
  const tight=bounded(s)
  s.dating=noCirca(s)?(tight?'innen':'alle'):(tight?'innen-ohne':'ohne')
  if(restoreFilter&&restoreFilter.topic===s.topic&&['alle','ohne'].includes(restoreFilter.date))restoreFilter.date=noCirca(s)?'ohne':'alle'
  if(list.open)list.close()
  ops.fields();ops.changed()
 }
 circa.onchange=changeCirca
 evidence.onchange=()=>{s.direct=!evidence.checked;ops.changed()}
 const fields=$('#land-field'),duration=$('#land-preset'),epochs=$('#by-epoch'),breakdown=$('#by-field')
 fields.innerHTML='<option value="">All fields</option><option hidden value="multi">Multiple fields</option>'+categories.map(k=>`<option value="${k}">${esc(cat[k].label)}</option>`).join('')
 fields.onchange=()=>{
  s.g.clear();if(categories.includes(fields.value))s.g.add(fields.value)
  ops.changed()
 }
 const shifts=$('#by-shift')
 const toggleEpochs=(yes,mixed=false)=>{
  ops.stop();s.shifts=mixed
  s.periods=yes?s.periods||'auto':''
  ops.update()
 }
 breakdown.onclick=()=>toggleEpochs(false)
 epochs.onclick=()=>toggleEpochs(true)
 shifts.onclick=()=>toggleEpochs(true,true)
 duration.onchange=()=>{ops.stop();s.periods=duration.value;ops.update()}
 const measure=()=>s.topic.startsWith('messung-')
 const limited=()=>s.geoKind==='regional'&&(bounded(s)||measure())
 function changeMode(yes){
  s.peak=yes
  if(!yes&&!s.areas){s.loose=false;s.direct=false}
  ops.changed()
 }
 $('#areas-mode').onclick=()=>{ops.stop();s.areas=true;ops.update()}
 $('#points-mode').onclick=()=>{ops.stop();s.areas=false;if(!s.peak){s.loose=false;s.direct=false;ops.changed()}else ops.update()}
 all.onclick=()=>changeMode(false)
 peak.onclick=()=>changeMode(true)
 pick.onchange=()=>{s.criterion=pick.value;changeMode(true)}
 example.onclick=()=>ops.example()
 strict.onclick=()=>{
  if(limited()){
   const old=restoreFilter?.topic===s.topic?restoreFilter:null
   s.geoKind=old?.geo||'alle';s.dating=old?.date||(noCirca(s)?'ohne':'alle')
   restoreFilter=null
  }else{
   restoreFilter={geo:s.geoKind,date:s.dating,topic:s.topic}
   s.geoKind='regional';s.dating=measure()?'alle':noCirca(s)?'innen-ohne':'innen'
  }
  s.loose=false
  ops.fields();ops.changed()
 }
 const scrollToTable=(yes,mixed=false)=>{
  toggleEpochs(yes,mixed)
  $('#land-title').focus({preventScroll:true})
  land.scrollIntoView({block:'start'})
 }
 $('#r-map').onclick=()=>$('#selection').scrollIntoView({block:'start'})
 $('#r-more').onclick=()=>scrollToTable(false)
 $('#r-epochs').onclick=()=>scrollToTable(true)
 $('#r-shift').onclick=()=>scrollToTable(true,true)
 function widen(){if(!bounded(s)&&!measure()){ops.stop();s.loose=!s.loose;ops.update()}}
 more.onclick=widen
 function register(q,title,rows,view=s,comparison=null){
  dictionary.set(q,{title,rows,view,comparison})
  return 'data-gather="'+esc(q)+'"'
 }
 function openResults(id,showAll=false){
  ops.stop()
  const record=dictionary.get(id)
  if(!record?.rows.length)return
  const {view,comparison:d}=record
  const pool=showAll&&d?d.pool:record.rows
  const rank=new Map(d?.rows.map((r,i)=>[r.reg,i])||[])
  const works=pool.slice().sort((a,b)=>(d?rank.get(areaOf(a))-rank.get(areaOf(b)):0)||Number(within(b,view))-Number(within(a,view))||a.from-b.from||a.to-b.to)
  openRows=works
  list.innerHTML=`<div class="modal-head"><div><p class="kicker">${count(works.length)} · ${showPeriod(view)}</p><h2 id="members-title">${esc(record.title)}</h2></div>${closeMarkup}</div>
   ${view!==s?`<button class="under period-jump" data-window="${view.a},${view.b}" data-field="${d?.k||''}">${d?esc(cat[d.k].label)+' · ':''}${showPeriod(view)} on map${icon('arrow-right',16)}</button>`:''}
   ${id==='circa'&&!circa.parentElement.hidden?`<button class="under period-jump" data-toggle-circa>Open view without approximate dates${icon('arrow-right',16)}</button>`:''}
   ${d?summaryPanel(d,view,id,showAll):''}
   <div class="works-list">${works.map(x=>`<button type="button" data-open="${x.id}">${art(x)}
    <span><span class="member-year">${d?esc(tr(areaOf(x)))+' · ':''}${date(x)}${x.event?' · '+esc(tr(x.event)):''} · ${x.level.areaReason?esc(tr(x.where))+' · ':''}${esc(point(x))}</span>
     <b>${esc(x.title)}</b>${badge(x,true)}
     <span class="why">${esc(statement(x,review.get(x)))}</span>
     <small>${esc(writing(x,view))}${broadInfo(x)?' · '+esc(broadInfo(x)):''}</small>
     ${x.level.areaReason?`<small class="where-reason">${esc(x.level.areaReason)}</small>`:''}</span>${icon('chevron-right',17)}</button>`).join('')}</div>`
  if(!list.open)list.showModal()
  list.scrollTop=0
 }
 function showStandards(){
  ops.stop()
  if(!explain.childElementCount)explain.innerHTML=`<div class="modal-head"><div><p class="kicker">Culture Atlas · Criteria</p><h2 id="standards-title">What was possible at the time?</h2></div>${closeMarkup}</div><div class="how"><h3>Global highlights</h3>${strictIntro(entries)}<h3>Collection and counting</h3>${standards(entries)}<a class="under" data-nav="quellen" href="?ansicht=quellen">All sources and methods${icon('arrow-right',16)}</a></div>`
  explain.showModal();explain.scrollTop=0
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest('button,a')
  if(!target||e.metaKey||e.ctrlKey||e.shiftKey)return
  if('criteria' in target.dataset)showStandards()
  if(target.dataset.window){
   if(list.open)list.close()
   const [a,b]=target.dataset.window.split(',').map(Number)
   ops.range(a,b,target.dataset.field)
  }
  if('widen' in target.dataset)widen()
  if('toggleCirca' in target.dataset)changeCirca()
  if(target.dataset.gather)openResults(target.dataset.gather)
  if(target.dataset.moreproof){
   const key=target.dataset.moreproof,d=dictionary.get(key)?.comparison
   if(!d)return
   openResults(key,openRows.length!==d.pool.length)
   list.querySelector('[data-moreproof]')?.focus({preventScroll:true})
  }
  if(target.dataset.subject){
   s.g=new Set([target.dataset.subject]);s.shifts=false;ops.changed()
   $('#land-title').focus({preventScroll:true});land.scrollIntoView({block:'start'})
  }
  if(target.dataset.column){
   ops.stop()
   const f=target.dataset.column
   sorted=f===sorted?'':f
   ops.update()
   table.querySelector('[data-column="'+f+'"]')?.focus({preventScroll:true})
  }
  if(explain.open&&target.dataset.nav)explain.close()
 })
 bars.addEventListener('pointerover',e=>ops.highlight(e.target.closest('[data-area]')?.dataset.area))
 bars.addEventListener('pointerleave',()=>ops.highlight())
 bars.addEventListener('focusin',e=>ops.highlight(e.target.closest('[data-area]')?.dataset.area))
 bars.addEventListener('focusout',()=>ops.highlight())
 const strictNote=$('#strict-note')
 function drawStrict(){
  strictNote.hidden=!s.peak
  if(strictNote.childElementCount)return
  strictNote.classList.toggle('failed',!verdicts.ready)
  strictNote.innerHTML=verdicts.ready?'<p><strong data-peer-count></strong> Several works can share the lead. A comparable achievement counts even when another work came first.'+(verdicts.missing?' Missing decisions · '+fmt(verdicts.missing):'')+'</p><button data-criteria>How we reviewed</button><button data-former>Earlier selection</button>'
   :'<p role="alert"><b>Global highlights are currently unavailable.</b> The decisions from the strict review could not be loaded. The earlier selection is not a substitute.</p><button data-reload>Reload</button><button data-former>Earlier selection</button>'
  const again=strictNote.querySelector('[data-reload]')
  if(again)again.onclick=()=>location.reload()
  strictNote.querySelector('[data-former]').onclick=()=>{
   if(!verdicts.ready){const source=$('#source');source.value='spitze31';source.dispatchEvent(new Event('change'));return}
   s.criterion=s.criterion==='stand50'?'alle':'stand50'
   if(['neu51','industrie51','verkehr51','medizin51','kommunikation51','forschung51','neu50','maschinen50','strom50','bau50','wissen50','film50','kunst50','neu49','frueh49','modern49','pruefung49','bauen49','wissen49','kunst49','bauwerk49','forschung49','formen49','ideen49','neu48','kern48','maschinen48','strom48','stoffe48','medizin48','verkehr48','neu47','frueh47','modern47','neu46','gruppe45','runde45','ab45','gruppe44','runde44','ab44','gruppe43','runde43','gruppe42','pruefliste42'].includes(s.source)){
    s.source='alle'
    $('#source').value='alle'
   }
   changeMode(true)
  }
 }
 function setOptions(pool,picked){
  marked(all,!s.peak);marked(peak,s.peak)
  all.querySelector('b').textContent=fmt(pool.length)
  peak.querySelector('b').textContent=verdicts.ready?fmt(picked.length):'–'
  drawStrict()
  const subtotal=strictNote.querySelector('[data-peer-count]')
  const previous=strictNote.querySelector('[data-former]')
  if(previous&&verdicts.ready)previous.textContent=s.criterion==='stand50'?'Full leading group':'Previous selection'
  if(subtotal)subtotal.textContent=fmt(picked.filter(x=>x.set==='neu51'&&x.level.peak).length)+' new to the leading group.'
  const added=pool.reduce((a,x)=>a+Number(!!x.level.add30),0)
  const total=pool.reduce((a,x)=>a+Number(!!x.level.peak),0)
  for(const [key,name,n] of [['alle','All confirmed works',total],['bisher','Earlier core selection',total-added-pool.filter(x=>x.level.axis37).length],['neu','Earlier expansion',added]]){
   const opt=pick.querySelector('option[value="'+key+'"]'),title=name+' · '+fmt(n)
   if(opt.textContent!==title)opt.textContent=title
  }
  for(const [key,name] of Object.entries(newCriteria))pick.querySelector('option[value='+key+']').textContent=name+' · '+fmt(pool.filter(x=>qualifies(x,{criterion:key})).length)
  pick.value=s.criterion
  pick.closest('.field').classList.toggle('has-choice',s.criterion!=='alle')
  marked(example,s.a===950&&s.b===1049)
  marked(strict,limited())
  strict.title=limited()?'Clear time and location filters':'Only regionally attributed works dated entirely within the period'
  strict.setAttribute('aria-label',strict.title)
  document.body.classList.toggle('atlas-peaks',s.peak)
  marked($('#areas-mode'),s.areas);marked($('#points-mode'),!s.areas)
  scope.hidden=!s.areas;card.hidden=s.areas
  land.hidden=(!s.areas&&!s.peak)||s.tab!=='karte'
  $('#r-name').textContent=s.peak?'Global highlights by region':'Works by region'
 }
 function strictReading(){
  if(!verdicts.ready)reading.textContent='The decisions from the strict review have not loaded, so global highlights cannot be analysed.'

 }
 function refresh(pool,shortlist,skipTable,source){
  const picked=s.peak?shortlist:pool
  setOptions(pool,shortlist)
  if(land.hidden){dictionary.clear();return}
  // When the comparison is visible the active window and the grid must agree, even during playback.
  if(skipTable&&land.getBoundingClientRect().top<innerHeight)skipTable=false
  const allRegion=pool.filter(x=>eligible(x,s)&&(!s.peak||!!x.level.global32)),local=picked.filter(x=>eligible(x,s)),core=local.filter(x=>within(x,s))
  const extra=local.filter(x=>!within(x,s)),context=picked.filter(x=>!eligible(x))
  const supplemental=picked.filter(extended)
  const partial=extra.length
  const allowed=x=>s.loose||within(x,s)
  const ranked=regionOrder(local,allowed,allRegion)
  const counted=s.loose?local:core
  const rounded=counted.filter(approximate)
  const placeRows=ranked.filter(r=>r.works.length)
  const show=rows=>s.loose?rows:rows.filter(allowed)
  const high=Math.max(1,...placeRows.map(r=>r.works.length))
  const comparable=ranked.filter(r=>r.total.some(allowed)).length>1
  const chosen=comparable?ranked[0]?.n||0:0
  if(s.areas)ops.pins(placeRows,chosen)
  if(!skipTable)dictionary.clear()
  $('#r-time').textContent=showPeriod(s)
  info.innerHTML=`<div>${core.length?`<button ${register('full','Within period',core)}><b>${fmt(core.length)}</b> within period</button>`:'<span><b>0</b> within period</span>'}
   ${partial?`<button ${register('extra','Date range overlaps the period',extra)} class="r-extra"><b>+${fmt(partial)}</b> overlapping</button>`:''}</div>`
  bars.innerHTML=placeRows.map(({reg,works,n},i)=>{
   const main=works.filter(x=>within(x,s)).length,plus=works.length-main
   const label=tr(reg)+' · '+count(main)+' within period'+(plus?', '+fmt(plus)+' overlapping':'')
   return `<button type="button" data-area="${esc(reg)}" ${register('r'+i,tr(reg),works)} title="${esc(label)}" aria-label="${esc(label)}" class="r-line${n===chosen&&n>0?' highest':''}">
     <span>${esc(displayReg(reg))}</span><span class="r-track"><i style="width:${100*main/high}%"></i>${plus?`<i class="extension" style="width:${100*plus/high}%"></i>`:''}</span>
     <span class="r-fig">${s.loose?fmt(works.length):main?fmt(main):''}${plus&&!s.loose?'<small>+'+fmt(plus)+'</small>':''}</span></button>`
  }).join('')||`<div class="r-empty">${picked.length?'The visible works lack identifiable places of origin or areas of activity.':s.peak&&pool.length&&!pool.some(assessed)?'No work in this selection has a full assessment.':s.peak?(verdicts.ready?'No confirmed works in this selection.':'The decisions from the strict review have not loaded.'):'No works in this selection.'}</div>`
  bars.style.setProperty('--rows',Math.max(1,placeRows.length))
  scope.classList.toggle('many-bars',placeRows.length>8)
  message.innerHTML=`${partial?`<button data-widen aria-pressed="${s.loose}">${s.loose?'Within period only':'Include overlaps'}</button>`:''}
   ${noCirca(s)?'<button data-toggle-circa>Show approximate dates</button>':rounded.length?`<button ${register('circa','Approximate dates',rounded)}>${fmt(rounded.length)} ${rounded.length===1?'approximate date':'approximate dates'}</button>`:''}
   ${supplemental.length?`<button ${register('extended','Additional regions',supplemental)}>${fmt(supplemental.length)} ${supplemental.length===1?'addition':'additions'}${s.direct?' hidden':''}</button>`:''}
   ${context.length?`<button ${register('context','Other location links',context)}>${fmt(context.length)} ${context.length===1?'other location link':'other location links'}</button>`:''}
   <p>${!comparable&&counted.length?'Only one region in this comparison. ':''}${!counted.length&&partial?'Only overlapping dates in this selection. ':''}Counts reflect entries in the atlas${s.peak?', not a ranking of cultures':''}. Surviving evidence varies by region.</p>`
  if(skipTable)return
  circa.checked=!noCirca(s)
  circa.parentElement.hidden=measure()||!['alle','innen','ohne','innen-ohne'].includes(s.dating)||(!noCirca(s)&&!source.some(approximate))
  evidence.checked=!s.direct
  evidence.parentElement.hidden=!s.direct&&!source.some(extended)
  fields.value=s.g.size===0?'':s.g.size===1?[...s.g][0]:'multi'
  marked(epochs,!!s.periods&&!s.shifts);marked(shifts,s.shifts);marked(breakdown,!s.periods)
  $('#land-length').hidden=!s.periods
  $('#land-title').textContent=s.shifts?'Shifting centres':s.periods?'Regions over time':'Regions and fields'
  table.classList.toggle('period-history',!!s.periods)
  more.hidden=bounded(s)||measure()||(!partial&&!s.loose&&!s.periods)
  more.textContent=s.loose?'Within period only':'Include overlaps'
  marked(more,s.loose)
  if(s.periods){
   duration.value=s.periods
   grid=evolution(source,s)
   drawPeriods(grid,s,register,table,legend,reading)
   if(s.peak)strictReading()
   return
  }
  if(table.dataset.active){table.removeAttribute('data-active');table.scrollLeft=0}
  const groups=subjects(s)
  if(!groups.includes(sorted))sorted=''
  keys=groups
  const allCounted=show(allRegion)
  const summary=ranked.filter(r=>r.total.length>0).map(r=>{
   const cover=show(r.total)
   const cells=groups.map(k=>({k,rows:r.core.filter(x=>x.g===k),total:cover.filter(x=>x.g===k).length}))
   return {...r,cover,cells}
  })
  matrix=summary
  $('#land-period').textContent=showPeriod(s)+' · '+(s.peak?criterionName(s.criterion):'All works')+(s.g.size?' · '+titleFor(s):'')
  $('#land-save').disabled=!summary.length
  const inPeriod=s.loose?'including overlapping dates':'dated entirely within the period'
  const head=s.peak?`<strong>${fmt(counted.length)} of ${fmt(allCounted.length)}</strong> ${allCounted.length===1?'regionally attributed work':'regionally attributed works'} ${inPeriod} ${counted.length===1?'is':'are'} confirmed as global highlights.`:`<strong>${count(counted.length)}</strong> with regional attribution ${inPeriod}.`
  reading.innerHTML=allCounted.length?head:'No works match both the regional and time filters.'
  const omitted=show(picked.filter(x=>!eligible(x,s))).length
  if(omitted)reading.innerHTML+=' Excluded by the regional criteria · '+fmt(omitted)+'. A findspot or printing location alone cannot establish where a work was created.'
  if(chosen&&summary.length>1){
   const top=summary.filter(r=>r.n===chosen)
   if(top.length<=3){
    const names=top.map(r=>esc(tr(r.reg)))
    const label=names.length===1?names[0]:names.slice(0,-1).join(', ')+' and '+names.at(-1)
    reading.innerHTML+=` <strong>${label}</strong> ${top.length===1?'has':'have'} the most entries (${fmt(chosen)}${top.length>1?' each':''}).`
   }else reading.innerHTML+=' A total of '+fmt(top.length)+' regions share the highest count.'
  }
  if(!measure()&&['alle','ohne','innen','innen-ohne'].includes(s.dating))reading.innerHTML+=sensitivity(allRegion,local,s,register)
  $('#land-note').textContent=s.peak?'Each entry counts once. “Collection” counts reviewed entries matching the region and dates before the strict selection is applied. Differences in collecting priorities and broad date ranges affect the figures. A gap means that the atlas has no evidence here.':'Each entry counts once in its main field. Empty cells indicate gaps in the selection. Surviving evidence varies by region.'
  if(s.peak)strictReading()
  if(!summary.length){
   table.innerHTML='';legend.innerHTML='';return
  }
  const maxima=groups.map((_,j)=>Math.max(0,...summary.map(r=>r.cells[j].rows.length)))
  const contest=groups.map((_,j)=>summary.filter(r=>r.cells[j].total>0).length>1)
  const totalRows=groups.map((k,j)=>summary.flatMap(r=>r.cells[j].rows))
  if(sorted){
   const col=groups.indexOf(sorted)
   matrix.sort((a,b)=>b.cells[col].rows.length-a.cells[col].rows.length||b.n-a.n||tr(a.reg).localeCompare(tr(b.reg),'en'))
  }
  legend.innerHTML=`<span><i class="ramp"></i> Low to high per column</span><span><i class="outline"></i> Highest count in field</span>${s.peak?'<span><b>·</b> No confirmed work</span>':''}<span>– &nbsp; No works in collection</span><span>Highest counts shown for two or more regions</span><span>Click a count to view works</span>`
  function cell(r,i,c,j){
   const n=c.rows.length,k=c.k
   const what=esc(tr(r.reg)+' · '+cat[k].label)
   const hint=what+' · '+fmt(n)+' of '+fmt(c.total)+(contest[j]&&n&&n===maxima[j]?' · Highest count':c.total&&!contest[j]?' · Only one region represented':'')
   if(!n)return `<td class="absent" title="${hint}" aria-label="${hint}">${c.total?'·':'–'}</td>`
   const tone=n/Math.max(1,maxima[j])
   const style=`--strength:${Math.round(9+48*Math.sqrt(tone))}%`
   return `<td><button class="heat${contest[j]&&tone===1?' best':''}" style="${style}" aria-label="${hint}" title="${hint}" ${register('c'+i+'-'+j,tr(r.reg)+' · '+cat[k].label,c.rows)}>${fmt(n)}</button></td>`
  }
  function chooseRows(id,title,rows){
   if(!rows.length)return '–'
   return `<button class="read-works" title="${esc(title)} · Open works" aria-label="${esc(title)} · ${count(rows.length)}" ${register(id,title,rows)}>${fmt(rows.length)}</button>`
  }
  table.classList.toggle('all-comparison',!s.peak)
  table.setAttribute('aria-label',s.peak?'Confirmed works by field and region':'Works by field and region')
  table.innerHTML=`<table><thead><tr><th scope="col">Region</th><th scope="col" title="${s.peak?'Reviewed entries':'All works compared'}">Collection</th><th scope="col">${s.peak?'Global highlights':'Works'}</th>
    ${groups.map(k=>`<th scope="col" class="col" ${sorted===k?'aria-sort="descending"':''}><button data-column="${k}" title="Sort by ${esc(cat[k].label)}" aria-label="Sort by ${esc(cat[k].label)}" style="--cat:${cat[k].color}">${icon(cat[k].icon,16)}<span>${shortCat(k)}</span></button></th>`).join('')}</tr></thead>
   <tbody>${summary.map((r,i)=>`<tr><th scope="row">${esc(tr(r.reg))}</th><td>${fmt(r.cover.length)}</td><td>${chooseRows('t'+i,tr(r.reg),r.core)}</td>${r.cells.map((c,j)=>cell(r,i,c,j)).join('')}</tr>`).join('')}</tbody>
   <tfoot><tr><th scope="row">Total</th><td>${fmt(allCounted.length)}</td><td>${chooseRows('sum','All regions',counted)}</td>${totalRows.map((rows,i)=>`<td>${chooseRows('all-'+i,cat[groups[i]].label,rows)}</td>`).join('')}</tr></tfoot></table>`
 }
 $('#land-save').onclick=()=>{
  ops.stop()
  if(s.shifts){exportHighlights(grid,s);return}
  if(s.periods){exportPeriods(grid,s);return}
  const header=['From','To','Criterion','Date ranges','Region',...(s.peak?['Collection','Global highlights']:['Works']),...keys.map(k=>cat[k].label),'Regional attribution','Of which additional','Date filter','Of which approximate']
  const lines=matrix.map(r=>[yr(s.a),yr(s.b),s.peak?criterionName(s.criterion):'All works',s.loose?'Include overlaps':'Within period',tr(r.reg),...(s.peak?[r.cover.length]:[]),r.n,...r.cells.map(c=>c.total?c.rows.length:''),s.direct?'Strict':'With additions',r.core.filter(extended).length,dateCaption(s),r.core.filter(approximate).length])
  download('Culture-Atlas-Regions.csv',[header,...lines])
 }
 return {refresh,openGroup:()=>list.open?openRows:null}
}