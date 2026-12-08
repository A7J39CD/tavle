// Nyheter fra data/news.json (oppdateres av GitHub Action).
(function () {
  let data = null;
  let active = localStorage.getItem("newsTab") || "all";

  const rtf = new Intl.RelativeTimeFormat("nb-NO", { numeric: "auto" });
  function ago(iso) {
    if (!iso) return "";
    const s = (new Date(iso) - Date.now()) / 1000;
    const abs = Math.abs(s);
    if (abs < 60) return "nå";
    if (abs < 3600) return rtf.format(Math.round(s / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(s / 3600), "hour");
    return rtf.format(Math.round(s / 86400), "day");
  }

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "#");

  function renderTabs() {
    const tabs = [{ id: "all", name: "Alle" }, ...data.sources];
    document.getElementById("news-tabs").innerHTML = tabs
      .map((t) => `<button role="tab" class="tab${t.id === active ? " active" : ""}" data-id="${esc(t.id)}">${esc(t.name)}</button>`)
      .join("");
  }

  function renderList() {
    let items;
    if (active === "all") {
      items = data.sources.flatMap((s) => s.items.map((i) => ({ ...i, source: s.name })));
      items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      items = items.slice(0, 30);
    } else {
      const src = data.sources.find((s) => s.id === active);
      items = src ? src.items.slice(0, CONFIG.newsPerSource).map((i) => ({ ...i, source: src.name })) : [];
      if (src?.error && !items.length) {
        document.getElementById("news").innerHTML = `<li class="error">Kunne ikke hente ${esc(src.name)}.</li>`;
        return;
      }
    }
    document.getElementById("news").innerHTML = items
      .map((i) => `
        <li>
          <a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener">${esc(i.title)}</a>
          <div class="meta"><span class="src">${esc(i.source)}</span> · ${ago(i.date)}</div>
        </li>`)
      .join("");
  }

  function render() {
    if (!data.sources.some((s) => s.id === active)) active = "all";
    renderTabs();
    renderList();
    document.getElementById("news-updated").textContent =
      data.updated ? `Nyheter oppdatert ${ago(data.updated)}` : "";
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#news-tabs .tab");
    if (!btn) return;
    active = btn.dataset.id;
    localStorage.setItem("newsTab", active);
    render();
  });

  window.loadNews = async function () {
    try {
      const res = await fetch(`${CONFIG.newsFile}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
      render();
    } catch (err) {
      document.getElementById("news").innerHTML = `<li class="error">Kunne ikke laste nyheter.</li>`;
    }
  };
})();
