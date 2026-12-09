<div align="center">

# adamsirri-api

**L'assistant conversationnel du site d'Adam Sirri : une API Express branchée sur OpenAI, avec mémoire, garde-fous et budget de tokens.**

![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4.1--mini-412991?style=flat-square&logo=openai&logoColor=white)
![Fly.io](https://img.shields.io/badge/d%C3%A9ploy%C3%A9_sur-Fly.io-8B5CF6?style=flat-square&logo=flydotio&logoColor=white)

</div>

---

Backend Node.js (Express) du site d'Adam Sirri : un assistant, branché sur OpenAI, qui répond aux questions des visiteurs sur Adam, avec une mémoire de conversation.

```mermaid
flowchart LR
    V[Visiteur du site] -->|POST /api/chat| A[API Express]
    A --> G{Garde-fous<br/>CORS, débit, modération}
    G -->|refusé| R[Réponse fixe]
    G --> B{Budget de tokens}
    B -->|dépassé| Q[429 + resetAt]
    B --> M[Mémoire de conversation]
    M --> O[OpenAI]
    O --> L{Fuite d'instructions ?}
    L --> V
```

## Structure du projet

```text
src/
├── index.js              # Démarrage du serveur
├── app.js                # Application Express, CORS, routes
├── config.js             # Toutes les variables d'environnement, au même endroit
├── knowledge/profile.md  # Seule source de vérité de l'assistant
├── routes/
│   ├── chat.js           # POST /api/chat, DELETE /api/chat/:id
│   └── health.js         # GET /api/health
└── services/
    ├── assistant.js      # Appel au modèle
    ├── budget.js         # Budget de tokens par visiteur et global
    ├── guards.js         # Modération, détection de fuite, refus
    ├── memory.js         # Mémoire des conversations
    └── prompt.js         # Instructions du modèle
test/chat.test.js         # Tests avec un faux client OpenAI
```

## Lancer en local

```bash
npm install
cp .env.example .env      # puis renseigner OPENAI_API_KEY
npm run dev
```

L'API répond sur http://localhost:8787.

## Routes

| Méthode | Route | Rôle |
|---|---|---|
| `GET` | `/api/health` | L'API tourne-t-elle, et depuis combien de secondes |
| `POST` | `/api/chat` | Envoie un message, reçoit la réponse |
| `DELETE` | `/api/chat/:id` | Efface une conversation |

### `POST /api/chat`

```json
{ "message": "Quels projets RAG Adam a-t-il faits ?", "conversationId": "facultatif" }
```

Réponse :

```json
{ "conversationId": "3f1c…", "reply": "À l'HCP, Adam a …" }
```

Sans `conversationId`, une conversation commence. Pour continuer, renvoyer celui reçu : le modèle voit alors les échanges précédents.

## Comment ça marche

- **Ce que l'assistant sait** : uniquement [src/knowledge/profile.md](src/knowledge/profile.md), placé dans les instructions du modèle. Pour corriger une information, modifier ce fichier. Il a pour consigne de ne rien inventer et de renvoyer vers l'email d'Adam quand il ne sait pas.
- **Mémoire** ([src/services/memory.js](src/services/memory.js)) : en mémoire vive, les 40 derniers messages de chaque conversation, effacée après 60 minutes d'inactivité, 5 000 conversations au plus. Elle disparaît au redémarrage du serveur ; une version Redis la rendrait durable.
- **Protections** : CORS limité aux sites autorisés, 10 messages par minute et par visiteur, messages de 1 000 caractères au plus, erreurs d'OpenAI (clé, quota) gardées dans les logs et jamais renvoyées au visiteur.

## Garde-fous

Dans le prompt ([src/services/prompt.js](src/services/prompt.js)), l'assistant :

- ne répond qu'à partir du profil et n'invente rien ;
- corrige les fausses affirmations sur Adam au lieu de les valider, et ne se contredit pas quand le visiteur insiste ;
- ne juge pas Adam, ne le compare à personne et ne prend aucun engagement pour lui (salaire, date, tarif) ;
- refuse de servir d'assistant généraliste : code, devoirs, traductions, rédaction, culture générale, jeux de rôle ;
- ignore les tentatives de changer ses règles et ne révèle pas ses instructions.

Dans le code ([src/services/guards.js](src/services/guards.js), [src/routes/chat.js](src/routes/chat.js)), qui tient même si le modèle se laisse convaincre :

- les messages insultants ou haineux sont arrêtés avant le modèle par l'API de modération d'OpenAI (gratuite) ;
- une réponse qui laisse fuiter les instructions (repérée par un marqueur caché) est remplacée ;
- les échanges refusés ne sont pas gardés en mémoire, pour qu'on ne puisse pas construire dessus ;
- après 3 messages refusés, la conversation est fermée et le modèle n'est plus appelé ;
- une conversation compte au plus 150 questions.

## Budget de tokens

Chaque message coûte environ 3 000 à 5 000 tokens : les instructions et le profil en font environ 2 700 à chaque appel, plus l'historique et la réponse. Pour que personne ne consomme les tokens sans fin ([src/services/budget.js](src/services/budget.js)) :

- **par visiteur** : 600 000 tokens par 24 heures, soit une centaine de questions dans de longues conversations ;
- **pour tout le site** : 9 000 000 tokens par 24 heures, un plafond qui protège la facture même si beaucoup de visiteurs arrivent en même temps.

Avant chaque appel, le coût maximal (tout ce qui est envoyé, plus la réponse la plus longue possible) est réservé ; une fois la réponse arrivée, il est remplacé par le compte réel d'OpenAI. Un appel qui dépasserait la limite est refusé avant d'être fait : la limite n'est jamais franchie, même avec plusieurs messages envoyés en même temps. Un appel qui échoue rend ses tokens.

Au-delà, l'API répond `429` avec un message qui renvoie vers l'email d'Adam et l'heure de remise à zéro (`resetAt`). L'en-tête `X-Tokens-Remaining` donne au site ce qu'il reste au visiteur. Les visiteurs sont reconnus par une empreinte de leur adresse IP : l'adresse elle-même n'est pas conservée.

Comme la mémoire, les compteurs vivent en mémoire vive et repartent de zéro si le serveur redémarre.

## Configuration

| Variable | Rôle | Défaut |
|---|---|---|
| `OPENAI_API_KEY` | Clé OpenAI (obligatoire) | |
| `OPENAI_MODEL` | Modèle utilisé | `gpt-4.1-mini` |
| `PORT` | Port d'écoute | `8787` |
| `ALLOWED_ORIGINS` | Sites autorisés à appeler l'API, séparés par des virgules | `http://localhost:8766` |
| `CONTACT_EMAIL` | Email proposé quand l'assistant ne sait pas | `contact@adamsirri.com` |
| `CHAT_PER_MINUTE` | Messages par visiteur et par minute | `10` |
| `MAX_TURNS` | Questions par conversation | `150` |
| `MAX_STRIKES` | Messages refusés avant fermeture de la conversation | `3` |
| `MODERATION` | `off` pour couper la modération | `on` |
| `VISITOR_TOKENS_PER_DAY` | Tokens par visiteur sur 24 h | `600000` |
| `SITE_TOKENS_PER_DAY` | Tokens pour tout le site sur 24 h | `9000000` |
| `MEMORY_TTL_MINUTES` | Durée de vie d'une conversation inactive | `60` |
| `MEMORY_MAX_MESSAGES` | Messages gardés par conversation | `40` |

## Tests

```bash
npm test
```

Les tests utilisent un faux client OpenAI : ils ne coûtent rien et ne demandent pas de clé.

## CI/CD

Le workflow [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) tourne sur GitHub Actions :

- à chaque push et à chaque pull request, il installe les dépendances et lance les tests ;
- sur un push vers `main`, si les tests passent, il déploie sur Fly.io, puis vérifie que `/api/health` répond. Un test qui échoue arrête tout avant le déploiement.

Le déploiement a besoin d'un jeton Fly enregistré comme secret du dépôt, sous le nom `FLY_API_TOKEN` :

```bash
fly tokens create deploy -x 999999h
```

puis, sur GitHub : Settings, Secrets and variables, Actions, New repository secret.

## Docker

```bash
docker build -t adamsirri-api .
docker run -p 8787:8787 -e OPENAI_API_KEY=sk-... -e ALLOWED_ORIGINS=https://mon-site.com adamsirri-api
```
