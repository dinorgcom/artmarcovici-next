// Shared project menu. The static links remain usable without JavaScript.
{
  const header = document.querySelector(".project-bar");
  const links = header.querySelector(".project-links");
  const here = header.dataset.section;
  const items = [
    ["namensatlas", "Namensatlas"], ["personen", "Personen"],
    ["fruehregister", "1416–1849"], ["patentregister", "1850–1899"], ["patentregister-1900", "1900–1919"], ["patentregister-1920", "1920–1939"], ["patentregister-1940", "1940–1959"], ["patentregister-1960", "1960–2025"],
    ["zeitreise", "3D-Zeitreise"], ["ki-register", "KI-Register"]
  ];
  if (here === "weltkarte") {
    items.splice(1, 0, ["namensatlas?ansicht=zeitreihe", "Zeitreihe"], ["namensatlas?ansicht=familien", "Familien"]);
  }
  const other = [
    ["chronik", "Erfindungen seit der Antike"], ["bestand", "Patentbestand"],
    ["jahresnamen", "Namen pro Jahr"], ["herkunft", "Namensräume im Zeitverlauf"],
    ["namensvergleich", "Bevölkerungsvergleich"], ["berufsvergleich", "Berufsvergleich"],
    ["konzentration", "Konzentration"], ["vornamen", "Vornamen"],
    ["niederlande-1947", "Niederlande 1947"], ["pruefung-1905.html", "Prüfung 1905"]
  ];
  function anchor([key, label]) {
    const a = document.createElement("a");
    a.href = "/erfinder/" + key;
    a.textContent = label;
    if (key.startsWith("namensatlas?")) a.dataset.back = key.split("=")[1];
    if (key === "fruehregister") a.title = "Frühregister 1416–1849";
    if (key === "patentregister") a.title = "Internationale Patentakten 1850–1899";
    if (key === "patentregister-1960") a.title = "Internationale Patentstichprobe 1960–2025";
    if (key === "patentregister-1940") a.title = "Internationale Patentakten 1940–1959";
    if (key === "patentregister-1920") a.title = "Internationale Patentakten 1920–1939";
    if (key === "patentregister-1900") a.title = "Internationale Patentakten 1900–1919";
    if (key === here) a.setAttribute("aria-current", "page");
    if (key === "zeitreise" && here === "namensatlas") {
      a.id = "world-3d";
      a.href += "?blick=worlds&stufe=breit#zeit";
    }
    return a;
  }
  const shortcuts = [...links.querySelectorAll('a[href^="#"]')];
  const more = document.createElement("details");
  const toggle = document.createElement("summary");
  const grid = document.createElement("div");
  const active = other.find(([path]) => path === here);
  toggle.textContent = active ? active[1] : "Mehr";
  toggle.setAttribute("aria-label", "Alle Bereiche des Erfinderprojekts");
  if (active) toggle.className = "current";
  grid.className = "project-list";
  const mainLinks = items.map(anchor);
  for (const [heading, nodes] of [
    ["Atlas und Register", items.map(anchor)],
    ["Weitere Auswertungen", other.map(anchor)],
    ["Auf dieser Seite", shortcuts]
  ]) {
    if (!nodes.length) continue;
    const col = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = heading;
    col.append(title, ...nodes);
    grid.append(col);
  }
  more.append(toggle, grid);
  links.replaceChildren(...mainLinks, more);
  function close(restore) {
    if (!more.open) return;
    more.open = false;
    if (restore) toggle.focus();
  }
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") close(true);
  });
  document.addEventListener("click", e => {
    if (!more.contains(e.target) || e.target.closest("a")) close(false);
  });
  document.addEventListener("focusin", e => {
    if (!more.contains(e.target)) close(false);
  });
}
