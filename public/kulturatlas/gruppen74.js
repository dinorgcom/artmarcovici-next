export const en=document.documentElement.lang==='en',l=+en,t=(d,e)=>en?e:d
export const base='/kulturatlas'+(en?'/en':''),home=base+'/gruppen.html'
export const nice=n=>n.toLocaleString(t('de-DE','en-US')),pick=p=>Array.isArray(p)?p[l]:p
export const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
export const $=x=>document.querySelector(x)
export const axes={
 c:t('Kulturelle Zuordnung','Cultural attribution'),
 m:t('Gemeinschaft oder Werkstatt','Community or workshop'),
 named:t('Urheber und Hersteller','Creators and makers'),
 stand:t('Ergebnis der Nachprüfung','Review outcome'),
 aff:t('Strömung der Urheber','Creators’ movements'),
 h:t('Herrschaft und Dynastie','Polity and dynasty'),
 geo:t('Land des Kartenpunkts','Map country'),
 a:t('Beteiligte im Wortlaut','Credits as recorded'),
 b:t('Katalogbezug der Beteiligten','Contributor affiliation'),
 tag:t('Gruppen im Cleveland-Katalog','Cleveland artist tags'),
 s:t('Stil oder Strömung','Style or movement'),
 l:t('Werksprache','Language of work')}
export const help={
 c:t('Zuordnungen von Werken und Traditionen. Einige bezeichnen eine Epoche oder Kunstlandschaft. Sie geben keine Auskunft über die Abstammung einzelner Menschen.','Attributions to cultural traditions. Some describe a period or school of art. They do not establish an individual’s ancestry.'),
 m:t('Nur ausdrücklich genannte Gemeinschaften, Werkstätten, Firmen, Einrichtungen oder Bautrupps. Diese Namen umfassen auch archäologische Zuschreibungen. Ein heutiger Landesname allein genügt nicht.','Only credited communities, workshops, firms, institutions or building crews, including archaeological attributions. A present-day country alone is insufficient.'),
 named:t('Erfasste Person oder Firma aus der Personenstatistik und der Nachprüfung. Gemeinschaftsarbeiten bleiben als gemeinsame Angabe erhalten. Weitere Mitwirkende und Rollen stehen beim Werk.','Recorded individuals or firms from the creator index and review. Joint credits stay together. See each work for further contributors and roles.'),
 stand:t('Die 14.009 zuvor offenen Werke sind nach Ergebnis gruppiert. Eine neue Kulturzuordnung hat Vorrang, danach eine belegte Gemeinschaft und dann ein erfasster Urheber. Frühere Zuordnungen bilden eine eigene Gruppe.','The 14,009 previously unresolved works are grouped by outcome. A new cultural attribution takes precedence, then a credited group, then a named maker. Previous attributions are shown separately.'),
 aff:t('Eine künstlerische oder intellektuelle Strömung aus dem verknüpften Personeneintrag der Nachprüfung. Sie gilt für die Person. Mehrere Strömungen stehen im Werkdetail.','An artistic or intellectual movement documented for a linked creator in the review. This describes the person. Multiple movements appear in the work details.'),
 h:t('Der politische Rahmen einer belegten Werkphase. Bei Bauten mit vielen Phasen kann eine eindeutige Zuordnung fehlen.','The political setting of a documented phase. Buildings with many phases can lack a single attribution.'),
 geo:t('Heutige Länder der Kartenpunkte. Das können auch Fundorte oder indirekte Bezüge sein.','Present-day countries of map locations. These can be findspots or indirect associations.'),
 a:t('Namen und Rollen aus den Einträgen, einschließlich Auftraggebern, Firmen und unsicheren Zuschreibungen. Gleiche Schreibweisen sind zusammengefasst.','Names and roles as recorded, including patrons, companies and uncertain attributions. Identical credit lines are grouped.'),
 b:t('Originalbezeichnungen aus den Urheberangaben der Museen, einschließlich nationaler und regionaler Bezüge. Sie können auch Firmen betreffen.','Original terms from museum contributor records, including national and regional associations. These may also refer to companies.'),
 tag:t('Ausgewählte Schlagwörter des Cleveland Museum of Art zu Mitwirkenden an Werken vor 1930. Sie gelten nur für diesen Katalog. Sie belegen weder ein gemeinsames Schaffen noch eine persönliche Glaubenspraxis.','Selected Cleveland Museum of Art contributor tags for works before 1930. These catalogue labels establish neither joint authorship nor individual religious practice.'),
 s:t('Ein einzeln benannter Stil oder eine Strömung des verknüpften Werks. Mehrere Angaben bleiben im Detail sichtbar.','One style or movement recorded for the linked work. Multiple attributions remain visible in the details.'),
 l:t('Ein einzeln verzeichneter Sprachbezug des verknüpften Werks. Mehrsprachige Angaben stehen im Detail.','A single recorded language of the linked work. Multilingual records remain visible in detail.')}
const basis={screen:t('Katalogmerkmale und Vergleichsquellen','Catalogue features and comparative evidence'),case:t('Quellenabgleich','Source check'),work:t('Überlieferung des Werks','Work tradition'),building:t('Belegte Architekturtradition','Recorded architectural tradition'),artist:t('Personeneintrag · Wikidata P135','Creator record · Wikidata P135'),match:t('Werkangabe mit verknüpfter Urheberrolle abgeglichen','Work credit matched to a linked creator role'),index:t('Personenstatistik des Atlas','Atlas creator index'),cat:t('Kulturangabe der Sammlung','Collection culture field'),era:t('Datierung und Katalogkontext','Catalogue period and context'),editor:t('Redaktionelle Quellenzuordnung','Editorial attribution from sources'),display:t('Katalogbeschreibung','Catalogue description'),wd:t('Verknüpftes Werk oder Stätte · Wikidata P2596','Linked work or site · Wikidata P2596'),credit:t('Urheberangabe der Sammlung','Museum credit line')}
export const missing=t('Zuordnung offen','Unresolved')
export const getData=async fn=>{const r=await fetch('/kulturatlas/'+fn+(fn==='belege'?'74':'64')+'.json');if(!r.ok)throw Error(r.status);return await r.json()}
export function access(db){
 const {groups,rows}=db, val=(ax,k)=>k==='offen'?missing:pick(groups[ax]?.[k])||'',get=(r,ax)=>val(ax,r.f[ax]),items={}
 function options(ax,all=true){
  if(!items[ax])items[ax]=Object.keys(groups[ax]).sort((a,b)=>val(ax,a).localeCompare(val(ax,b),document.documentElement.lang)).map(k=>'<option value="'+k+'">'+esc(val(ax,k))+'</option>').join('')
  return (all?'<option value="">'+t('Alle Einträge','All entries')+'</option>':'')+(ax==='stand'?'':'<option value="offen">'+missing+'</option>')+items[ax]
 }
 const ok=(a,id)=>(a!=='stand'&&id==='offen')||Object.hasOwn(groups[a]||{},id)
 const match=(row,ax,k)=>!k||(row?.f[ax]||'offen')===k
 function detail(id){
  const r=rows[id];if(!r)return ''
  const li=(key,v)=>v?'<div><dt>'+esc(key)+'</dt><dd>'+v+'</dd></div>':''
  const txt=(k,v)=>li(k,esc(pick(v)))
  function facet(ax,required=false){
   const code=r.f[ax]
   if(!code)return required?txt(axes[ax],missing):''
   let tag=ax==='c'?basis[r.ec]:ax==='m'?basis[r.em]:ax==='named'?basis[r.enamed]:ax==='aff'?basis.artist:ax==='h'&&r.hp?'Wikidata':''
   return li(axes[ax],'<a href="'+home+'?achse='+ax+'&amp;gruppe='+code+'">'+esc(val(ax,code))+' ↗</a>'+(tag?'<small>'+esc(tag)+'</small>':''))
  }
  function bibliography(ref){
   if(!ref)return ''
   const kind={
    parallel:t('Vergleichsstelle geprüft · andere Werke','Comparison checked · other objects'),
    collection:t('Sammelnachweis geprüft · kein Einzelbeleg','Group reference checked · no individual evidence'),
    summary:t('Nur Forschungszusammenfassung geprüft','Research abstract only'),
    parent:t('Gesamtwerk geprüft','Parent work checked'),
    plate:t('Sammeltafel geprüft','Group plate record checked'),
    differ:t('Textstelle geprüft · abweichende Angaben','Passage checked · accounts differ'),
    object:t('Objekteintrag geprüft','Object record checked'),
    passage:t('Textstelle geprüft','Passage checked'),
    lead:t('Literaturhinweis · Volltext ungeprüft','Literature lead · Full text unverified')
   }
   const title=kind[ref.type]||(ref.checked?t('Textstelle geprüft','Passage checked'):t('Literaturhinweis · Textstelle ungeprüft','Literature lead · passage unverified'))
   const text=esc([ref.citation,ref.page].filter(Boolean).join(' · ')||t('Literaturverweis','Publication link'))
   const cite=ref.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(ref.url)+'">'+text+' ↗</a>':text
   const other=ref.n>1?'<small>'+t('Auswahl aus '+ref.n+' Angaben im Museumskatalog','Selected from '+ref.n+' references in the museum catalogue')+'</small>':''
   return li(ref.priority?t('Nr. ','No. ')+ref.priority+' · '+title:title,cite+other)
  }
  const sources=new Map()
  for(const [i,url] of [...new Set([...(r.refs68||[]),...(r.refs67||[]),...(r.refs66||[])])].entries())sources.set(url,(r.focus71||r.pool71&&!r.pool70?(url===r.u?t('Werkquelle','Work record'):r.lit71?.some(h=>h.url===url&&h.checked)||url.includes('archive.org/details/jstor-')?t('Fundstelle','Reference'):t('Quelle','Source')):r.lit70?(url===r.u?t('Museum','Museum'):r.lit70.some(h=>h.url===url)?t('Fachquelle','Reference'):t('Vergleich','Comparison')):t('Geprüft','Reviewed'))+' '+(i+1)+' · '+new URL(url).hostname.replace(/^www\./,''))
  for(const [url,name] of [[r.u,t('Werkquelle','Work record')],[r.source2,t('Zusatzbeleg','Supporting source')],[r.wd,'Wikidata'],[r.heritage,'UNESCO'],[r.f.tag?'https://github.com/ClevelandMuseumArt/openaccess':'',t('Schlagwörter · CMA','Tags · CMA')]]){
   if(url&&!sources.has(url))sources.set(url,name)
  }
  for(const [i,url] of (r.urls65||[]).entries())if(!sources.has(url))sources.set(url,t('Beleg','Reference')+' '+(i+1)+' · '+new URL(url).hostname.replace(/^www\./,''))
  if(r.img73&&sources.has(r.img73))sources.set(r.img73,t('Museumsfoto','Museum photograph'))
  if(r.affurl)sources.set(r.affurl,t('Person','Creator')+' · '+r.affwho+' (Wikidata)')
  const more=[r.o,r.period,r.dyn,r.polRecord].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ')
  return '<dl class="origin-proof">'+facet('c',true)+facet('m',true)+
    (r.f.named&&get(r,'named')!==get(r,'m')?facet('named'):'')+facet('h',true)+
    txt(t('Namentlich erfasste Urheber','Named creators'),r.f.named?null:r.names?.join(' · '))+
    facet('a')+txt(t('Rollen und Vorbehalte','Roles and qualifications'),[r.prefix,r.role,r.patron?t('Auftrag oder Förderung im Eintrag','Patronage mentioned'):null,r.uncertain?t('Zuschreibung oder Name unsicher','Attribution or name uncertain'):null].filter(Boolean).join(' · '))+
    (r.affwho?txt(t('Person zur Strömung','Creator linked to movement'),r.affwho)+(r.f.aff?facet('aff'):txt(axes.aff,r.affmulti)):'')+
    facet('b')+facet('tag')+(r.f.tag?txt(t('Zum Schlagwort','About this tag'),help.tag):'')+
    txt(t('Prüfgruppe','Review set'),r.pool74?reviewLabel(r.pool74):r.pool73?reviewLabel(r.pool73):r.focus72?reviewLabel('232'):r.focus71?reviewLabel('377'):r.pool70?reviewLabel(r.pool70):r.pool71?reviewLabel('4895'):r.pool68==='344'?t('344 Hinweise auf Beteiligte','344 contributor records'):r.pool68==='757'?t('757 Einträge mit Literaturfeld','757 records with a bibliography field'):r.pool67==='49'?t('49 Spitzenwerke · Einzelprüfung','49 highlights · individual review'):r.pool67==='6113'?t('6.113 weitere Werke · Datenabgleich und gezielte Recherche','6,113 other works · record matching and targeted research'):'')+
    txt(t('Quellenprüfung','Source review'),{"page":["Werkquelle oder Fachbeitrag","Work record or scholarly source"],"catalog":["Katalog- oder Inventareintrag","Catalogue or inventory record"],"abstract":["Forschungszusammenfassung oder Auszug","Research abstract or excerpt"],"unverified":["Beleg nicht verifiziert","Evidence unverified"],"comparison":["Museumskatalog und Vergleichsliteratur","Museum record and comparative literature"],"reviewed":["Museumskatalog und gelesene Fundstelle","Museum record and inspected reference"],"recheck":["Erneuter Abgleich des Museumskatalogs","Museum catalogue rechecked"],"collect":["Zugangsliste oder Sammelbeleg","Acquisition list or group evidence"],"screen":["Regelgestützter Abgleich mit Vergleichsquellen","Rule-based catalogue and comparison check"],"bibliography":["Katalog und Literaturverzeichnis","Catalogue and bibliography"],"original":["Werkbezogener Museumstext","Museum description of this work"]}[r.case68||r.case67||r.case66])+
    (r.pool73?txt(t('Prüfgrundlage','Review basis'),r.pool73==='38'?t('Museumsfoto, Werkakte und historische Verzeichnisse','Museum photograph, object record and historical inventories'):t('Museumsfoto, Werkakte und Abgleich der Literaturhinweise','Museum photograph, object record and review of literature leads')):'')+
    (r.pool74?txt(t('Aussagekraft','Scope of evidence'),r.basis74==='D'?t('Hinweis zum Einzelstück · Urheberschaft offen','Object-specific evidence · maker unknown'):r.basis74==='T'?t('Vergleich von Werktyp oder Bildtradition · Urheberschaft offen','Form or visual tradition compared · maker unknown'):t('Zuordnung bleibt offen','Attribution unresolved')):'')+
    (!r.pool74&&r.focus72&&r.f.c?txt(t('Grundlage der Zuordnung','Attribution basis'),r.lit71.some(b=>b.priority&&['object','differ'].includes(b.type))?t('Museumskatalog und neu geprüfter Einzelbeleg','Museum catalogue and newly examined object reference'):t('Museumskatalog oder Werkvergleich · kein neuer Einzelbeleg aus der Literaturliste','Museum catalogue or comparative evidence · no new individual reference from the reading list')):'')+
    txt(t('Zur Einordnung','Attribution note'),r.note)+
    (r.views74?li(t('Museumsfotos in hoher Auflösung','High-resolution museum photographs'),r.views74.map((u,i)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'" style="display:inline-block;margin:2px 12px 3px 0">'+(i?t('Ansicht ','View ')+i:t('Hauptbild','Main image'))+' ↗</a>').join(' ')):'')+
    (r.lit71?r.lit71.map(bibliography).join(''):r.lit70?r.lit70.map(bibliography).join(''):bibliography(r.lit68))+
    (r.copy?txt(t('Vorlage','Model'),t('Die ägyptische Einordnung bezieht sich auf die Vorlage dieser Reproduktion.','The Egyptian context refers to the model for this reproduction.')):'')+
    txt(t('Katalogwortlaut','Catalogue wording'),more)+txt(t('Angabe im Chicagoer Katalog','Chicago catalogue label'),r.display)+
    txt(t('Verknüpfter Eintrag','Linked record'),r.topic)+txt(t('Kontext des verknüpften Eintrags','Linked record context'),r.context)+
    txt(t('Stil oder Strömung','Style or movement'),[pick(r.style),pick(r.movement)].filter(Boolean).join(' · '))+txt(t('Sprache','Language'),r.language)+
    (r.hint?txt(t('Prüfhinweis, keine gesicherte Urheberschaft','Research lead, authorship unconfirmed'),pick(r.hint)+' · Wikidata '+r.prop):'')+
    (r.f.stand==='legacy'?'':facet('stand'))+
    li(t('Quellen','Sources'),[...sources].map(([u,n])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(n)+' ↗</a>').join(' · '))+'</dl>'
 }
 return {rows,groups,val,get,options,match,ok,detail}
}
export const axisOptions=Object.entries(axes).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')
export function integrate(db,state,changed,yr){
 const a=access(db),bar=$('#origin64'),axis=$('#axis64'),group=$('#group64'),link=$('#timeline64')
 axis.innerHTML=axisOptions
 axis.onchange=()=>{state.ax64=axis.value;state.g64='';sync();changed(true)}
 group.onchange=()=>{state.g64=group.value;changed(true)}
 function sync(){
  const ax=state.ax64
  if(axis.dataset.key!==ax){axis.dataset.key=axis.value=ax;group.innerHTML=a.options(ax);group.title=help[ax]}
  group.value=state.g64;bar.classList.toggle('has64',!!state.g64||!!state.review66)
  const p=new URLSearchParams({achse:ax,von:yr(state.a),bis:yr(state.b)})
  if(state.review66)p.set('pruefung',state.review66)
  if(state.g64)p.set('gruppe',state.g64)
  if(state.peak)p.set('auswahl','spitze')
  if(state.g.size===1)p.set('fach',[...state.g][0])
  link.href=home+'?'+p
  $('#origin64note').textContent=(state.review66?reviewLabel(state.review66)?reviewLabel(state.review66)+'. ':state.review66==='344'?t('344 Hinweise auf Beteiligte. ','344 contributor records. '):state.review66==='757'?t('757 Literaturfälle. ','757 bibliography records. '):state.review66==='6113'?t('Abgleich der 6.113 weiteren Werke. ','Review of 6,113 other works. '):t(state.review66+' einzeln geprüfte Spitzenwerke. ',state.review66+' individually reviewed highlights. '):'')+(state.g64?help[ax]:'')
 }
 bar.hidden=false
 return {...a,sync,restore(p){state.review66=[...Object.keys(reviewScopes),'344','757','199','49','6113'].includes(p.get('pruefung'))?p.get('pruefung'):'';state.ax64=Object.hasOwn(axes,p.get('achse'))?p.get('achse'):'c';state.g64=a.ok(state.ax64,p.get('gruppe'))?p.get('gruppe'):''},
  matches(x,s){return (!s.review66||reviewFilter(a.rows[x.id],s.review66))&&a.match(a.rows[x.id],s.ax64,s.g64)},
  show(x){return '<details class="origin64-proof" open><summary>'+t('Urheber und kultureller Kontext','Creators and cultural context')+'</summary>'+a.detail(x.id)+'</details>'}}
}

export const reviewScopes={"51":["51 Nachprüfungen","51 follow-up reviews"],"24":["24 Literaturfälle im Bildvergleich","24 bibliography cases compared"],"27":["27 Inventarfälle im Bildvergleich","27 inventory cases compared"],"93":["93 Einzelprüfungen","93 individual reviews"],"55":["55 Werke mit Literaturhinweisen","55 works with literature leads"],"38":["38 Werke im Inventarvergleich","38 works checked against inventories"],"232":["232 nachgeprüfte Werke","232 reassessed works"],"377":["377 Literaturfälle","377 bibliography records"],"4895":["4.895 zuvor offene Werke","4,895 previously unresolved records"],"107":["107 Werke · fünf Quellen","107 works · five sources"],"107-1":["Sammlung Gruener","Gruener Collection"],"107-2":["Handbuch 1958","1958 handbook"],"107-3":["Mackie · Textilien","Mackie · textiles"],"107-4":["Oxford · Beazley Archive","Oxford · Beazley Archive"],"107-5":["Rückblick 1992","1992 in review"]}
export const reviewLabel=code=>pick(reviewScopes[code])
export const reviewFilter=(r,code)=>!!r&&(
  code==='51'?!!r.pool74:code==='24'||code==='27'?r.pool74===code:code==='93'?!!r.pool73:code==='55'||code==='38'?r.pool73===code:code==='232'?!!r.focus72:code==='377'?!!r.focus71:code==='4895'?r.pool71==='4895':code==='199'?!!r.case66:
  code.startsWith('107-')?!!r.lit70?.some(ref=>ref.src===code.slice(4)):
  [r.pool67,r.pool68,r.pool70].includes(code)
)
