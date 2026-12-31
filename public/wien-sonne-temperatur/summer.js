(() => {
  "use strict";
  const { L, BIEST_LOCALE: locale, SUMMER_PERIODS: series } = window;
  const $ = id => document.getElementById(id);
  const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const cities = {
    wien: L("Wien · Hohe Warte", "Vienna · Hohe Warte"),
    bremen: L("Bremen · Deutschland", "Bremen · Germany"),
    lyon: L("Lyon-Bron · Frankreich", "Lyon-Bron · France"),
    newyork: L("New York · Central Park", "New York · Central Park")
  };
  const gaps = {
    wien: L("Je Zeitraum liegen 20 vollständige Sommer vor.", "Each period has 20 complete summers."),
    bremen: L("Für 1881–1900 liegen Temperaturwerte für 11 vollständige Sommer ab 1890 vor. Für die Sonne fehlen die Messwerte. Die drei späteren Zeiträume sind vollständig.",
      "For 1881–1900, there are 11 complete summers of temperatures from 1890 and no sunshine readings. The other three periods are complete."),
    lyon: L("Für 1881–1900 fehlen Messwerte. Für alle drei späteren Zeiträume liegen jeweils 20 vollständige Sommer vor. Ein Teil der Sonnenwerte ist vorläufig.",
      "No observations are available for 1881–1900. Each of the three later periods has 20 complete summers. Some sunshine readings are provisional."),
    newyork: L("Die Sonnenstunden sind für 12 Sommer zwischen 1961 und 1980 und für 11 Sommer zwischen 1981 und 2000 vollständig erfasst. Für 1881–1900 und 2006–2025 fehlen diese Daten. Die Temperaturwerte umfassen im ersten Zeitraum 19 Sommer, danach jeweils 20.",
      "Sunshine records cover 12 complete summers in 1961–1980 and 11 in 1981–2000. Neither the first nor the last period has a complete summer of sunshine readings. Temperature records cover 19 summers in the first period and 20 in each of the others.")
  };
  const buttons = Array.from($("summer-stations").querySelectorAll("button"));
  const label = row => row.start + "–" + (row.start + 19);
  const element = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function ranges(years) {
    const chunks = [];
    for (const year of years) {
      const current = chunks.at(-1);
      if (current && current[1] + 1 === year) current[1] = year;
      else chunks.push([year, year]);
    }
    return chunks.map(([a, b]) => a === b ? a : a + "–" + b).join(", ") || "–";
  }
  function show(key) {
    const rows = series[key];
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.station === key));
    $("summer-station").textContent = cities[key] + L(" · Juni bis August", " · June to August");
    $("summer-gaps").textContent = gaps[key];
    $("summer-averages").replaceChildren(...rows.map(row => {
      const tr = element("tr");
      const heading = element("th", label(row));
      heading.scope = "row";
      tr.append(heading, element("td", row.hours == null ? "–" : Math.round(row.hours) + " h"),
        element("td", row.peak == null ? "–" : decimal.format(row.peak) + " °C"),
        element("td", row.hot == null ? "–" : decimal.format(row.hot)));
      return tr;
    }));
    $("summer-bars").replaceChildren(...rows.map(row => {
      const line = element("div", null, "summer-line");
      line.setAttribute("role", "listitem");
      line.append(element("span", label(row)));
      if (row.count) {
        const pct = 100 * row.hits / row.count;
        const track = element("div", null, "summer-track");
        const fill = element("div");
        fill.style.width = pct + "%";
        track.append(fill);
        line.append(track, element("strong", decimal.format(pct) + L(" %", "%")),
          element("span", row.hits + L(" von ", " of ") + row.count + L(" Tagen", " days"), "summer-count"));
      } else {
        line.append(element("span", L("Keine vollständigen Sonnendaten", "No complete sunshine records"), "summer-empty"));
      }
      return line;
    }));
    $("summer-coverage").replaceChildren(...rows.map(row => {
      const info = element("p");
      info.append(element("strong", label(row)), element("span", L("Temperatur ", "Temperature ") + ranges(row.temperatures)),
        element("span", L("Sonne ", "Sunshine ") + ranges(row.sunshine)));
      return info;
    }));
  }
  for (const button of buttons) button.addEventListener("click", () => {
    const key = button.dataset.station;
    show(key);
    const url = new URL(location.href);
    url.searchParams.set("station", key);
    url.hash = "sommervergleich";
    history.replaceState(history.state, "", url);
  });
  const key = new URLSearchParams(location.search).get("station");
  show(Object.hasOwn(cities, key) ? key : "wien");
})();
