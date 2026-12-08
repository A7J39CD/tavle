// Vær fra MET Norway (api.met.no) – samme data som yr.no.
(function () {
  const API = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
  const tz = "Europe/Oslo";
  const hourFmt = new Intl.DateTimeFormat("nb-NO", { hour: "2-digit", timeZone: tz });
  const dayFmt = new Intl.DateTimeFormat("nb-NO", { weekday: "short", timeZone: tz });
  const dateKeyFmt = new Intl.DateTimeFormat("sv-SE", { timeZone: tz }); // YYYY-MM-DD
  const localHour = (d) => Number(hourFmt.format(d));

  const icon = (code) =>
    code ? `<img class="wicon" src="icons/${code}.svg" alt="${code.replace(/_/g, " ")}" loading="lazy">` : "";
  const temp = (t) => `<span class="${t < 0 ? "cold" : "warm"}">${Math.round(t)}°</span>`;

  function dailySummary(series) {
    const days = new Map();
    for (const p of series) {
      const d = new Date(p.time);
      const key = dateKeyFmt.format(d);
      if (!days.has(key)) days.set(key, { date: d, min: Infinity, max: -Infinity, precip: 0, symbol: null, symbolHourDiff: 99 });
      const day = days.get(key);
      const t = p.data.instant.details.air_temperature;
      day.min = Math.min(day.min, t);
      day.max = Math.max(day.max, t);
      const n1 = p.data.next_1_hours, n6 = p.data.next_6_hours;
      if (n1) day.precip += n1.details?.precipitation_amount || 0;
      else if (n6 && localHour(d) % 6 === 0) day.precip += n6.details?.precipitation_amount || 0;
      // symbol nærmest kl. 12
      const sym = n6?.summary?.symbol_code || n1?.summary?.symbol_code;
      const diff = Math.abs(localHour(d) - 12);
      if (sym && diff < day.symbolHourDiff) { day.symbol = sym; day.symbolHourDiff = diff; }
    }
    return [...days.values()];
  }

  function render(loc, json) {
    const series = json.properties.timeseries;
    const now = series[0];
    const d = now.data.instant.details;
    const n1 = now.data.next_1_hours;
    const hours = series.slice(1, 7);
    const days = dailySummary(series).slice(1, 5);

    return `
      <a class="wcard" href="${loc.yr}" target="_blank" rel="noopener">
        <div class="wnow">
          <div>
            <div class="wname">${loc.name}</div>
            <div class="wtemp">${temp(d.air_temperature)}</div>
          </div>
          ${icon(n1?.summary?.symbol_code).replace("wicon", "wicon big")}
        </div>
        <div class="wdetails">
          <span>💨 ${d.wind_speed.toFixed(1)} m/s</span>
          <span>💧 ${(n1?.details?.precipitation_amount ?? 0).toFixed(1)} mm</span>
          <span>💦 ${Math.round(d.relative_humidity)} %</span>
        </div>
        <div class="whours">
          ${hours.map((p) => `
            <div class="wcell">
              <div class="wlabel">${hourFmt.format(new Date(p.time))}</div>
              ${icon(p.data.next_1_hours?.summary?.symbol_code)}
              <div>${temp(p.data.instant.details.air_temperature)}</div>
            </div>`).join("")}
        </div>
        <div class="wdays">
          ${days.map((day) => `
            <div class="wcell">
              <div class="wlabel">${dayFmt.format(day.date)}</div>
              ${icon(day.symbol)}
              <div>${temp(day.max)} <span class="muted">${Math.round(day.min)}°</span></div>
              <div class="muted small">${day.precip.toFixed(1)} mm</div>
            </div>`).join("")}
        </div>
      </a>`;
  }

  async function loadOne(loc) {
    const url = `${API}?lat=${loc.lat.toFixed(4)}&lon=${loc.lon.toFixed(4)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return render(loc, await res.json());
  }

  window.loadWeather = async function () {
    const el = document.getElementById("weather");
    const results = await Promise.allSettled(CONFIG.weather.map(loadOne));
    el.innerHTML = results
      .map((r, i) => r.status === "fulfilled"
        ? r.value
        : `<div class="wcard error">Kunne ikke hente vær for ${CONFIG.weather[i].name}.</div>`)
      .join("");
  };
})();
