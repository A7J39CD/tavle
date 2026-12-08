// Avgangstavler fra mon.ruter.no, vist som innebygde rammer.
(function () {
  window.loadDepartures = function () {
    const el = document.getElementById("departures");
    el.innerHTML = CONFIG.departures
      .map((d) => `
        <div class="board">
          <div class="board-head">
            <h3>${d.name}</h3>
            <a href="${d.url}" target="_blank" rel="noopener" title="Åpne i fullskjerm">↗</a>
          </div>
          <iframe src="${d.url}" title="Avganger fra ${d.name}" loading="lazy"></iframe>
        </div>`)
      .join("");
  };
})();
