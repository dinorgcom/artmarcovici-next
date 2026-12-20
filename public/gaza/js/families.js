/* Gaza-Familien: eigenstaendige Suche, Tabelle und Detailansicht. */
(async function families() {
  const get = async name => (await fetch("data/" + name)).json();
  const nf = new Intl.NumberFormat(window.NUMLOC || "de-DE");
  const FAMS = await get("families.json?v=20261220");
  // Abgleich mit der Vorfassung der Liste (build_revision.py) — fehlt die Datei, entfallen Spalte und Kasten.
  const REV = await fetch("data/revision.json").then(r => r.ok ? r.json() : null).catch(() => null);
  const HAS_DELTA = !!REV && FAMS.some(f => f.a || f.r);
  const IDF = window.IDF_PRESS;
  if (IDF) await IDF.load();
  const dossierPeople = key => IDF?.state.byFamily.get(key) || [];
  const FAM_INDEX = new Map(FAMS.map((family, index) => [family.k, index]));

  // J&S-/Exil-Familien: kommen in der Gaza-Opferliste nicht vor, werden aber in
  // FAM_NOTES mit dokumentierten Personen aus Judaea & Samaria bzw. dem Exil gefuehrt.
  // Sie werden als n=0-Eintraege (Flag js:1) eingemischt — Suchfeld, Tabelle und
  // Detail-Panel funktionieren damit ohne weitere Sonderlogik.
  Object.entries(window.FAM_NOTES || {}).forEach(([key, note]) => {
    if (FAM_INDEX.has(key)) return;
    const isJS = (note.notable || []).some(p =>
      (Array.isArray(p.badge) ? p.badge : [p.badge]).some(b => b === "westbank" || b === "abroad"));
    if (!isJS) return;
    FAMS.push({ k: key, n: 0, m: 0, f: 0, kids: 0, sib: 0, big: 0, js: 1 });
    FAM_INDEX.set(key, FAMS.length - 1);
  });
  const listedFamilies = FAMS.filter(family => !family.js);
  const LISTED = listedFamilies.length;
  const AVG_FAMILY_LOSSES = FAMS.reduce((sum, family) => sum + family.n, 0) / LISTED;
  const avgNf = new Intl.NumberFormat(window.NUMLOC || "de-DE", { maximumFractionDigits: 1 });
  const signedAvgNf = new Intl.NumberFormat(window.NUMLOC || "de-DE", {
    signDisplay: "always", maximumFractionDigits: 1,
  });
  const info = document.getElementById("searchInfo"), results = document.getElementById("famResults"),
        detail = document.getElementById("famDetail"), input = document.getElementById("famSearch");
  let LIST = null, listLoading = false;

  async function loadList() {
    if (LIST || listLoading) return;
    listLoading = true;
    info.textContent = t("fam.loading");
    LIST = await get("list.json");
    info.textContent = t("fam.loaded", nf.format(LIST.length));
    run();
  }

  const cap = s => s.replace(/(^|[\s-])\p{L}/gu, c => c.toUpperCase());
  const esc = s => String(s).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const searchNorm = s => String(s).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const ratioValue = f => f.f ? f.m / f.f : f.m ? Number.POSITIVE_INFINITY : 0;
  const ratioText = f => f.f ? `${avgNf.format(f.m / f.f)} : 1` : f.m ? "∞ : 1" : "—";

  // Ein Abzeichen haengt an einer Person, nicht an der Familie.
  const BADGE = {
    westbank: { sym: "J&S", cls: "b-js", label: t("b.westbank") },
    abroad:   { sym: "✈", cls: "b-ab", label: t("b.abroad") },
    fighter:  { sym: "★", cls: "b-f",  label: t("b.fighter") },
    idf:      { sym: "IDF", cls: "b-idf", label: t("b.idf") },
    press:    { sym: "✎", cls: "b-p",  label: t("b.press") },
    medic:    { sym: "✚", cls: "b-m",  label: t("b.medic") },
    prisoner: { sym: "⛓", cls: "b-pr", label: t("b.prisoner") },
    official: { sym: "◆", cls: "b-o",  label: t("b.official") },
    victims:  { sym: "●", cls: "b-v",  label: t("b.victims") },
    media:    { sym: "◎", cls: "b-me", label: t("b.media") },
    culture:  { sym: "✦", cls: "b-c",  label: t("b.culture") },
    activist: { sym: "⚑", cls: "b-a",  label: t("b.activist") },
    diplomat: { sym: "◇", cls: "b-d",  label: t("b.diplomat") },
    aid:      { sym: "♥", cls: "b-h",  label: t("b.aid") },
    academic: { sym: "▦", cls: "b-ac", label: t("b.academic") },
    sport:    { sym: "🏅", cls: "b-s",  label: t("b.sport") },
  };
  const BADGE_ORDER = ["westbank", "abroad", "fighter", "idf", "press", "medic", "prisoner", "official", "victims",
    "media", "culture", "activist", "diplomat", "aid", "academic", "sport"];
  const PUBLIC_BADGES = new Set(["media", "culture", "activist", "diplomat", "aid", "academic", "sport"]);

  const noteInfo = p => (p._k && ((window.FAMNOTES_I18N || {})[p._k]?.notable?.[p._i] || {})[LANG])
    || (p.infoI18n || {})[LANG] || p.info;
  const personName = person => (person.nameI18n || {})[LANG] || person.name;

  function famBadges(f) {
    const out = {}, FN = (window.FAM_NOTES || {})[f.k] || {};
    (FN.notable || []).forEach((p, _i) => {
      if (!p.badge) return;
      (Array.isArray(p.badge) ? p.badge : [p.badge]).forEach(k => {
        if (BADGE[k]) (out[k] = out[k] || []).push({ ...p, _i, _k: f.k });
      });
    });
    (FN.tags || []).forEach(k => { if (BADGE[k] && !out[k]) out[k] = []; });
    if (f.p) out.press = (f.pn || []).map(x => ({ name: x.n, info: x.o }));
    if (f.hw) out.medic = (out.medic || []).concat((f.hwn || []).map(x => ({ name: x.n, info: x.o })));
    if (dossierPeople(f.k).length) out.idf = dossierPeople(f.k).map(r => ({ name: r.name, url: r.url, dossier: r }));
    return BADGE_ORDER.filter(k => out[k]).map(k => ({ key: k, people: out[k] }));
  }

  const badgeHtml = f => famBadges(f).map(b => {
    const B = BADGE[b.key], names = b.people.map(personName).join(", ");
    const cnt = b.key === "idf" ? ` ${b.people.length}` : b.key === "press" && f.p > 1 ? f.p
      : b.key === "medic" && f.hw > 1 ? f.hw
      : PUBLIC_BADGES.has(b.key) && b.people.length > 1 ? b.people.length : "";
    return `<span class="bdg ${B.cls}" title="${esc(B.label)}${names ? ": " + esc(names) : ""}">${B.sym}${cnt}</span>`;
  }).join("");

  const personBadgeHtml = person => (Array.isArray(person.badge) ? person.badge : [person.badge])
    .filter(key => BADGE[key]).map(key => {
      const B = BADGE[key];
      return `<span class="bdg ${B.cls}" title="${esc(B.label)}">${B.sym}</span>`;
    }).join("");

  const BIO_PEOPLE = Object.entries(window.FAM_NOTES || {}).flatMap(([family, note]) => {
    const index = FAM_INDEX.get(family);
    if (index == null) return [];
    return (note.notable || []).filter(person => person.name).map(person => ({ family, index, person }));
  });

  function badgeBlock(f) {
    const bs = famBadges(f);
    if (!bs.length) return "";
    return `<div class="badgebox"><h4>${t("fam.badgebox")}</h4>` + bs.map(b => {
      const B = BADGE[b.key];
      if (b.key === "idf") return `<div class="badgeline"><span class="bdg ${B.cls}">${B.sym}</span>
        <div><b>${esc(B.label)} (${b.people.length})</b>${b.people.map(p => IDF.personHtml(p.dossier)).join("")}</div></div>`;
      const who = b.people.length ? b.people.map(p =>
          (p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${esc(personName(p))}</a>` : `<b>${esc(personName(p))}</b>`)
          + (noteInfo(p) ? ` <span class="fine">— ${esc(noteInfo(p))}</span>` : "")).join("<br>")
        : `<span class="fine">${t("fam.badge.undoc")}</span>`;
      return `<div class="badgeline"><span class="bdg ${B.cls}">${B.sym}</span>
        <div><b>${B.label}</b><div class="badgewho">${who}</div></div></div>`;
    }).join("") + `</div>`;
  }

  const famRow = (f, i) => `<div class="famrow" data-i="${i}"><b>${cap(f.k)}</b>${badgeHtml(f)}
    <span class="meta">${t("fam.meta", nf.format(f.n), f.m, f.f, f.kids)}
    ${f.sib ? t("fam.sib", f.sib, f.big) : ""}</span></div>`;

  const TOPN = 100;
  const curated = new Set(Object.entries(window.FAM_NOTES || {})
    .filter(([_key, note]) => note.origin || (note.notable || []).some(person => !person.generated))
    .map(([key]) => key));
  const TOPSET = FAMS.map((f, i) => ({ f, i })).filter(({ f }, rank) => rank < TOPN || curated.has(f.k) || dossierPeople(f.k).length);
  const badgeWeight = f => {
    const bs = famBadges(f);
    return bs.length * 1000 + bs.reduce((sum, b) => sum + b.people.length, 0);
  };
  const COLS = [
    { k: "k",     t: t("col.family"), v: o => o.f.k, txt: true },
    { k: "bdg",   t: t("col.badges"), v: o => badgeWeight(o.f) },
    { k: "idf",   t: t("col.idf"), title: t("idf.column.tip"), v: o => dossierPeople(o.f.k).length },
    { k: "n",     t: t("col.dead"), v: o => o.f.n },
    ...(HAS_DELTA ? [{ k: "delta", t: t("col.delta"), title: t("col.delta.tip"), v: o => (o.f.a || 0) - (o.f.r || 0) }] : []),
    { k: "avg",   t: t("col.avgdiff"), title: t("col.avgdiff.tip", avgNf.format(AVG_FAMILY_LOSSES)),
      v: o => o.f.n - AVG_FAMILY_LOSSES },
    { k: "m",     t: t("col.men"), v: o => o.f.m },
    { k: "f",     t: t("col.women"), v: o => o.f.f },
    { k: "ratio", t: t("col.sexratio"), title: t("col.sexratio.tip"), v: o => ratioValue(o.f) },
    { k: "kids",  t: "&lt;18", v: o => o.f.kids },
    { k: "sib",   t: t("col.sib"), v: o => o.f.sib },
  ];
  let sortK = "n", sortDir = -1;

  // Veraenderung gegenueber der Vorfassung: „+38 / −9"; Vorzeichen bleiben auch in RTL vorn
  const deltaText = f => f.a || f.r
    ? `<bdi>${[f.a ? "+" + f.a : "", f.r ? "−" + f.r : ""].filter(Boolean).join(" / ")}</bdi>` : "—";

  function renderNew() {
    const box = document.getElementById("famNew");
    if (!box || !REV) return;
    const DL = window.DATELOC || window.LOCALE || "de-DE";
    const day = iso => new Date(iso).toLocaleDateString(DL, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const row = (k, meta) => FAM_INDEX.has(k)
      ? `<div class="famrow" data-i="${FAM_INDEX.get(k)}"><b>${esc(cap(k))}</b><span class="meta">${meta}</span></div>` : "";
    const top = (REV.fam_top || []).slice(0, 10).map(d =>
      row(d.k, `${deltaText({ a: d.add, r: d.rem })} · ${t("famnew.now", nf.format(d.n))}`)).join("");
    const bloc = (REV.fam_bloc || []).map(d =>
      row(d.k, t("famnew.bloc.meta", d.add, d.yr_n, d.yr, d.cl))).join("");
    const names = (REV.fam_new || []).filter(d => FAM_INDEX.has(d.k)).map(d =>
      `<button type="button" class="namechip" data-i="${FAM_INDEX.get(d.k)}">${esc(cap(d.k))}${d.n > 1 ? ` <span>${d.n}</span>` : ""}</button>`).join("");
    box.innerHTML =
      `<div class="famnew-title" role="heading" aria-level="3">${t("famnew.h", day(REV.cur.asof))}</div>` +
      `<p class="note">${t("famnew.intro", nf.format(REV.added), nf.format(REV.removed), nf.format(REV.fam_touched))} ` +
      `<a href="index.html#revision">${t("famnew.more")}</a></p>` +
      (top ? `<h4>${t("famnew.top")}</h4><div class="famnew-rows">${top}</div>` : "") +
      (bloc ? `<h4>${t("famnew.bloc")}</h4><p class="fine">${t("famnew.bloc.note")}</p><div class="famnew-rows">${bloc}</div>` : "") +
      (names ? `<h4>${t("famnew.names", nf.format(REV.fam_new_count))}</h4>` +
        `<p class="fine">${t("famnew.names.note", nf.format(REV.fam_new_people))}</p><div class="namechips">${names}</div>` : "");
    box.hidden = false;
    box.addEventListener("click", event => {
      const hit = event.target.closest("[data-i]");
      if (hit) { openFam(+hit.dataset.i); detail.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  }
  const comparison = window.createAgeComparison(listedFamilies, openFam);
  renderNew();

  function renderTop() {
    const col = COLS.find(c => c.k === sortK);
    const rows = TOPSET.slice().sort((a, b) => {
      const av = col.v(a), bv = col.v(b);
      const d = col.txt ? String(av).localeCompare(String(bv), "de") : av === bv ? 0 : av < bv ? -1 : 1;
      return d !== 0 ? d * sortDir : b.f.n - a.f.n;
    });
    document.getElementById("famTop").innerHTML =
      `<div class="avg-note">${t("fam.avg.note", nf.format(LISTED), avgNf.format(AVG_FAMILY_LOSSES))} ${comparison.medianNote} ${t("fam.ratio.note")}</div>` +
      `<table><thead><tr>` + COLS.map(c =>
        `<th data-k="${c.k}"${c.title ? ` title="${esc(c.title)}"` : ""}${sortK === c.k ? ' class="sorted"' : ""}>${c.t}` +
        `${sortK === c.k ? (sortDir < 0 ? " ▾" : " ▴") : ""}</th>`).join("") +
      `</tr></thead><tbody>` + rows.map(({ f, i }) =>
        `<tr data-i="${i}"><td>${cap(f.k)}${i >= TOPN ? ` <span class="fine">${t("fam.rank", i + 1)}</span>` : ""}</td>` +
        `<td class="bdgcell">${badgeHtml(f)}</td><td class="idf-count">${dossierPeople(f.k).length || "—"}</td><td>${nf.format(f.n)}</td>` +
        (HAS_DELTA ? `<td class="delta" title="${esc(t("col.delta.cell", f.a || 0, f.r || 0))}">${deltaText(f)}</td>` : "") +
        `<td class="avgdiff" title="${esc(t("col.avgdiff.cell", nf.format(f.n), avgNf.format(AVG_FAMILY_LOSSES), signedAvgNf.format(f.n - AVG_FAMILY_LOSSES), avgNf.format(f.n / AVG_FAMILY_LOSSES)))}">${signedAvgNf.format(f.n - AVG_FAMILY_LOSSES)}</td>` +
        `<td>${nf.format(f.m)}</td><td>${nf.format(f.f)}</td>` +
        `<td class="sexratio" title="${esc(t("col.sexratio.cell", nf.format(f.m), nf.format(f.f)))}">${ratioText(f)}</td>` +
        `<td>${nf.format(f.kids)}</td><td>${f.sib}</td></tr>`).join("") +
      `</tbody></table>`;
  }
  renderTop();
  IDF?.render(key => {
    const index = FAM_INDEX.get(key);
    if (index != null) { openFam(index); detail.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  function openFam(i) {
    const f = FAMS[i];
    let members = "", clusters = "";
    if (f.js) {
      members = `<div class="loadhint">${t("fam.js.note")}</div>`;
    } else if (LIST) {
      const mem = LIST.filter(row => row[4] === i);
      const groups = {};
      mem.forEach(row => {
        const name = row[0].toLowerCase().split(" ");
        if (name.length >= 4) { const key = name[1] + " " + name[2]; (groups[key] = groups[key] || []).push(row); }
      });
      const siblings = Object.entries(groups).filter(([, group]) => group.length >= 2)
        .sort((a, b) => b[1].length - a[1].length);
      if (siblings.length) clusters = `<h4 style="margin:14px 0 6px;color:var(--muted);font-size:13px">${t("fam.sibhead")}</h4>` +
        siblings.slice(0, 12).map(([key, group]) => `<div class="loadhint">${t("fam.kidsof", cap(key))}<b style="color:var(--ink)">${group.length}</b>
          ${t("fam.ages", group.map(row => row[2]).sort((a, b) => a - b).join(", "))}</div>`).join("");
      members = `<h4 style="margin:14px 0 4px;color:var(--muted);font-size:13px">${t("fam.allentries", nf.format(mem.length))}</h4>` +
        mem.sort((a, b) => a[2] - b[2]).slice(0, 400).map(row =>
          `<div class="member"><span class="who">${row[0]}</span><span class="ar">${row[1]}</span>
           <span class="agesex">${row[2]} ${t("unit.yrs")} · ${row[3] === "f" ? "♀" : "♂"}</span></div>`).join("") +
        (mem.length > 400 ? `<div class="loadhint">${t("fam.more", nf.format(mem.length - 400))}</div>` : "");
    } else {
      members = `<div class="loadhint">${t("fam.loadhint")}</div>`;
    }

    const FN = (window.FAM_NOTES || {})[f.k];
    let notes = "";
    const originRaw = ((window.FAMNOTES_I18N || {})[f.k]?.origin || {})[LANG]
      || (FN && FN.origin)
      || ((window.FAM_ORIGINS_I18N || {})[f.k] || {})[LANG]
      || (window.FAM_ORIGINS || {})[f.k];
    const origin = typeof originRaw === "string" ? originRaw : originRaw?.origin;
    if (origin) notes += `<div class="origin"><span class="lbl">${t("fam.origin.lbl")}</span> ${origin}</div>`;
    notes += badgeBlock(f);
    const rest = ((FN || {}).notable || []).map((p, _i) => ({ ...p, _i, _k: f.k })).filter(p => !p.badge);
    if (rest.length) notes += `<div class="origin">` + rest.map(p =>
      `<div><span class="lbl">${t("fam.also")}</span> <a href="${p.url}" target="_blank" rel="noopener">${esc(personName(p))}</a>
        — ${noteInfo(p)}</div>`).join("") + `</div>`;
    const metaLine = f.js ? ""
      : `<p class="desc">${t("fam.meta", nf.format(f.n), f.m, f.f, f.kids)} · ${t("col.sexratio")}: ${ratioText(f)} ${f.sib ? t("fam.sib", f.sib, f.big) : ""}</p>`;
    detail.hidden = false;
    detail.innerHTML = `<h3>${t("fam.family", cap(f.k))}${badgeHtml(f)}</h3>
      ${metaLine}${f.js ? "" : comparison.detail(i)}${notes}${clusters}${members}`;
    detail.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function run() {
    const raw = input.value.trim();
    const query = searchNorm(raw);
    if (query.length < 2) { results.innerHTML = ""; return; }
    const families = FAMS.map((f, i) => [f, i]).filter(([f]) => searchNorm(f.k).includes(query)).slice(0, 10);
    let html = families.map(([f, i]) => famRow(f, i)).join("");
    const bios = BIO_PEOPLE.filter(({ person }) =>
      [person.name, ...Object.values(person.nameI18n || {})]
        .some(name => searchNorm(name).includes(query))).slice(0, 40);
    if (bios.length) html += `<h4 style="margin:12px 0 4px;color:var(--muted);font-size:13px">${t("fam.bio.head")}</h4>` +
      bios.map(({ family, index, person }) => `<div class="famrow" data-i="${index}"><b>${esc(personName(person))}</b>${personBadgeHtml(person)}
        <span class="meta">${t("fam.bio.family", cap(family))}</span></div>`).join("");
    const dossierHits = (IDF?.state.records || []).filter(r =>
      searchNorm(r.name).includes(query) || (r.cpj && searchNorm(r.cpj.name).includes(query))).slice(0, 40);
    if (dossierHits.length) html += `<h4 class="idf-search-heading">${t("col.idf")}</h4>` + dossierHits.map(r => {
      const index = r.family ? FAM_INDEX.get(r.family) : null;
      return index != null ? `<div class="famrow" data-i="${index}"><b>${esc(r.name)}</b><span class="bdg b-idf">IDF</span><span class="meta">${t("idf.group", esc(cap(r.family)))}</span></div>`
        : `<div class="idf-person"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)} ↗</a><span class="fine"> — ${t("idf.unmatched")}</span></div>`;
    }).join("");
    if (LIST) {
      const people = [];
      for (let i = 0; i < LIST.length && people.length < 40; i++)
        if (searchNorm(LIST[i][0]).includes(query) || LIST[i][1].includes(raw)) people.push(LIST[i]);
      if (people.length) html += `<h4 style="margin:12px 0 4px;color:var(--muted);font-size:13px">${t("fam.person.head")}</h4>` +
        people.map(row => `<div class="member"><span class="who">${row[0]}</span><span class="ar">${row[1]}</span>
          <span class="agesex">${row[2]} ${t("unit.yrs")} · ${row[3] === "f" ? "♀" : "♂"}</span></div>`).join("");
    }
    results.innerHTML = html || `<div class="loadhint">${t("fam.none", LIST ? t("fam.none.person") : "")}</div>`;
  }

  const groupKey = new URLSearchParams(location.search).get("name");
  const anchor = location.hash;
  if (["#vergleich", "#namen", "#idfPressFiles", "#dossiervergleich", "#famNew"].includes(anchor)) {
    // The aggregate chart is above the other sections and changes their position.
    Promise.resolve(window.dossierComparisonReady).then(() => {
      if (location.hash === anchor) document.getElementById(anchor.slice(1))?.scrollIntoView({block:"start"});
    });
  } else if (groupKey && FAM_INDEX.has(groupKey)) openFam(FAM_INDEX.get(groupKey));
  input.addEventListener("focus", loadList, { once: true });
  input.addEventListener("input", run);
  results.addEventListener("click", event => {
    const row = event.target.closest(".famrow"); if (row) openFam(+row.dataset.i);
  });
  document.getElementById("famTop").addEventListener("click", event => {
    const heading = event.target.closest("th[data-k]");
    if (heading) {
      if (sortK === heading.dataset.k) sortDir = -sortDir;
      else { sortK = heading.dataset.k; sortDir = sortK === "k" ? 1 : -1; }
      renderTop(); return;
    }
    const row = event.target.closest("tr[data-i]"); if (row) openFam(+row.dataset.i);
  });
})();
