(() => {
  "use strict";

  const errorMessage = document.querySelector(".recent-error");
  if (!window.d3 || !Array.isArray(window.VIENNA_RECENT_DAILY)) {
    if (errorMessage) errorMessage.hidden = false;
    return;
  }

  const d3 = window.d3;
  const svg = d3.select(".recent-chart svg");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parseDate = d3.utcParse("%Y-%m-%d");
  // Sprache: /shared/biest-lang.js stellt L("Deutsch", "English") und BIEST_LANG bereit
  const L = typeof window.L === "function" ? window.L : (de) => de;
  const isEnglish = window.BIEST_LANG === "en";
  const locale = isEnglish ? "en-GB" : "de-AT";
  const numberOne = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const numberZero = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const fullDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const dayMonth = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  const monthYear = new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const shortDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  const elements = {
    peakTemperature: document.getElementById("recent-peak-temperature"),
    peakDate: document.getElementById("recent-peak-date"),
    sunLabel: document.getElementById("recent-sun-label"),
    sunTotal: document.getElementById("recent-sun-total"),
    sunPeriod: document.getElementById("recent-sun-period"),
    latestDate: document.getElementById("recent-latest-date"),
    liveStatus: document.getElementById("recent-live-status"),
    freshness: document.getElementById("recent-freshness"),
    periodLabel: document.getElementById("recent-period-label"),
    period: document.getElementById("recent-period"),
    temperatureLabel: document.getElementById("recent-temperature-label"),
    temperature: document.getElementById("recent-temperature"),
    temperatureDetail: document.getElementById("recent-temperature-detail"),
    sunshineLabel: document.getElementById("recent-sunshine-label"),
    sunshine: document.getElementById("recent-sunshine"),
    sunshineDetail: document.getElementById("recent-sunshine-detail"),
  };

  let daily = normaliseRows(window.VIENNA_RECENT_DAILY);
  let mode = "week";
  let selectedDate = daily.at(-1).date;
  let resizeFrame = 0;
  let runtime = null;

  function normaliseRows(rows) {
    return rows
      .map((row) => ({
        date: parseDate(row[0]),
        dateKey: row[0],
        temperature: row[1],
        sunshine: row[2],
      }))
      .filter((row) => row.date && (row.temperature !== null || row.sunshine !== null));
  }

  function aggregateWeeks(rows) {
    const groups = d3.group(rows, (row) => +d3.utcMonday.floor(row.date));
    return Array.from(groups, ([timestamp, values]) => {
      const temperatureValues = values.filter((row) => row.temperature !== null);
      const sunshineValues = values.filter((row) => row.sunshine !== null);
      const hottest = temperatureValues.length
        ? d3.greatest(temperatureValues, (row) => row.temperature)
        : null;
      const start = new Date(Number(timestamp));
      const end = d3.utcDay.offset(start, 6);

      return {
        date: start,
        end,
        temperature: hottest ? hottest.temperature : null,
        temperatureDate: hottest ? hottest.date : null,
        sunshine: sunshineValues.length ? d3.sum(sunshineValues, (row) => row.sunshine) : null,
        temperatureCount: temperatureValues.length,
        sunshineCount: sunshineValues.length,
      };
    }).sort((a, b) => a.date - b.date);
  }

  function currentSeries() {
    return mode === "day" ? daily : aggregateWeeks(daily);
  }

  function formatWeek(start, end) {
    const sameMonth = start.getUTCFullYear() === end.getUTCFullYear()
      && start.getUTCMonth() === end.getUTCMonth();
    const sameYear = start.getUTCFullYear() === end.getUTCFullYear();

    if (sameMonth) {
      const month = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(end);
      return isEnglish
        ? `${start.getUTCDate()}–${end.getUTCDate()} ${month} ${end.getUTCFullYear()}`
        : `${start.getUTCDate()}. bis ${end.getUTCDate()}. ${month} ${end.getUTCFullYear()}`;
    }

    if (sameYear) {
      return isEnglish
        ? `${dayMonth.format(start)} – ${fullDate.format(end)}`
        : `${dayMonth.format(start)} bis ${fullDate.format(end)}`;
    }

    return isEnglish
      ? `${fullDate.format(start)} – ${fullDate.format(end)}`
      : `${fullDate.format(start)} bis ${fullDate.format(end)}`;
  }

  function availableText(count) {
    if (count === 7) return L("7 Tageswerte verfügbar", "7 daily values available");
    if (count === 1) return L("1 von 7 Tageswerten verfügbar", "1 of 7 daily values available");
    return L(`${count} von 7 Tageswerten verfügbar`, `${count} of 7 daily values available`);
  }

  function updateSummary() {
    const temperatureRows = daily.filter((row) => row.temperature !== null);
    const sunshineRows = daily.filter((row) => row.sunshine !== null);
    const peak = d3.greatest(temperatureRows, (row) => row.temperature);
    const lastTemperature = temperatureRows.at(-1);
    const lastSunshine = sunshineRows.at(-1);
    const latest = lastTemperature.date > lastSunshine.date ? lastTemperature : lastSunshine;
    const year = lastSunshine.date.getUTCFullYear();
    const yearStart = d3.utcYear.floor(lastSunshine.date);
    const days = sunshineRows.filter((row) => row.date >= yearStart);
    const complete = days.length === d3.utcDay.count(yearStart, lastSunshine.date) + 1;

    elements.peakTemperature.textContent = `${numberOne.format(peak.temperature)} °C`;
    elements.peakDate.textContent = fullDate.format(peak.date);
    elements.sunLabel.textContent = L(`Sonnenstunden ${year}`, `Sunshine hours ${year}`);
    elements.sunTotal.textContent = `${numberOne.format(d3.sum(days, (row) => row.sunshine))} h`;
    elements.sunPeriod.textContent = complete
      ? dayMonth.formatRange(yearStart, lastSunshine.date)
      : L(`Teilsumme aus ${days.length} Tagen`, `Partial sum for ${days.length} days`);
    elements.latestDate.textContent = shortDate.format(latest.date);
    elements.freshness.textContent = L(
      `Temperatur bis ${fullDate.format(lastTemperature.date)}, Sonne bis ${fullDate.format(lastSunshine.date)}`,
      `Temperature up to ${fullDate.format(lastTemperature.date)}, sunshine up to ${fullDate.format(lastSunshine.date)}`
    );
  }

  function updateReader(item) {
    // Keep the selected day when switching to its week and back.
    if (mode === "day" || selectedDate < item.date || selectedDate > item.end) {
      selectedDate = item.date;
    }

    if (mode === "day") {
      elements.periodLabel.textContent = L("Ausgewählter Tag", "Selected day");
      elements.period.textContent = fullDate.format(item.date);
      elements.temperatureLabel.textContent = L("Tagesmaximum", "Daily maximum");
      elements.temperature.textContent = item.temperature === null
        ? "–"
        : `${numberOne.format(item.temperature)} °C`;
      elements.temperatureDetail.textContent = item.temperature === null
        ? L("noch nicht verfügbar", "not yet available")
        : L("Maximaltemperatur in 2 m Höhe", "Maximum temperature at 2 m height");
      elements.sunshineLabel.textContent = L("Sonnenstunden", "Sunshine hours");
      elements.sunshine.textContent = item.sunshine === null
        ? "–"
        : `${numberOne.format(item.sunshine)} h`;
      elements.sunshineDetail.textContent = item.sunshine === null
        ? L("noch nicht verfügbar", "not yet available")
        : L("Tagessumme", "Daily total");
      return;
    }

    elements.periodLabel.textContent = L("Ausgewählte Woche", "Selected week");
    elements.period.textContent = formatWeek(item.date, item.end);
    elements.temperatureLabel.textContent = L("Wochenmaximum", "Weekly maximum");
    elements.temperature.textContent = item.temperature === null
      ? L("in Prüfung", "under review")
      : `${numberOne.format(item.temperature)} °C`;
    elements.temperatureDetail.textContent = item.temperatureDate
      ? L(`am ${dayMonth.format(item.temperatureDate)}`, `on ${dayMonth.format(item.temperatureDate)}`)
      : availableText(item.temperatureCount);
    elements.sunshineLabel.textContent = L("Sonne in der Woche", "Weekly sunshine");
    elements.sunshine.textContent = item.sunshine === null
      ? L("in Prüfung", "under review")
      : `${numberOne.format(item.sunshine)} h`;
    elements.sunshineDetail.textContent = availableText(item.sunshineCount);
  }

  function updateSelection(item, index) {
    updateReader(item);
    if (!runtime) return;

    const xPosition = runtime.x(item.date);
    runtime.guide
      .attr("display", null)
      .attr("x1", xPosition)
      .attr("x2", xPosition);

    if (item.temperature !== null) {
      runtime.marker
        .attr("display", null)
        .attr("cx", xPosition)
        .attr("cy", runtime.yTemperature(item.temperature));
    } else {
      runtime.marker.attr("display", "none");
    }

    runtime.bars.classed("is-selected", (_, barIndex) => barIndex === index);
  }

  function render() {
    const values = currentSeries();
    const node = svg.node();
    const width = Math.max(300, Math.round(node.getBoundingClientRect().width));
    const compact = width < 620;
    const height = compact ? 340 : 410;
    const margin = {
      top: 28,
      right: compact ? 41 : 56,
      bottom: 43,
      left: compact ? 42 : 56,
    };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const temperatureValues = values.filter((item) => item.temperature !== null);
    const sunshineValues = values.filter((item) => item.sunshine !== null);
    const temperatureExtent = d3.extent(temperatureValues, (item) => item.temperature);
    const temperatureSpan = temperatureExtent[1] - temperatureExtent[0] || 1;
    const maximumSunshine = d3.max(sunshineValues, (item) => item.sunshine) || 1;
    const x = d3
      .scaleUtc()
      .domain([
        values[0].date,
        mode === "week" ? values.at(-1).end : values.at(-1).date,
      ])
      .range([margin.left, width - margin.right]);
    const yTemperature = d3
      .scaleLinear()
      .domain([
        temperatureExtent[0] - temperatureSpan * 0.08,
        temperatureExtent[1] + temperatureSpan * 0.1,
      ])
      .nice()
      .range([height - margin.bottom, margin.top]);
    const ySunshine = d3
      .scaleLinear()
      .domain([0, maximumSunshine * 1.14])
      .nice()
      .range([height - margin.bottom, margin.top]);
    const barWidth = Math.max(
      1,
      Math.min(mode === "day" ? 3 : 13, (innerWidth / values.length) * 0.68)
    );

    svg.selectAll(":scope > :not(title, desc)").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    svg
      .append("g")
      .attr("class", "grid")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(yTemperature).ticks(6).tickSize(-innerWidth).tickFormat(""));

    const bars = svg
      .append("g")
      .selectAll("rect.sun-bar")
      .data(values)
      .join("rect")
      .attr("class", "sun-bar")
      .attr("x", (item) => x(item.date) - barWidth / 2)
      .attr("y", (item) => item.sunshine === null ? ySunshine(0) : ySunshine(item.sunshine))
      .attr("width", barWidth)
      .attr("height", (item) => item.sunshine === null ? 0 : ySunshine(0) - ySunshine(item.sunshine));

    svg
      .append("path")
      .datum(values)
      .attr("class", "temperature-path")
      .attr(
        "d",
        d3
          .line()
          .defined((item) => item.temperature !== null)
          .curve(mode === "week" ? d3.curveMonotoneX : d3.curveLinear)
          .x((item) => x(item.date))
          .y((item) => yTemperature(item.temperature))
      );

    const months = d3.utcMonth.count(...x.domain());
    const tickMonths = [1, 2, 3, 6, 12, 24].find((step) => innerWidth * step >= months * 60) || 36;
    svg
      .append("g")
      .attr("class", "axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(d3.utcMonth.every(tickMonths))
          .tickSize(0)
          .tickPadding(12)
          .tickFormat((date) => monthYear.format(date))
      );

    svg
      .append("g")
      .attr("class", "axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(
        d3
          .axisLeft(yTemperature)
          .ticks(6)
          .tickSize(0)
          .tickPadding(9)
          .tickFormat((value) => numberZero.format(value))
      );

    svg
      .append("g")
      .attr("class", "axis")
      .attr("transform", `translate(${width - margin.right},0)`)
      .call(
        d3
          .axisRight(ySunshine)
          .ticks(6)
          .tickSize(0)
          .tickPadding(9)
          .tickFormat((value) => numberZero.format(value))
      );

    svg
      .append("text")
      .attr("class", "axis-title")
      .attr("fill", "#f06d4f")
      .attr("x", margin.left)
      .attr("y", 12)
      .attr("text-anchor", "start")
      .text("°C");

    svg
      .append("text")
      .attr("class", "axis-title")
      .attr("fill", "#d4a853")
      .attr("x", width - margin.right)
      .attr("y", 12)
      .attr("text-anchor", "end")
      .text(mode === "day" ? L("h pro Tag", "h per day") : L("h pro Woche", "h per week"));

    const guide = svg
      .append("line")
      .attr("class", "recent-guide")
      .attr("y1", margin.top)
      .attr("y2", height - margin.bottom)
      .attr("display", "none");
    const marker = svg
      .append("circle")
      .attr("class", "temperature-point")
      .attr("r", 4.5)
      .attr("display", "none");

    runtime = { x, yTemperature, guide, marker, bars };
    const bisector = d3.bisector((item) => item.date).center;
    svg
      .append("rect")
      .attr("x", margin.left)
      .attr("y", margin.top)
      .attr("width", innerWidth)
      .attr("height", innerHeight)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("pointermove pointerdown", function (event) {
        const [pointerX] = d3.pointer(event, node);
        const index = bisector(values, x.invert(pointerX));
        updateSelection(values[index], index);
      });

    const selectedIndex = bisector(values, mode === "week" ? d3.utcMonday.floor(selectedDate) : selectedDate);
    updateSelection(values[selectedIndex], selectedIndex);

    if (!reduceMotion) {
      svg
        .style("opacity", 0.45)
        .style("transform", "translateY(4px)")
        .transition()
        .duration(220)
        .style("opacity", 1)
        .style("transform", "translateY(0)");
    }
  }

  function rowsFromApi(payload) {
    const feature = payload.features && payload.features[0];
    const parameters = feature && feature.properties && feature.properties.parameters;
    if (!parameters || !parameters.tlmax || !parameters.so_h) return [];

    return payload.timestamps.map((stamp, index) => [
      stamp.slice(0, 10),
      parameters.tlmax.data[index],
      parameters.so_h.data[index],
      parameters.rr?.data[index] ?? null,
    ]);
  }

  async function refreshFromGeoSphere() {
    const query = new URLSearchParams({
      parameters: "tlmax,so_h,rr",
      start: "2025-01-01",
      end: new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Vienna" }).format(new Date()),
      station_ids: "105",
      output_format: "geojson",
    });
    const url = `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1d?${query}`;

    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const rows = rowsFromApi(payload);
      const refreshed = normaliseRows(rows);
      // A stale or truncated API response must not replace the saved observations.
      if (daily.some((row, i) => row.dateKey !== refreshed[i]?.dateKey
        || (row.temperature !== null && refreshed[i].temperature === null)
        || (row.sunshine !== null && refreshed[i].sunshine === null))) {
        throw new Error("Unvollständige Messreihe");
      }

      const previousLatest = daily.at(-1).date;
      daily = refreshed;
      window.VIENNA_RECENT_DAILY = rows;
      window.dispatchEvent(new Event("vienna-readings"));
      if (+selectedDate === +previousLatest) selectedDate = daily.at(-1).date;
      elements.liveStatus.textContent = L("aktuell aus GeoSphere geladen", "loaded live from GeoSphere");
      updateSummary();
      render();
    } catch {
      const updated = parseDate(window.VIENNA_RECENT_UPDATED);
      elements.liveStatus.textContent = updated
        ? L(`Datenstand vom ${fullDate.format(updated)}`, `Data as of ${fullDate.format(updated)}`)
        : L("eingebetteter Datenstand", "embedded data snapshot");
    }
  }

  document.querySelectorAll("[data-recent-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.recentMode;
      if (nextMode === mode) return;
      mode = nextMode;
      document.querySelectorAll("[data-recent-mode]").forEach((candidate) => {
        candidate.setAttribute("aria-pressed", String(candidate.dataset.recentMode === mode));
      });
      render();
    });
  });

  updateSummary();
  render();
  refreshFromGeoSphere();

  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(render);
  });
  const chart = document.querySelector(".recent-chart");
  if (chart) resizeObserver.observe(chart);
})();
