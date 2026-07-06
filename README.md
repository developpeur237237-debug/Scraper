# Scraper de données

Service de **scraping de données** avec **export CSV / JSON**, hébergé sur **Vercel** et
adossé à **Supabase** (PostgreSQL).

> Statut : cadrage / spécifications. Voir la documentation ci-dessous.

## Documentation
- [Cahier des charges](docs/cahier-des-charges.md) — exigences fonctionnelles et techniques.
- [Plan de projet](docs/plan-projet.md) — phases, jalons, arborescence, risques.

## Aperçu
- Extraction de données depuis des sources web configurables.
- Stockage normalisé dans Supabase (déduplication).
- API REST : déclenchement de scrapes, consultation, export CSV/JSON.
- Planification via Vercel Cron.

## Stack envisagée
- Next.js (TypeScript) sur Vercel
- Supabase (PostgreSQL, Auth, RLS)
- Scraping : `fetch` + `cheerio` (HTML statique) / service navigateur externe (sites JS)
