# Backend API - Crypto Exchange Admin Panel

Backend Node.js/Express pour synchroniser les administrateurs et suivre les visiteurs web sur plusieurs appareils.

## 🚀 Installation

### Prérequis
- Node.js 14+
- npm ou yarn

### Étapes

1. **Installer les dépendances**
```bash
cd server
npm install
```

2. **Configurer les variables d'environnement**
Créer un fichier `.env` (ou utiliser le modèle fourni):
```
PORT=3001
NODE_ENV=development
DB_PATH=./data.db
API_URL=http://localhost:3001
```

3. **Démarrer le serveur**
```bash
# Mode développement avec auto-reload
npm run dev

# Mode production
npm start
```

Le serveur sera disponible à `http://localhost:3001`

## 📊 API Endpoints

### Authentification Admin

**POST** `/api/admin/login`
```json
{
  "username": "admin2",
  "password": "securePassword123"
}
```
Response:
```json
{
  "id": "admin-timestamp",
  "username": "admin2",
  "email": "admin2@admin.local",
  "role": "admin",
  "permissions": { ... },
  "createdAt": "2026-03-22T..."
}
```

**POST** `/api/admin/create` (Super admin only)
```json
{
  "adminId": "admin-1",
  "username": "newadmin",
  "password": "securePassword123",
  "permissions": { ... }
}
```

**GET** `/api/admin/list`
- Retourne tous les administrateurs

### Suivi des Visiteurs

**POST** `/api/visitor/record`
```json
{
  "ip": "192.168.1.1",
  "country": "France",
  "city": "Paris",
  "page": "/exchange",
  "userAgent": "Mozilla/5.0...",
  "referrer": "google.com",
  "language": "fr-FR"
}
```

**GET** `/api/visitor/all`
- Retourne les 500 dernières visites

**GET** `/api/visitor/today`
- Retourne le nombre de visites d'aujourd'hui

**GET** `/api/visitor/stats`
- Retourne les stats globales

## 🗄️ Base de Données

SQLite (`data.db`) avec 3 tables:

### `admins`
- `id` (TEXT, PK)
- `username` (TEXT, UNIQUE)
- `email` (TEXT, UNIQUE)
- `password` (TEXT)
- `created_at` (DATETIME)
- `permissions` (JSON)

### `visitors`
- `id` (TEXT, PK)
- `ip` (TEXT)
- `country` (TEXT)
- `city` (TEXT)
- `page` (TEXT)
- `user_agent` (TEXT)
- `referrer` (TEXT)
- `language` (TEXT)
- `timestamp` (DATETIME)

### `daily_stats`
- `date` (TEXT, PK)
- `volume` (REAL)
- `unlogged_visits` (INTEGER)
- `connected_users` (INTEGER)

## 🔐 Sécurité

- Super Admin créé automatiquement: `yasarpack` / `kiuap2026`
- Les mots de passe sont stockés en plein texte (à améliorer avec bcrypt en production)
- CORS activé pour `localhost:3000` (à configurer pour production)

## 📱 Connexion Multi-Appareils

Les administrateurs peuvent maintenant:
1. Se créer un compte via le panel admin (Super admin uniquement)
2. Se connecter depuis n'importe quel appareil avec leurs identifiants
3. Les données persistent au backend (pas limité au localStorage)

## 🚢 Déploiement sur IONOS

### Option 1: Node.js Hosting IONOS
1. Pousser le code vers Git (GitHub, GitLab, etc)
2. Créer une nouvelle application Node.js sur IONOS
3. Configurer le webhook Git pour auto-déploiement
4. Variables d'environnement à ajouter dans IONOS:
   ```
   PORT=3000
   NODE_ENV=production
   API_URL=https://votredomaine.com/api
   ```

### Option 2: VPS ou Serveur Dédié IONOS
1. Se connecter en SSH
2. Installer Node.js
3. Cloner le repo
4. Lancer avec PM2:
   ```bash
   npm install -g pm2
   pm2 start server/index.js --name crypto-api
   pm2 startup
   pm2 save
   ```
5. Configurer Nginx en reverse proxy

## 🔗 Intégration Frontend

Le frontend (vite.config.ts) utilise:
```typescript
const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
```

Variables d'environnement frontend:
- **Développement**: `.env.local` avec `VITE_BACKEND_URL=http://localhost:3001`
- **Production**: `.env.production` avec `VITE_BACKEND_URL=https://votredomaine.com/api`

## 📝 Logs

Tous les logs API sont affichés dans la console:
```
✅ SQLite database connected
✅ Admins table ready
✅ Visitors table ready
✅ Daily stats table ready
✅ Super admin created
🚀 Backend API running on http://localhost:3001
```

## 🧪 Test Rapide

```bash
# Health check
curl http://localhost:3001/api/health

# Login
curl -X POST http://localhost:3001/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"yasarpack","password":"kiuap2026"}'

# Récupérer tous les admins
curl http://localhost:3001/api/admin/list

# Récupérer toutes les visites
curl http://localhost:3001/api/visitor/all
```

## 🐛 support

Les erreurs de connexion au backend ne cassent pas l'app - fallback sur localStorage local.
