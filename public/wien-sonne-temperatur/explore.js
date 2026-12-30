(() => {
  "use strict";
  const { d3, L } = window;
  const $ = id => document.getElementById(id);
  const locale = window.BIEST_LOCALE;
  const one = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const dateText = options => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options });
  const dayMonth = dateText({ day: "numeric", month: "long" });
  const full = dateText({ day: "numeric", month: "long", year: "numeric" });
  const short = dateText({ month: "short" });
  const long = dateText({ month: "long" });
  const date = (year, month, day = 1) => new Date(Date.UTC(year, month, day));
  const iso = d => d.toISOString().slice(0, 10);
  const calendarDays = year => Array.from({ length: date(year, 1, 29).getUTCMonth() === 1 ? 366 : 365 },
    (_, i) => date(year, 0, i + 1));
  const nonLeap = calendarDays(2001);
  const leap = calendarDays(2000);
  const months = Array.from({ length: 12 }, (_, i) => date(2000, i));
  const key = d => d.getUTCMonth() * 32 + d.getUTCDate();
  const data = new Map();
  let first, last, lastDay;
  const colors = ["#f1bc60", "#85c4cd", "#bcbab2"];
  const sign = n => (n > 0 ? "+" : "") + one.format(n);
  const temp = t => one.format(t) + " °C";
  const countText = n => n === 1 ? L("1 Tag", "1 day") : n + L(" Tage", " days");

  function switcher(id, change) {
    const buttons = Array.from($(id).querySelectorAll("button"));
    buttons.forEach((b, i) => b.onclick = () => {
      buttons.forEach(el => el.setAttribute("aria-pressed", String(el === b)));
      change(i);
    });
  }

  function mergeRecent() {
    for (const [stamp, t, s, r] of window.VIENNA_RECENT_DAILY) {
      if (t == null && s == null && r == null) continue;
      const d = new Date(stamp);
      const year = d.getUTCFullYear();
      if (!data.has(year)) data.set(year, new Map());
      const rows = data.get(year);
      const prior = rows.get(key(d));
      rows.set(key(d), [t ?? prior?.[0] ?? null, s ?? prior?.[1] ?? null, r ?? prior?.[2] ?? null]);
      if (stamp > lastDay) lastDay = stamp;
    }
  }

  // Cumulative totals use identical month/day positions even in leap years.
  function totals(year, metric) {
    const result = [];
    let sum = 0;
    for (const d of nonLeap) {
      const row = data.get(year)?.get(key(d));
      const v = row?.[metric ? 0 : 1];
      if (v == null) break;
      sum += metric === 0 ? Math.round(v * 10) : Number(v >= (metric === 1 ? 30 : 35));
      result.push(metric === 0 ? sum / 10 : sum);
    }
    return result;
  }

  function comparison() {
    const target = $("target-year"), slider = $("cutoff"), chart = d3.select("#year-plot");
    const cells = document.querySelectorAll(".year-values > div");
    let metric = 0, lines, cursor, dots, x, y;
    const normal = [0, 1, 2].map(m => {
      const samples = d3.range(1991, 2021).map(year => totals(year, m));
      if (samples.some(a => a.length !== 365)) throw Error("Incomplete reference series");
      return nonLeap.map((_, i) => d3.mean(samples, a => a[i]));
    });

    function read() {
      const i = +slider.value;
      const values = lines.map(line => line[i]);
      const unit = metric ? "" : " h";
      values.forEach((v, j) => {
        cells[j].querySelector("strong").textContent = v == null ? "–" :
          (metric && j < 2 ? String(v) : one.format(v)) + unit;
        dots[j].attr("display", v == null ? "none" : null).attr("cx", x(i)).attr("cy", v == null ? 0 : y(v));
      });
      cursor.attr("x1", x(i)).attr("x2", x(i));
      const label = dayMonth.formatRange(nonLeap[0], nonLeap[i]);
      slider.setAttribute("aria-valuetext", label);
      $("cutoff-label").textContent = label;
      const diff = values[0] - values[2];
      const delta = sign(Math.round(diff * 10) / 10) + (metric ? L(" Tage", " days") : " h");
      const prev = values[1] == null ? L(" Für das Vorjahr fehlen Messwerte.", " Missing readings for the preceding year.") : "";
      $("year-result").textContent = L(
        "Abweichung vom Mittel 1991–2020 bis " + dayMonth.format(nonLeap[i]) + " ",
        "Difference from the 1991–2020 average through " + dayMonth.format(nonLeap[i]) + " "
      ) + target.value + " · " + delta + prev;
    }

    function draw() {
      const w = chart.node().clientWidth, h = chart.node().clientHeight;
      if (!w || !lines) return;
      const max = d3.max(lines.flat()) || 1;
      const left = metric ? 32 : 46;
      x = d3.scaleLinear([0, Math.max(1, +slider.max)], [left, w - 13]);
      y = d3.scaleLinear([0, max], [h - 32, 18]).nice(5);
      chart.selectAll("*").remove();
      chart.append("g").attr("transform", "translate(" + left + ",0)")
        .call(d3.axisLeft(y).ticks(5).tickFormat(v => v.toLocaleString(locale)).tickSize(left + 13 - w).tickPadding(9));
      const ticks = nonLeap.map((d, i) => d.getUTCDate() === 1 && i <= +slider.max ? i : -1)
        .filter(i => i >= 0);
      const step = Math.max(1, Math.ceil(ticks.length * 52 / (w - left)));
      chart.append("g").attr("transform", "translate(0," + (h - 32) + ")")
        .call(d3.axisBottom(x).tickValues(ticks.filter((i, j) => j % step === 0 && x(i) < w - 22))
          .tickFormat(i => short.format(nonLeap[i])).tickSize(0).tickPadding(12));
      const path = d3.line().x((_, i) => x(i)).y(y);
      for (const j of [2, 1, 0]) {
        chart.append("path").attr("d", path(lines[j])).attr("fill", "none").attr("stroke", colors[j])
          .attr("stroke-width", j ? 1.8 : 2.8).attr("stroke-dasharray", j === 2 ? "5 4" : null);
      }
      cursor = chart.append("line").attr("y1", 10).attr("y2", h - 32).attr("stroke", "#fffc");
      dots = colors.map(c => chart.append("circle").attr("r", 4).attr("fill", c).attr("stroke", "#090908"));
      dots[0].raise();
      read();
    }

    function update(reset) {
      const year = +target.value;
      const focus = totals(year, metric);
      const n = focus.length;
      const atEnd = slider.value === slider.max;
      slider.max = n - 1;
      if (reset || atEnd) slider.value = n - 1;
      lines = [focus, totals(year - 1, metric).slice(0, n), normal[metric].slice(0, n)];
      cells[0].querySelector("span").textContent = year;
      cells[1].querySelector("span").textContent = year - 1;
      colors[0] = metric ? "#ff8264" : "#f1bc60";
      $("jahresvergleich").style.setProperty("--metric", colors[0]);
      draw();
    }

    function years() {
      const selected = target.value;
      target.replaceChildren();
      for (const year of Array.from(data.keys()).reverse()) {
        if (year > first && totals(year, metric).length) target.add(new Option(year, year));
      }
      if (selected && Array.from(target.options).some(o => o.value === selected)) target.value = selected;
      update(!selected);
    }
    target.onchange = () => update(true);
    switcher("year-metric", i => { metric = i; years(); });
    slider.oninput = read;
    $("cutoff-end").onclick = () => { slider.value = slider.max; read(); };
    chart.on("pointermove pointerdown", event => {
      slider.value = Math.round(x.invert(d3.pointer(event, chart.node())[0]));
      read();
    });
    new ResizeObserver(draw).observe(chart.node());
    years();
    return years;
  }


  function calendar() {
    const canvas = $("calendar"), ctx = canvas.getContext("2d"), input = $("calendar-date");
    const month = $("calendar-month"), cross = $("calendar-cross");
    const left = 38, top = 26;
    const missing = "#d77bb2", absent = "#080808";
    const palettes = [
      { stops: [-15, -5, 0, 10, 20, 30, 40], colors: ["#203166", "#326ba1", "#659fc3", "#d9dcc1", "#edbc6e", "#d35232", "#810e28"], unit: "°C" },
      { stops: [0, 2, 4, 6, 8, 10, 12, 16], colors: ["#1c2031", "#4d3e45", "#855031", "#b57329", "#d79432", "#f5b941", "#ffdc78", "#fff4d0"], unit: "h" },
      { stops: [0, 1, 5, 10, 20, 40, 80], colors: ["#284165", "#335d93", "#348cc2", "#35b9c9", "#65d9c4", "#b1f1d7", "#f5ffe7"], unit: "mm" }
    ];
    let metric = 0, columns, dx, dy, endYear;
    let selected = new Date(lastDay);

    function read() {
      const row = data.get(selected.getUTCFullYear())?.get(key(selected));
      const [t, s, r] = row || [];
      input.value = iso(selected);
      const rain = r == null ? "– mm" : r === -1 ? "0 mm" : r === 0 ? L("< 0,1 mm", "< 0.1 mm") : one.format(r) + " mm";
      const values = [t == null ? "– °C" : temp(t), s == null ? "– h" : one.format(s) + " h", rain];
      $("calendar-values").replaceChildren(...values.map((value, i) => {
        const el = document.createElement("span");
        el.textContent = value;
        el.classList.toggle("active", i === metric);
        return el;
      }));
      canvas.setAttribute("aria-label", full.format(selected) + " · " + values.join(" · "));
      const col = columns.findIndex(d => key(d) === key(selected));
      cross.style.left = left + (col + 0.5) * dx + "px";
      cross.style.top = top + (selected.getUTCFullYear() - first + 0.5) * dy + "px";
    }

    function choose(d) {
      if (!Number.isFinite(+d)) return;
      selected = new Date(d < date(first, 0) ? date(first, 0) : d > new Date(lastDay) ? lastDay : d);
      if (+month.value !== -1 && selected.getUTCMonth() !== +month.value) {
        month.value = selected.getUTCMonth();
        draw();
      } else read();
    }

    function draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w) return;
      input.max = lastDay;
      endYear = +lastDay.slice(0, 4);
      const ratio = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.scale(ratio, ratio);
      columns = leap.filter(d => +month.value === -1 || d.getUTCMonth() === +month.value);
      dx = (w - left - 2) / columns.length;
      dy = (h - top - 8) / (endYear - first + 1);
      const { stops, colors: range, unit } = palettes[metric];
      const scale = d3.scaleLinear(stops, range).clamp(true);
      const dry = "#191d24";
      const legend = $("calendar-legend");
      legend.replaceChildren();
      function swatch(label, color) {
        const item = document.createElement("span");
        item.style.setProperty("--swatch", color);
        item.textContent = label;
        legend.append(item);
      }
      if (metric === 2) swatch(L("trocken", "dry"), dry);
      stops.forEach((v, i) => swatch((metric === 2 && !v ? L("<0,1", "<0.1") : v)
        + (i === stops.length - 1 ? (metric === 2 ? "+" : "") + " " + unit : ""), range[i]));
      swatch(L("Messlücke", "Missing"), missing);
      ctx.font = "11px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#bdb9b0";
      columns.forEach((d, i) => {
        if (+month.value === -1 && d.getUTCDate() === 1) {
          ctx.fillText(w < 520 ? short.format(d)[0] : short.format(d), left + (i + 15) * dx, 14);
        } else if (+month.value !== -1 && (!i || (i + 1) % (w < 700 ? 5 : 2) === 0)) {
          ctx.fillText(i + 1, left + (i + 0.5) * dx, 14);
        }
      });
      const snap = n => Math.round(n * ratio) / ratio;
      ctx.textAlign = "left";
      let gaps = 0;
      const cache = new Map();
      for (let year = first; year <= endYear; year++) {
        const y = top + (year - first) * dy;
        if ((year % 10 === 0 && endYear - year > 3) || year === endYear) {
          ctx.fillStyle = "#bdb9b0";
          ctx.fillText(year, 1, y + dy / 2 + 4);
        }
        const rows = data.get(year);
        columns.forEach((d, i) => {
          const k = key(d);
          const v = rows?.get(k)?.[metric];
          const x = left + i * dx;
          if (!rows?.has(k)) ctx.fillStyle = absent;
          else if (v == null) {
            gaps++;
            ctx.fillStyle = missing;
          } else {
            if (!cache.has(v)) cache.set(v, v === -1 && metric === 2 ? dry : scale(v));
            ctx.fillStyle = cache.get(v);
          }
          ctx.fillRect(snap(x), snap(y), snap(x + dx) - snap(x) - (dx >= 4 ? 0.5 : 0), snap(y + dy) - snap(y) - 0.5);
        });
      }
      const until = full.format(new Date(lastDay));
      const gapsLabel = gaps === 1 ? L("1 fehlender Wert", "1 missing reading") : gaps + L(" fehlende Werte", " missing readings");
      $("calendar-note").textContent = L("Bis ", "Through ") + until + " · " + gapsLabel + L(
        " in dieser Ansicht. Schwarz bleiben der 29. Februar in normalen Jahren und Tage nach dem Datenstand. Niederschlag unter 0,1 mm zählt als Spur.",
        " in this view. Black marks 29 February in non-leap years and dates after the last observation. Precipitation below 0.1 mm is a trace."
      );
      read();
    }

    months.forEach((d, i) => month.add(new Option(long.format(d), i)));
    month.onchange = () => {
      if (+month.value !== -1) {
        const m = +month.value;
        let y = selected.getUTCFullYear();
        if (date(y, m) > new Date(lastDay)) y--;
        selected = date(y, m, Math.min(date(y, m + 1, 0).getUTCDate(), selected.getUTCDate()));
        if (iso(selected) > lastDay) selected = new Date(lastDay);
      }
      draw();
    };
    switcher("calendar-metric", i => { metric = i; draw(); });
    input.onchange = () => { if (input.value) choose(new Date(input.value)); else read(); };
    canvas.onpointermove = canvas.onpointerdown = e => {
      const [x, y] = d3.pointer(e, canvas);
      const col = columns[Math.floor((x - left) / dx)];
      const year = first + Math.floor((y - top) / dy);
      if (!col || !data.get(year)?.has(key(col))) return;
      const next = date(year, col.getUTCMonth(), col.getUTCDate());
      if (+next !== +selected) choose(next);
    };
    canvas.onkeydown = e => {
      const shift = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!shift) return;
      e.preventDefault();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") choose(d3.utcDay.offset(selected, shift));
      else {
        const y = selected.getUTCFullYear() + shift, m = selected.getUTCMonth();
        choose(date(y, m, Math.min(selected.getUTCDate(), date(y, m + 1, 0).getUTCDate())));
      }
    };
    new ResizeObserver(draw).observe(canvas);
    draw();
    return draw;
  }


  function sunshine() {
    const month = $("sun-month"), hours = $("sun-hours"), before = $("sun-before"), after = $("sun-after");
    months.forEach((d, i) => month.add(new Option(long.format(d), i)));
    month.value = 6;
    hours.add(new Option(L("ohne Sonne", "no sunshine"), -1));
    for (let h = 0; h <= 15; h++) {
      hours.add(new Option((h ? h : "> 0") + L(" bis unter ", " to under ") + (h + 1) + " h", h));
    }
    hours.value = 8;
    for (let y = first + 1; y <= last - 19; y++) {
      const label = y + "–" + (y + 19);
      if (y <= last - 39) before.add(new Option(label, y));
      if (y >= first + 21) after.add(new Option(label, y));
    }
    after.value = last - 19;
    const plot = d3.select("#sun-plot");
    const groups = plot.selectAll("div").data([0, 1]).join("div").attr("class", "sun-group");
    const label = groups.append("div");
    label.append("span");
    label.append("strong");
    label.append("small");
    groups.append("svg").attr("role", "img");

    // Index each period once. Both views use the same pairs, bins and eligibility rule.
    const bins = 17;
    const minDays = 20;
    const map = $("sun-map");
    const compact = window.matchMedia("(max-width: 750px)");
    const palette = d3.scaleLinear()
      .domain([-6, -3, 0, 3, 6])
      .range(["#91e5f6", "#326e94", "#303039", "#b44732", "#ffcb68"])
      .clamp(true);
    let matrix, peak, selected;

    function period(start) {
      const title = start + "–" + (start + 19);
      const groups = Array.from({ length: 12 * bins }, () => ({ title, points: [] }));
      for (let year = start; year < start + 20; year++) {
        for (const [k, [t, s]] of data.get(year)) {
          if (t == null || s == null) continue;
          const m = Math.floor(k / 32);
          const column = s === 0 ? 0 : Math.floor(s) + 1;
          groups[m * bins + column].points.push({ t, s, date: date(year, m, k % 32) });
        }
      }
      for (const group of groups) group.mean = d3.mean(group.points, p => p.t);
      return groups;
    }

    function position(el, m, column) {
      el.style.setProperty("--month", m + 2);
      el.style.setProperty("--hour", column + 2);
      map.append(el);
    }

    function inspect(cell) {
      const values = cell.stats.map(g => {
        const value = g.mean == null ? "" : temp(g.mean) + " · ";
        return g.title + "  " + value + countText(g.points.length);
      });
      const heading = document.createElement("b");
      heading.textContent = cell.name + "  ·  " + cell.difference;
      $("sun-readout").replaceChildren(heading, ...values.map(text => {
        const span = document.createElement("span");
        span.textContent = text;
        return span;
      }));
    }

    function select(cell) {
      if (selected) {
        selected.button.tabIndex = -1;
        selected.button.setAttribute("aria-pressed", "false");
      }
      selected = cell;
      cell.button.tabIndex = 0;
      cell.button.setAttribute("aria-pressed", "true");
      month.value = cell.m;
      hours.value = cell.column - 1;
      inspect(cell);
      draw();
    }

    function buildMap() {
      for (const o of before.options) o.disabled = +o.value + 20 > +after.value;
      for (const o of after.options) o.disabled = +o.value < +before.value + 20;
      const early = period(+before.value), late = period(+after.value);
      map.replaceChildren();
      const unit = document.createElement("span");
      unit.textContent = "h";
      position(unit, -1, -1);
      months.forEach((d, m) => {
        const label = document.createElement("span");
        label.textContent = short.format(d).replace(".", "");
        label.dataset.initial = label.textContent[0];
        position(label, m, -1);
      });
      for (let c = 0; c < bins; c++) {
        const label = document.createElement("span");
        label.textContent = c === 0 ? "0" : c === 1 ? "<1" : (c - 1) + "–" + c;
        position(label, -1, c);
      }
      matrix = early.map((a, i) => {
        const b = late[i], m = Math.floor(i / bins), column = i % bins;
        const name = long.format(months[m]) + " · " + hours.options[column].text;
        const eligible = Math.min(a.points.length, b.points.length) >= minDays;
        const empty = !a.points.length && !b.points.length;
        const delta = eligible ? b.mean - a.mean : null;
        const button = document.createElement("button");
        button.type = "button";
        button.tabIndex = -1;
        button.setAttribute("aria-pressed", "false");
        let difference;
        if (eligible) {
          const value = Math.abs(delta) < 0.05 ? one.format(0) : sign(delta);
          difference = value + " °C";
          button.textContent = value;
          const color = d3.color(palette(delta));
          button.style.backgroundColor = color;
          // Pick the higher-contrast foreground from black and white.
          const linear = [color.r, color.g, color.b].map(n => n <= 10 ? n / 3294.6 : ((n / 255 + 0.055) / 1.055) ** 2.4);
          const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
          button.style.color = luminance > 0.179 ? "#000" : "#fff";
        } else {
          difference = empty ? L("Keine Beobachtungen", "No observations") : L("Zu wenige Tage", "Too few days");
          button.className = empty ? "empty" : "sparse";
        }
        button.setAttribute("aria-label", [name, difference, a.title + " " + countText(a.points.length),
          b.title + " " + countText(b.points.length)].join(", "));
        const cell = { m, column, name, delta, difference, button, stats: [a, b] };
        button.onclick = () => select(cell);
        button.onpointerenter = event => { if (event.pointerType === "mouse") inspect(cell); };
        button.onkeydown = event => {
          const horizontal = compact.matches ? bins : 1;
          const vertical = compact.matches ? 1 : bins;
          const step = { ArrowRight: horizontal, ArrowLeft: -horizontal, ArrowDown: vertical, ArrowUp: -vertical }[event.key];
          if (!step) return;
          event.preventDefault();
          const next = matrix[i + step];
          if (!next || (Math.abs(step) === 1 && next.m !== m)) return;
          select(next);
          next.button.focus();
        };
        position(button, m, column);
        return cell;
      });
      peak = d3.greatest(matrix.filter(c => c.delta !== null), c => Math.abs(c.delta));
      $("sun-peak").hidden = !peak;
      if (peak) $("sun-peak-label").textContent = peak.name + "  ·  " + peak.difference + " ↘";
      select(!selected && peak ? peak : matrix[+month.value * bins + +hours.value + 1]);
    }
    $("sun-peak").onclick = () => select(peak);
    map.onpointerleave = () => inspect(selected);
    $("sun-periods").onchange = buildMap;
    $("sun-tools").onchange = () => select(matrix[+month.value * bins + +hours.value + 1]);

    function draw() {
      const stats = selected.stats;
      const all = stats.flatMap(group => group.points.map(p => p.t));
      const domain = all.length ? [d3.min(all) - 2, d3.max(all) + 2] : [0, 40];
      groups.each(function (j) {
        const group = d3.select(this), { title, mean, points } = stats[j];
        const pretty = mean == null ? "–" : temp(mean);
        group.select("span").text(title);
        group.select("strong").text(pretty);
        group.select("small").text(countText(points.length));
        const svg = group.select("svg");
        svg.selectAll("*").remove();
        svg.attr("aria-label", [title, pretty, countText(points.length)].join(", "));
        const w = svg.node().clientWidth;
        const x = d3.scaleLinear(domain, [20, w - 20]).nice(6);
        svg.append("g").attr("transform", "translate(0,91)")
          .call(d3.axisBottom(x).ticks(Math.min(10, Math.floor(w / 55))).tickSize(-79)
            .tickPadding(9).tickFormat(t => t.toLocaleString(locale) + "°"));
        if (!points.length) return;
        // Jitter is deterministic and purely vertical. The x coordinate is the observed high.
        svg.append("g").selectAll("circle").data(points).join("circle")
          .attr("cx", p => x(p.t)).attr("cy", (_, i) => 21 + (i * 0.618034 % 1) * 58)
          .attr("r", points.length > 120 ? 2.4 : 3.6).attr("fill", "currentColor").attr("opacity", 0.77)
          .append("title").text(p => full.format(p.date) + " · " + temp(p.t) + " · " + one.format(p.s) + " h");
        svg.append("line").attr("x1", x(mean)).attr("x2", x(mean)).attr("y1", 10).attr("y2", 91)
          .attr("stroke", "#fffbf0").attr("stroke-width", 2);
        svg.append("path").attr("d", "M-5,1H5L0,9Z").attr("transform", "translate(" + x(mean) + ",0)").attr("fill", "#fffbf0");
      });
      const [a, b] = stats;
      $("sun-result").textContent = selected.delta === null
        ? L("Zu wenige passende Tage für einen Vergleich. Wähle einen anderen Monat oder eine andere Sonnenscheindauer.",
          "Too few matching days to compare. Try another month or sunshine range.")
        : L("Differenz der mittleren Tageshöchstwerte von " + a.title + " zu " + b.title + " · ",
          "Change in average daily highs from " + a.title + " to " + b.title + " · ") + selected.difference;
    }
    buildMap();
    new ResizeObserver(draw).observe(plot.node());
  }

  async function init() {
    if (!d3) throw Error("Missing D3");
    const response = await fetch("/wien-sonne-temperatur/daily.json?v=20261231");
    if (!response.ok) throw Error("HTTP " + response.status);
    const archive = await response.json();
    for (const [year, values] of Object.entries(archive)) {
      const days = calendarDays(+year);
      if (values.length !== 3 * days.length) throw Error("Invalid year " + year);
      data.set(+year, new Map(days.map((day, i) => [key(day), values.slice(3 * i, 3 * i + 3)])));
    }
    first = +Object.keys(archive)[0];
    last = +Object.keys(archive).at(-1);
    lastDay = last + "-12-31";
    mergeRecent();
    $("explore-status").hidden = true;
    const years = comparison();
    const refreshCalendar = calendar();
    sunshine();
    // The plots above a deep link acquire their final height only after the archive loads.
    const anchor = document.getElementById(location.hash.slice(1));
    if (anchor?.matches("main section")) anchor.scrollIntoView({ behavior: "instant" });
    window.addEventListener("vienna-readings", () => {
      mergeRecent();
      years();
      refreshCalendar();
    });
  }

  init().catch(error => {
    console.error(error);
    $("explore-status").hidden = false;
    $("explore-status").textContent = L("Die Tagesdaten konnten nicht geladen werden. Bitte lade die Seite erneut.",
      "Could not load daily observations. Please reload the page.");
    document.querySelectorAll(".study").forEach(s => { s.hidden = true; });
  });
})();
