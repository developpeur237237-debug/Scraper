# Cahier des charges — Scraper de données avec export CSV/JSON

> Version 1.0 — Document de référence fonctionnel et technique
> Projet : API / Backend — Scraper de données
> Hébergement : Vercel · Base de données : Supabase (PostgreSQL)

---

## 1. Contexte et objectifs

### 1.1 Contexte
Le projet consiste à concevoir et développer un **service de scraping de données** capable
d'extraire des informations structurées depuis une ou plusieurs sources web, de les
stocker de manière fiable, et de les mettre à disposition via une **API** et des
**exports au format CSV et JSON**.

Le service sera hébergé sur **Vercel** (fonctions serverless + interface web éventuelle)
et utilisera **Supabase** (PostgreSQL managé) comme base de données et couche d'API/Auth.

### 1.2 Objectifs
- Extraire automatiquement des données depuis des sources web définies.
- Normaliser et stocker les données dans une base Supabase.
- Exposer une API REST pour déclencher des scrapes et consulter les données.
- Permettre l'export des données en **CSV** et **JSON**.
- Automatiser les collectes récurrentes (planification / cron).
- Garantir la fiabilité (gestion des erreurs, reprise, déduplication).

### 1.3 Périmètre

**Décisions actées** (validées avec le client) :
- **Sources** : moteur **générique et configurable** — aucune source figée en dur ;
  chaque source est décrite par une configuration déclarative (voir §5, table `sources`).
- **Type de sites** : **mixte statique + dynamique** → le moteur supporte à la fois
  `fetch`+`cheerio` (HTML statique) et un rendu **navigateur headless** (sites JS).
- **Interface** : **dashboard web minimal** en plus de l'API (Phase 5, désormais incluse).

À préciser ultérieurement :
- **Volume estimé** : nombre de pages / enregistrements par exécution.
- **Fréquence** : à la demande + planifiée (ex. quotidienne).
- **Utilisateurs** : usage interne / API pour tiers.
- **Plan Vercel** (Hobby / Pro) — impacte les limites de durée d'exécution.

---

## 2. Exigences fonctionnelles

| Réf. | Exigence | Priorité |
|------|----------|----------|
| F1 | Déclencher un scraping via l'API (`POST /api/scrape`) avec paramètres (source, filtres) | Haute |
| F2 | Stocker les données extraites dans Supabase (déduplication par clé métier) | Haute |
| F3 | Consulter les données via l'API (`GET /api/data`) avec pagination, filtres, tri | Haute |
| F4 | Exporter les données en **CSV** (`GET /api/export?format=csv`) | Haute |
| F5 | Exporter les données en **JSON** (`GET /api/export?format=json`) | Haute |
| F6 | Historiser chaque exécution de scrape (statut, durée, nb d'items, erreurs) | Moyenne |
| F7 | Planifier des scrapes récurrents (Vercel Cron) | Moyenne |
| F8 | Gérer plusieurs sources / configurations de scraping | Moyenne |
| F9 | Notifier en cas d'échec (log, e-mail/webhook optionnel) | Basse |
| F10 | Interface web minimale (dashboard : lancer un scrape, voir/exporter les données) | Haute |

### 2.1 Détail des exports
- **CSV** : séparateur `,`, encodage UTF-8 (BOM optionnel pour Excel), en-têtes de colonnes,
  échappement des champs contenant des séparateurs / retours à la ligne.
- **JSON** : tableau d'objets, encodage UTF-8, option `?pretty=true` pour l'indentation.
- Filtres d'export identiques à `GET /api/data` (dates, source, recherche plein texte).

---

## 3. Exigences non fonctionnelles

| Réf. | Exigence |
|------|----------|
| NF1 | **Performance** : réponse API < 500 ms hors scraping ; export streaming pour gros volumes |
| NF2 | **Contraintes serverless Vercel** : durée max d'exécution (10 s Hobby / 60–300 s Pro) — le scraping lourd doit être découpé ou déporté |
| NF3 | **Fiabilité** : reprise sur erreur, timeouts, retries avec backoff |
| NF4 | **Sécurité** : clés API / secrets via variables d'environnement ; RLS Supabase ; endpoints protégés par token |
| NF5 | **Respect des sources** : respect du `robots.txt`, rate limiting, User-Agent identifiable |
| NF6 | **Observabilité** : logs structurés, historique des exécutions |
| NF7 | **Maintenabilité** : configuration des sources déclarative, code typé (TypeScript) |
| NF8 | **Conformité** : respect RGPD si données personnelles ; pas de scraping de contenu protégé |

---

## 4. Architecture technique proposée

```
┌──────────────┐     HTTP      ┌───────────────────────────┐
│  Client /    │ ────────────▶ │      Vercel (Next.js)     │
│  Dashboard   │               │  ┌─────────────────────┐  │
└──────────────┘               │  │  API Routes         │  │
                               │  │  /api/scrape        │  │
┌──────────────┐   Cron        │  │  /api/data          │  │
│ Vercel Cron  │ ────────────▶ │  │  /api/export        │  │
└──────────────┘               │  └──────────┬──────────┘  │
                               │             │             │
                               │   ┌─────────▼─────────┐   │
                               │   │  Scraping engine  │   │
                               │   │  fetch + cheerio  │   │
                               │   │  (ou browserless) │   │
                               │   └─────────┬─────────┘   │
                               └─────────────┼─────────────┘
                                             │ SQL / REST
                                   ┌─────────▼─────────┐
                                   │     Supabase      │
                                   │   PostgreSQL      │
                                   │   Auth · RLS      │
                                   └───────────────────┘
```

### 4.1 Stack technique
- **Runtime / framework** : Next.js (App Router) en TypeScript, déployé sur Vercel.
- **Scraping** (moteur générique, choix du mode par source via la config) :
  - Sites **statiques / HTML** : `fetch` + `cheerio` (léger, compatible serverless).
  - Sites **dynamiques (JS)** : service navigateur externe (Browserless / ScrapingBee)
    ou Playwright déporté (car Chromium headless dépasse souvent les limites Vercel).
  - Le champ `config.mode` de la source (`static` | `dynamic`) sélectionne le moteur.
- **Base de données** : Supabase (PostgreSQL) via `@supabase/supabase-js`.
- **Planification** : Vercel Cron (`vercel.json`).
- **Export CSV** : génération en flux (streaming) pour éviter les limites mémoire.

### 4.2 Choix d'implémentation liés aux contraintes Vercel
- Découpage du scraping en petits jobs (par page / lot) pour rester sous la limite de durée.
- Pour les gros volumes ou le JS lourd : déport vers **Supabase Edge Functions** ou un worker
  externe, Vercel ne servant que l'API et les exports.

---

## 5. Modèle de données (Supabase)

```sql
-- Sources de scraping (configuration déclarative)
create table sources (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  base_url    text not null,
  config      jsonb not null default '{}',   -- sélecteurs, pagination, headers
  enabled     boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Données extraites
create table items (
  id          uuid primary key default gen_random_uuid(),
  source_id   uuid references sources(id) on delete cascade,
  external_id text,                          -- clé métier pour déduplication
  data        jsonb not null,                -- enregistrement normalisé
  scraped_at  timestamptz not null default now(),
  unique (source_id, external_id)
);

-- Historique des exécutions
create table scrape_runs (
  id          uuid primary key default gen_random_uuid(),
  source_id   uuid references sources(id) on delete set null,
  status      text not null,                 -- pending|running|success|error
  items_count int not null default 0,
  error       text,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);

create index on items (source_id);
create index on items (scraped_at);
create index on scrape_runs (source_id, started_at);
```

---

## 6. Spécification de l'API

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/scrape` | Lance un scrape. Body : `{ sourceId, params? }`. Retourne le `runId`. |
| `GET` | `/api/runs` | Liste l'historique des exécutions (pagination). |
| `GET` | `/api/runs/:id` | Détail d'une exécution. |
| `GET` | `/api/data` | Liste les items. Query : `source`, `q`, `from`, `to`, `page`, `limit`, `sort`. |
| `GET` | `/api/export` | Export. Query : `format=csv\|json`, + mêmes filtres que `/api/data`. |
| `GET` | `/api/sources` | Liste des sources configurées. |
| `POST` | `/api/sources` | Crée/configure une source. |

**Authentification** : header `Authorization: Bearer <API_TOKEN>` (token applicatif) ou
Auth Supabase selon besoin. Endpoints d'écriture systématiquement protégés.

**Format d'erreur** : `{ "error": { "code": "...", "message": "..." } }` + code HTTP adapté.

---

## 7. Variables d'environnement

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service (serveur uniquement, jamais exposée côté client) |
| `SUPABASE_ANON_KEY` | Clé publique (si accès client) |
| `API_TOKEN` | Jeton d'accès à l'API du scraper |
| `SCRAPER_BROWSER_API_KEY` | Clé du service navigateur externe (si sites JS) |
| `CRON_SECRET` | Secret pour sécuriser les endpoints Cron Vercel |

---

## 8. Livrables
1. Code source (dépôt Git) — API + moteur de scraping + exports.
2. Schéma de base de données + migrations Supabase.
3. Documentation (README : installation, configuration, déploiement).
4. Configuration de déploiement Vercel (`vercel.json`, variables d'env).
5. Jeu de tests (unitaires sur parsing/export, intégration sur l'API).

---

## 9. Critères d'acceptation
- [ ] Un scrape peut être déclenché via l'API et remplit la table `items`.
- [ ] Les données sont consultables via `/api/data` avec filtres et pagination.
- [ ] L'export CSV s'ouvre correctement dans Excel/LibreOffice (UTF-8, colonnes).
- [ ] L'export JSON est un tableau d'objets valide.
- [ ] La déduplication empêche les doublons sur ré-exécution.
- [ ] Un scrape planifié s'exécute via Vercel Cron.
- [ ] Les secrets ne sont jamais exposés côté client.
- [ ] Le `robots.txt` et un rate limiting sont respectés.

---

## 10. Points à clarifier

**Actés** : moteur générique/configurable · sites statiques **et** dynamiques ·
dashboard web minimal inclus.

**Restant à préciser** :
1. **Première source réelle** à scraper (URL, champs) pour la recette de la Phase 2.
2. **Fréquence** de collecte souhaitée ?
3. **Volume** attendu (centaines / milliers / millions d'items) ?
4. **Service navigateur** pour les sites JS : Browserless, ScrapingBee, autre ? (nécessite une clé API).
5. **Plan Vercel** (Hobby / Pro) — impacte les limites de durée d'exécution.
