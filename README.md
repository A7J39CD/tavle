# Min tavle

Personlig startside med vær (yr.no), Ruter-avganger og nyheter. Kjører som en statisk side på GitHub Pages.

- **Vær** for Oslo og Sandefjord hentes direkte fra [api.met.no](https://api.met.no) (samme data som yr.no).
- **Avganger** fra Høyenhall og Helsfyr vises med Ruters egne tavler fra [mon.ruter.no](https://mon.ruter.no).
- **Nyheter** fra NRK, VG, Yahoo Finance og WSJ hentes hvert 15. minutt av en GitHub Action og lagres i `data/news.json`.
  (Nettlesere kan ikke hente RSS fra disse sidene direkte, derfor gjøres det på GitHub.)

## Publisere på GitHub Pages

1. Lag et nytt repository på GitHub (f.eks. `tavle`) og push denne mappa til `main`.
2. Gå til **Settings → Pages**, velg **Deploy from a branch**, branch `main`, mappe `/ (root)`, og lagre.
3. Gå til **Settings → Actions → General → Workflow permissions** og velg **Read and write permissions**
   (lar Action-en lagre nye nyheter).
4. Gå til **Actions**-fanen, velg **Oppdater nyheter** og trykk **Run workflow** for å teste.
5. Siden ligger på `https://<brukernavn>.github.io/<repo>/`.

> GitHub skrur av planlagte Actions i repoer uten aktivitet på 60 dager. Siden Action-en selv committer nye nyheter, holder den seg normalt i gang.

## Endre innhold

- **Steder og tavler:** `js/config.js`
  - Ny Ruter-tavle: søk opp holdeplassen på [mon.ruter.no](https://mon.ruter.no), trykk *Opprett tavle* og lim inn adressen.
- **Nyhetskilder:** `scripts/feeds.json`

## Kjøre lokalt

```
python -m http.server 8000
```

Åpne <http://localhost:8000>. Nyheter oppdateres lokalt med `node scripts/fetch-news.mjs` (Node 18+).

Værikoner: [metno/weathericons](https://github.com/metno/weathericons) (MIT).
