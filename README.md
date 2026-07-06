# Scraper de données

Service de **scraping de données** générique et configurable, avec **export CSV / JSON**,
hébergé sur **Vercel** et adossé à **Supabase** (PostgreSQL).

## Documentation
- [Cahier des charges](docs/cahier-des-charges.md) — exigences fonctionnelles et techniques.
- [Plan de projet](docs/plan-projet.md) — phases, jalons, arborescence, risques.

## Stack
- Next.js 16 (App Router, TypeScript) sur Vercel
- Supabase (PostgreSQL) via `@supabase/supabase-js`
- Scraping : `fetch` + `cheerio` (statique) / service navigateur externe (dynamique)
- Export CSV/JSON

## Démarrage local
```bash
npm install
cp .env.example .env.local   # renseigner les variables
npm run dev                  # http://localhost:3000
```

### Variables d'environnement
Voir [`.env.example`](.env.example). Minimum requis : `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `API_TOKEN`.

### Base de données
Appliquer la migration `supabase/migrations/0001_init.sql` sur le projet Supabase
(tables `sources`, `items`, `scrape_runs`).

## API
Tous les endpoints exigent l'en-tête `Authorization: Bearer <API_TOKEN>`.

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/scrape` | Lance un scrape. Body : `{ "sourceId": "<uuid>" }`. |
| `GET` | `/api/data` | Liste les items. Query : `source`, `q`, `from`, `to`, `page`, `limit`, `sort`. |
| `GET` | `/api/export` | Export. Query : `format=csv\|json` + mêmes filtres. |
| `GET` | `/api/runs` · `/api/runs/:id` | Historique des exécutions. |
| `GET` / `POST` | `/api/sources` | Liste / crée une source. |

### Exemple : créer une source
```jsonc
{
  "name": "Exemple",
  "base_url": "https://exemple.com/liste",
  "config": {
    "mode": "static",
    "itemSelector": ".card",
    "fields": {
      "id":    { "selector": "a", "attr": "data-id" },
      "titre": { "selector": "h2" },
      "prix":  { "selector": ".price" }
    },
    "pagination": { "nextSelector": "a.next", "attr": "href" },
    "delayMs": 500,
    "maxPages": 5
  }
}
```

## État du projet
- ✅ Phase 1 — socle (Next.js, Supabase, migrations, API, moteur statique)
- ⏳ Phase 5 — dashboard minimaliste (design Stitch)
- Voir [le plan de projet](docs/plan-projet.md) pour les phases suivantes.
