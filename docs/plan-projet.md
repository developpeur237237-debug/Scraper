# Plan de projet — Scraper de données (Vercel + Supabase)

> Document de planification. À lire avec `cahier-des-charges.md`.

> **Décisions actées** : moteur **générique et configurable** · sites **statiques + dynamiques**
> (support headless requis) · **dashboard web minimal inclus** (Phase 5 non optionnelle).

---

## 1. Vue d'ensemble

Développement itératif en **6 phases**, du socle technique jusqu'à la mise en production
sur Vercel. Chaque phase produit un livrable testable.

```
Phase 0  Cadrage & specs      ██ (ce document + cahier des charges)
Phase 1  Socle technique      ████
Phase 2  Moteur de scraping   ██████
Phase 3  API & exports        ██████
Phase 4  Planification & robustesse ████
Phase 5  Dashboard minimal   ████
Phase 6  Déploiement & prod   ████
```

---

## 2. Phases détaillées

### Phase 0 — Cadrage & spécifications ✅
- [x] Rédiger le cahier des charges.
- [x] Rédiger le plan de projet.
- [x] Valider l'approche : moteur générique/configurable, statique + dynamique, dashboard minimal.
- [ ] Fournir la première source réelle (URL + champs) pour la recette Phase 2.
- [ ] Choisir le service navigateur pour les sites JS (Browserless/ScrapingBee) + clé API.
- [ ] Choisir le plan Vercel (impacte les limites serverless).

**Livrable** : documents de spec validés.

### Phase 1 — Socle technique
- [ ] Initialiser le projet Next.js (TypeScript, App Router).
- [ ] Configurer ESLint + Prettier + tsconfig strict.
- [ ] Créer le projet Supabase (via MCP) + connexion.
- [ ] Appliquer les migrations (`sources`, `items`, `scrape_runs`).
- [ ] Mettre en place les variables d'environnement et le client Supabase.
- [ ] Configurer le repo (README, structure de dossiers, CI lint/test).

**Livrable** : app qui démarre, connectée à Supabase, schéma en place.

### Phase 2 — Moteur de scraping
- [ ] Définir le format de configuration d'une source (sélecteurs, pagination).
- [ ] Implémenter le fetcher HTTP (headers, User-Agent, respect `robots.txt`).
- [ ] Implémenter le parser (`cheerio`) → objets normalisés.
- [ ] Gérer la pagination et le rate limiting.
- [ ] Insérer/upsert dans `items` avec déduplication (`external_id`).
- [ ] (Si sites JS) Intégrer un service navigateur externe.
- [ ] Tests unitaires sur le parsing.

**Livrable** : un scrape complet remplit la base pour une source réelle.

### Phase 3 — API & exports
- [ ] `POST /api/scrape` (déclenchement + enregistrement du run).
- [ ] `GET /api/data` (pagination, filtres, tri, recherche).
- [ ] `GET /api/export?format=csv` (streaming, UTF-8, échappement correct).
- [ ] `GET /api/export?format=json` (option `pretty`).
- [ ] `GET /api/runs` + `/api/runs/:id`.
- [ ] `GET/POST /api/sources`.
- [ ] Authentification par token + format d'erreur homogène.
- [ ] Tests d'intégration API + validation des exports.

**Livrable** : API fonctionnelle avec exports CSV/JSON.

### Phase 4 — Planification & robustesse
- [ ] Vercel Cron pour scrapes récurrents (sécurisé par `CRON_SECRET`).
- [ ] Retries avec backoff, timeouts, gestion d'erreurs.
- [ ] Découpage des gros scrapes (lots) pour les limites serverless.
- [ ] Logs structurés + historique d'exécution complet.
- [ ] (Option) Notifications d'échec (webhook/e-mail).

**Livrable** : collectes automatiques fiables et observables.

### Phase 5 — Dashboard web (inclus)
- [ ] Page liste des données + filtres.
- [ ] Bouton « Lancer un scrape » + suivi des runs.
- [ ] Boutons d'export CSV/JSON.
- [ ] Auth (Supabase Auth).

**Livrable** : interface minimale de pilotage.

### Phase 6 — Déploiement & mise en production
- [ ] Configurer le projet Vercel + variables d'environnement.
- [ ] Connecter le repo (déploiements automatiques).
- [ ] Vérifier les Cron en production.
- [ ] Documentation finale (README, runbook).
- [ ] Recette selon les critères d'acceptation.

**Livrable** : service en production sur Vercel.

---

## 3. Arborescence cible du projet

```
Scraper/
├── docs/
│   ├── cahier-des-charges.md
│   └── plan-projet.md
├── src/
│   ├── app/
│   │   └── api/
│   │       ├── scrape/route.ts
│   │       ├── data/route.ts
│   │       ├── export/route.ts
│   │       ├── runs/route.ts
│   │       └── sources/route.ts
│   ├── lib/
│   │   ├── supabase.ts        # client Supabase
│   │   ├── scraper/
│   │   │   ├── fetcher.ts     # requêtes HTTP + robots.txt
│   │   │   ├── parser.ts      # extraction cheerio
│   │   │   └── runner.ts      # orchestration d'un run
│   │   ├── export/
│   │   │   ├── csv.ts
│   │   │   └── json.ts
│   │   └── auth.ts            # vérification du token API
│   └── types/
├── supabase/
│   └── migrations/           # SQL versionné
├── tests/
├── vercel.json               # config Cron + fonctions
├── .env.example
├── package.json
└── README.md
```

---

## 4. Jalons (milestones)

| Jalon | Contenu | Dépend de |
|-------|---------|-----------|
| M1 | Socle + schéma Supabase opérationnels | Phase 1 |
| M2 | Premier scrape réel en base | Phase 2 |
| M3 | API + exports CSV/JSON livrés | Phase 3 |
| M4 | Automatisation + robustesse | Phase 4 |
| M5 | Déploiement Vercel en production | Phase 6 |

---

## 5. Risques et mitigations

| Risque | Impact | Mitigation |
|--------|--------|------------|
| Limites de durée serverless Vercel | Scrapes lourds échouent | Découper en lots ; déporter vers Edge Functions / worker |
| Sites dynamiques (JS) | `cheerio` insuffisant | Service navigateur externe (Browserless/ScrapingBee) |
| Blocage anti-bot / IP | Collecte impossible | Rate limiting, rotation, respect `robots.txt`, User-Agent |
| Changement de structure HTML | Parsing cassé | Config déclarative des sélecteurs + alertes sur run vide |
| Volume de données important | Timeouts export/mémoire | Export en streaming + pagination |
| Données personnelles | Enjeu RGPD | Éviter les PII ; anonymisation ; base légale |

---

## 6. Prochaines étapes immédiates
1. **Valider** le cahier des charges et ce plan.
2. **Fournir** la/les source(s) cible(s) et les champs à extraire.
3. **Confirmer** le plan Vercel et si un dashboard est souhaité.
4. Je démarre la **Phase 1** (socle Next.js + Supabase) dès validation.
