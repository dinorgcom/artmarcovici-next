// German and English views share the same records, filter keys and selection state.
(() => {
  const en = new URLSearchParams(location.search).get("lang") === "en";
  const detailedMap = /\/weltkarte(?:\.html)?\/?$/.test(location.pathname);
  if (!en && detailedMap) return;
  const pages = new Set(["namensatlas","zeitreise","herkunft","jahresnamen","weltkarte","namensvergleich","berufsvergleich","konzentration","vornamen","niederlande-1947","pruefung-1905","personen","chronik","bestand","ki-register","fruehregister","patentregister","patentregister-1900","patentregister-1920","patentregister-1940","patentregister-1960","laenderverlauf","index"]);
  const ready = new Promise(resolve => document.addEventListener("DOMContentLoaded",resolve,{once:true}));
  let terms, switcher;
  if (en) {
    document.documentElement.lang = "en";
    terms = fetch("/erfinder/english-terms.json?v=1").then(response => {
      if (!response.ok) throw Error("English text unavailable");
      return response.json();
    });
  }

  function updateLanguageLink() {
    const url = new URL(location.href);
    if (en) url.searchParams.delete("lang");
    else url.searchParams.set("lang", "en");
    if (switcher.href !== url.href) switcher.href = url.href;
  }
  ready.then(() => {
    const bar = document.querySelector(".project-row");
    switcher = document.createElement("a");
    switcher.className = "edition-link";
    switcher.translate = false;
    switcher.lang = switcher.hreflang = en ? "de" : "en";
    switcher.textContent = en ? "Deutsch" : "English";
    updateLanguageLink();
    for (const event of ["pointerenter","focus","click","contextmenu"]) switcher.addEventListener(event,updateLanguageLink);
    window.addEventListener("hashchange", updateLanguageLink);
    window.addEventListener("popstate", updateLanguageLink);
    bar.append(switcher);
    if (!en) return;
    const note = document.createElement("div");
    note.className = "edition-credit";
    note.lang = "en";
    note.translate = false;
    note.innerHTML = '<a href="/erfinder/inventors-en.html#research">All research sections</a> · Some explanations and source notes are machine translated. Original documents, transcriptions and archival data files retain their source language. Supplementary CSVs use semicolons and decimal commas.';
    document.body.append(note);
    if (detailedMap) {
      document.querySelector(".en-switch")?.remove();
      const study = document.getElementById("fa-english");
      if (study) study.textContent = "Open study ↗";
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = location.origin + location.pathname + "?lang=en";
  });
  if (!en) return;

  // Match whole labels first. Dynamic captions combine translated fragments with
  // numbers, names and dates. Never rewrite the values used to query a data set.
  function translator({labels, fragments, templates}) {
    const cache = new Map();
    const clean = s => s.trim().replace(/\s+/g," ");
    const lookup = s => {
      if (Object.hasOwn(labels,s)) return labels[s];
      const values = s.match(/\d+(?:[.,]\d+)*/g);
      if (!values) return null;
      const shape = s.replace(/\d+(?:[.,]\d+)*/g,"§");
      if (!Object.hasOwn(templates,shape)) return null;
      let index=0;
      return templates[shape].replace(/§/g,()=>values[index++]);
    };
    const escaped = fragments.sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^{}$()|[\]\\]/g,"\\$&"));
    const chunks = new RegExp("(?<![\\p{L}\\p{N}])(?:"+escaped.join("|")+")(?![\\p{L}\\p{N}])","gu");
    const numbers = s => s.replace(/(?<![\d.,\p{L}])\d{1,3}(?:\.\d{3})+(?:,\d+)?(?![\d\p{L}])|(?<![\d.,\p{L}])\d+,\d+(?![\d\p{L}])/gu, n=>n.replace(/[.,]/g,c=>c===","?".":","));
    return raw => {
      if (typeof raw !== "string" || !raw.trim() || /^https?:/.test(raw)) return raw;
      if (cache.has(raw)) return cache.get(raw);
      const key = clean(raw);
      let value = lookup(key);
      if (value === null) {
        const sentences = key.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/);
        // Notes often join a dictionary entry and a separate statement of uncertainty.
        const translated=[];
        for (let i=0;i<sentences.length;) {
          let end=Math.min(i+8,sentences.length), phrase=null;
          for (;end>i;end--) {
            phrase=lookup(sentences.slice(i,end).join(" "));
            if (phrase!==null) break;
          }
          if (phrase!==null) {translated.push(phrase);i=end}
          else translated.push(sentences[i++].replace(chunks,token=>lookup(token) ?? token));
        }
        value=translated.join(" ");
      }
      value = numbers(value).replace(/(\d) %/g,"$1%");
      if (cache.size > 20000) cache.clear();
      const result = value === key ? raw : raw.replace(raw.trim(),()=>value);
      cache.set(raw,result);
      return result;
    };
  }
  function link(a) {
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || a === switcher || a.hasAttribute("download") || a.hreflang==="de") return;
    let u;
    try {u = new URL(href,location.href)} catch {return}
    if (u.origin !== location.origin || !u.pathname.startsWith("/erfinder/")) return;
    const page = u.pathname.slice(10).replace(/\/$/,"").replace(/\.html$/,"");
    if (!pages.has(page) || u.searchParams.get("lang")==="en") return;
    if (page === "weltkarte" && !u.hash && a.classList.contains("project-map")) {
      u.pathname = "/erfinder/inventors-en.html";
    } else u.searchParams.set("lang","en");
    a.href = u.href;
  }
  Promise.all([terms,ready]).then(([catalog]) => {
    const translate = window.inventorText = translator(catalog);
    const last = new WeakMap();
    const attrs = ["aria-label","aria-valuetext","aria-description","placeholder","title","alt","label"];
    const skip = 'script,style,code,pre,textarea,noscript,[translate="no"],.record-name,.proof li span:not(:last-child),.item .reading,.item>summary>b,#detail-name,#detail-invention,#family-name,#suggestions';
    function textNode(n) {
      const parent = n.parentElement;
      if (!parent || last.get(n)===n.data || !/[a-zA-ZäöüÄÖÜß]|[.,]\d/.test(n.data) || parent.closest(skip)) return;
      const out = translate(n.data);
      if (out === n.data) return;
      if (parent.tagName==="OPTION" && !parent.hasAttribute("value")) parent.value = parent.value;
      last.set(n,out);
      n.data = out;
    }
    function attributes(el,attr) {
      if (el.tagName==="A" && (!attr || attr==="href")) link(el);
      for (const name of attr ? [attr] : attrs) {
        if (name==="href" || !el.hasAttribute(name)) continue;
        const old = el.getAttribute(name);
        const values = last.get(el) || {};
        if (values[name]===old) continue;
        const value = translate(old);
        if (value===old) continue;
        values[name]=value;last.set(el,values);
        el.setAttribute(name,value);
      }
    }
    function localise(node) {
      if (node.nodeType===3) return textNode(node);
      if (node.nodeType!==1 || node.matches(skip)) return;
      attributes(node);
      const it = document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
      for (let n=it.nextNode(); n; n=it.nextNode()) {
        if (n.nodeType===3) textNode(n);
        else if (n.hasAttributes()) attributes(n);
      }
    }
    document.addEventListener("click",event=>{
      const a = event.target.closest?.("a");
      if (a) link(a);
    },true);
    localise(document.documentElement);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content=translate(description.content);
    new MutationObserver(records=>{
      const targets = new Set();
      for (const entry of records) {
        if (!entry.target.isConnected) continue;
        if (entry.type==="childList") for (const node of entry.addedNodes) targets.add(node);
        else if (entry.type==="attributes") attributes(entry.target,entry.attributeName);
        else textNode(entry.target);
      }
      for (const node of targets) if (node.isConnected && !targets.has(node.parentNode)) localise(node);
    }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:[...attrs,"href"]});
    document.documentElement.dataset.edition="en";
    window.dispatchEvent(new Event("resize"));
  }).catch(error=>{
    console.error(error);
    ready.then(()=>switcher.insertAdjacentText("beforebegin","English edition unavailable · "));
  });
})();
