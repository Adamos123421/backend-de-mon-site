# adamsirri-api

Backend Node.js (Express) du site d'Adam Sirri.

## Lancer en local

```bash
npm install
cp .env.example .env
npm run dev
```

L'API répond sur http://localhost:8787. Vérification : `GET /api/health`.

## Configuration

| Variable | Rôle | Défaut |
|---|---|---|
| `PORT` | Port d'écoute | `8787` |
| `ALLOWED_ORIGINS` | Sites autorisés à appeler l'API, séparés par des virgules | `http://localhost:8766` |

## Docker

```bash
docker build -t adamsirri-api .
docker run -p 8787:8787 -e ALLOWED_ORIGINS=https://mon-site.com adamsirri-api
```
