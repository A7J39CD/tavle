(function () {
  const tz = "Europe/Oslo";
  const clockFmt = new Intl.DateTimeFormat("nb-NO", { hour: "2-digit", minute: "2-digit", timeZone: tz });
  const dateFmt = new Intl.DateTimeFormat("nb-NO", { weekday: "long", day: "numeric", month: "long", timeZone: tz });

  function tick() {
    const now = new Date();
    document.getElementById("clock").textContent = clockFmt.format(now);
    const d = dateFmt.format(now);
    document.getElementById("date").textContent = d.charAt(0).toUpperCase() + d.slice(1);
  }

  tick();
  setInterval(tick, 10_000);

  loadWeather();
  loadDepartures();
  loadNews();

  setInterval(loadWeather, 15 * 60_000);
  setInterval(loadNews, 5 * 60_000);
})();
