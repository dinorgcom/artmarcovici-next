const ticks = new Intl.NumberFormat("de-DE", {maximumFractionDigits: 2});
const regionalColor = "#b9a3ec";
const countyColor = "#a1d9ee";

export function drawTrend(canvas, series, selectedYear) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  const available = series.filter(point => point.factor !== null);
  const max = Math.max(1, ...available.map(point => point.factor));
  const magnitude = 10 ** Math.floor(Math.log10(max / 4));
  const step = Math.ceil(max / 4 / magnitude) * magnitude;
  const ceiling = Math.ceil(max / step) * step;
  const start = series[0].year;
  const end = series.at(-1).year;
  const left = width < 400 ? 37 : 49;
  const right = width - 18;
  const top = 14;
  const bottom = height - 23;
  const x = year => left + (year - start) / (end - start) * (right - left);
  const y = factor => bottom - factor / ceiling * (bottom - top);

  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ada393";
  ctx.strokeStyle = "#463d31";
  ctx.lineWidth = 1;
  for (let index = 0; index <= Math.round(ceiling / step); index += 1) {
    const value = index * step;
    const lineY = y(value);
    ctx.beginPath();
    ctx.moveTo(left, lineY);
    ctx.lineTo(right, lineY);
    ctx.stroke();
    ctx.fillText(`${ticks.format(value)}×`, left - 6, lineY);
  }
  const years = [start, end, 1950, 1976, 1990, 2010, 2000, 2020, 2005, 2015];
  const labels = [];
  ctx.textAlign = "center";
  for (const year of new Set(years)) {
    if (year < start || year > end) continue;
    const position = x(year);
    const half = ctx.measureText(String(year)).width / 2 + 3;
    if (labels.some(label => Math.abs(label.position - position) < label.half + half)) continue;
    labels.push({position, half});
    ctx.fillText(String(year), position, height - 7);
  }

  ctx.strokeStyle = "#655c4f";
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(x(selectedYear), top);
  ctx.lineTo(x(selectedYear), bottom);
  ctx.stroke();

  ctx.lineWidth = 2;
  for (let index = 1; index < series.length; index += 1) {
    const previous = series[index - 1];
    const point = series[index];
    if (previous.factor === null || point.factor === null || point.year - previous.year > 1 || Boolean(previous.historical) !== Boolean(point.historical)) continue;
    if (previous.county || point.county) continue;
    const fixed = point.mode === "fixed" || previous.mode === "early";
    ctx.strokeStyle = point.historical ? regionalColor : fixed ? "#ddbc7c" : "#7ac8bc";
    ctx.setLineDash(fixed ? [2, 5] : [6, 4]);
    ctx.beginPath();
    ctx.moveTo(x(previous.year), y(previous.factor));
    ctx.lineTo(x(point.year), y(point.factor));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const point of available) {
    const selected = point.year === selectedYear;
    if (!selected && point.mode !== "census" && point.mode !== "sample") continue;
    const px = x(point.year);
    const py = y(point.factor);
    if (point.mode === "sample") {
      const size = selected ? 6 : 5;
      ctx.beginPath();
      ctx.moveTo(px, py - size);
      ctx.lineTo(px + size, py);
      ctx.lineTo(px, py + size);
      ctx.lineTo(px - size, py);
      ctx.closePath();
      ctx.strokeStyle = "#ef8c74";
      ctx.lineWidth = 2;
      ctx.stroke();
      continue;
    }
    ctx.beginPath();
    const size = selected ? 5 : 3.5;
    if (point.county) {
      ctx.moveTo(px, py - size - 1);
      ctx.lineTo(px + size + 1, py + size);
      ctx.lineTo(px - size - 1, py + size);
      ctx.closePath();
    } else if (point.historical && point.mode === "census") ctx.rect(px - size, py - size, size * 2, size * 2);
    else ctx.arc(px, py, size, 0, Math.PI * 2);
    ctx.fillStyle = point.county ? countyColor : point.historical ? regionalColor : point.mode === "census" || point.mode === "fixed" ? "#ddbc7c" : "#7ac8bc";
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = "#f2e7d4";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}
