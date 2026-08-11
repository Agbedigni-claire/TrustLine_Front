# TrustLine — Back-office admin

Console d'administration de la plateforme **Trustline (TOGOSHIELD)** — détection,
prévention et signalement communautaire des arnaques numériques au Togo.

Interface React + Vite, aux couleurs du logo (navy `#1B2A4A`, émeraude `#2ECC71`),
**sans dépendance UI externe** (routeur, graphiques et icônes maison).

## Fonctionnalités

- **Connexion** JWT (`/api/token/`) avec refresh automatique du token.
- **Tableau de bord** : KPIs (signalements, numéros suivis, analyses, à modérer),
  répartition par catégorie / statut, top numéros signalés.
- **Signalements** : liste filtrable (statut, catégorie, type), recherche,
  modération unitaire et **en lot** (valider / contester / rejeter), **export CSV**.
- **Numéros suivis** : réputation, score de risque, ajout à la liste blanche,
  signalements liés.
- **Liste blanche** : CRUD des numéros officiels protégés.
- **Messages** & **Logs d'analyse** : consultation détaillée (indices, éléments extraits).
- **Catégories** d'arnaque.

## Démarrage

```bash
npm install
npm run dev      # http://localhost:5173
```

En dev, les appels `/api/*` sont relayés vers l'API Trustline via le proxy Vite
(voir `vite.config.js`) — pas de souci de CORS.

## Configuration

| Variable        | Rôle                                      | Défaut (dev)                  |
| --------------- | ----------------------------------------- | ----------------------------- |
| `VITE_API_BASE` | Base de l'API en production               | *(vide → proxy Vite)*         |

Cible du proxy en dev : `http://83.229.82.74:8000` (modifiable dans `vite.config.js`).
Docs API : `http://83.229.82.74:8000/api/docs/`.

## Structure

```
src/
  lib/        api.js · auth.jsx · format.js · icons.jsx · useList.js
  components/ Layout.jsx · charts.jsx · ui.jsx
  pages/      Login · Dashboard · Signalements · Numeros · ListeBlanche · Messages · Logs · Categories
  App.jsx     auth gate + routing (hash)
```

## Build

```bash
npm run build    # -> dist/
npm run preview
npm run lint
```
