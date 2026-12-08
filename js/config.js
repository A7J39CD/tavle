// Rediger denne fila for å endre steder, holdeplasser og nyhetskilder.
window.CONFIG = {
  // Vær fra api.met.no (samme data som yr.no)
  weather: [
    { name: "Oslo", lat: 59.9139, lon: 10.7522, yr: "https://www.yr.no/nb/v%C3%A6rvarsel/daglig-tabell/1-72837/Norge/Oslo/Oslo/Oslo" },
    { name: "Sandefjord", lat: 59.1313, lon: 10.2223, yr: "https://www.yr.no/nb/v%C3%A6rvarsel/daglig-tabell/1-32611/Norge/Vestfold/Sandefjord/Sandefjord" },
  ],

  // Avgangstavler fra mon.ruter.no. Lag en ny tavle på https://mon.ruter.no
  // og lim inn adressen du får (…/departures/<lat>-<lon>).
  departures: [
    { name: "Høyenhall", url: "https://mon.ruter.no/departures/59.9065-10.819554" },
    { name: "Helsfyr", url: "https://mon.ruter.no/departures/59.912673-10.801052" },
  ],

  // Nyhetene hentes av GitHub Action (scripts/fetch-news.mjs) til data/news.json.
  // Kildelista ligger i scripts/feeds.json.
  newsFile: "data/news.json",
  newsPerSource: 12,
};
