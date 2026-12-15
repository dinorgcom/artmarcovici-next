const choice = new URLSearchParams(location.search).get("stand")
export const stand = ["roh","test"].includes(choice) ? choice : "clean"
export const adjusted = stand !== "roh"
export const root = "bereinigt/" + stand + "/"
const number = new Intl.NumberFormat("de-DE")
const n = v => number.format(v)
const pc = (a,b) => (100*a/b).toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+" %"
export function install(stats) {
  const panel = document.getElementById("repair")
  const select = panel.querySelector("select")
  select.value=stand
  select.onchange=()=>{
    const url=new URL(location.href)
    url.searchParams.set("stand",select.value)
    location.assign(url)
  }
  return (first,last=first,hide=false)=>{
    panel.hidden=hide
    if(hide)return
    const a={...stats[first]}
    for(let i=first+1;i<=last;i++)for(const key in a)a[key]+=stats[i][key]
    const test=stand==="test", named=a.after-(test?a.psurname:0), total=a.clean-(test?a.possible:0)
    const span=first===0?"1617–2025":first===last?String(first):first+"–"+last
    panel.querySelector(".r-span").textContent=span+" · Nachname auswertbar"
    for (const [i,v,w] of [[0,a.named,a.raw],[1,named,total]]){
      const line=panel.querySelectorAll(".r-meter")[i]
      line.querySelector("b").textContent=i?(test?"Strenger Test":"Bereinigt"):"Ursprünglich"
      line.querySelector("i").style.width=(100*v/w)+"%"
      line.querySelector("strong").textContent=pc(v,w)
      line.title=n(v)+" von "+n(w)+" Nennungen"
      line.classList.toggle("r-current",i===Number(adjusted))
    }
    const cut=a.raw-a.clean+(test?a.possible:0)
    panel.querySelector(".r-short").textContent=adjusted?
      `${n(a.added-(test?a.padd:0))} Nachnamen ergänzt · ${n(a.fixed-(test?a.pfix:0))} korrigiert · ${n(cut)} Nennungen entfernt`:
      "Die Grafik zeigt den Ausgangsstand. Der Vergleich rechts bzw. unten zeigt die Wirkung der Bereinigung."
    panel.querySelector(".r-count").textContent=`${span} · Vor der Bereinigung hatten ${n(a.named)} von ${n(a.raw)} Nennungen einen auswertbaren Nachnamen. Danach sind es ${n(a.after)} von ${n(a.clean)}. Bei ${n(a.parsed)} der ergänzten Nachnamen beruht die Aufteilung allein auf Schreibregeln. ${n(a.rejected)} zuvor gelesene Nachnamen werden jetzt als unlesbar geführt.`
    panel.querySelector(".r-out").textContent=`Ausgeschlossen wurden ${n(a.dup)} Doppelzählungen, ${n(a.firms)} Firmenangaben oder Fragmente, ${n(a.role)} Einträge mit Hinweisen auf Patentvertretung, ${n(a.witness)} Zeugen und ${n(a.examiner)} Prüfer.${a.other?` Bei ${n(a.other)} weiteren ${a.other===1?'Eintrag':'Einträgen'} nennt das Original andere Erfinder.`:''} Der strengere Test entfernt zusätzlich ${n(a.possible)} mögliche Rollentreffer, davon ${n(a.uspossible)} aus dem US-Verzeichnisabgleich.`
  }
}
