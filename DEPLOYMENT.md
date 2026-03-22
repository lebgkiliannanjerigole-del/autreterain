# 📋 Guide de Déploiement - IONOS + Crypto Exchange

## 🎯 Objectifs Finaux
✅ Frontend Vite déployé sur IONOS  
✅ Backend Node.js/Express synchronisant les admins  
✅ Visiteurs web trackés en base de données  
✅ Admins se connectant sur plusieurs appareils  

---

## 📁 Structure du Projet

```
autreterain/
├── src/                          # Code frontend React
├── server/                        # Backend Node.js
│   ├── index.js                  # Serveur principal
│   ├── package.json
│   ├── .env                      # Variables d'environnement
│   └── data.db                   # Base de données SQLite
├── dist/                         # Build frontend (généré)
├── .env.local                    # Variables frontend dev
├── vite.config.ts
└── package.json
```

---

## 🚀 Déploiement sur IONOS

### Phase 1: Préparation Locale

#### 1. Builder le Frontend
```bash
npm run build
# Génère le dossier dist/ prêt à déployer
```

#### 2. Installer les dépendances Backend
```bash
cd server
npm install
# node_modules/ ne sera pas commité (voir .gitignore)
```

### Phase 2: Déploiement sur IONOS

IONOS propose plusieurs options. Voici la **plus simple et recommandée**:

#### Option A: Hébergement Node.js d'IONOS (Recommandé)

1. **Se connecter à IONOS**
   - Aller sur ionos.com → Admin Panel
   - Créer une nouvelle application Node.js

2. **Configurer le déploiement Git**
   ```bash
   # Dans votre repo Git (GitHub, GitLab, etc)
   # Pousser le code complet (frontend + backend)
   git push origin main
   ```

3. **Variables d'environnement IONOS**
   Ajouter dans le panel IONOS:
   ```
   NODE_ENV=production
   PORT=443 (ou 3000 selon IONOS)
   API_URL=https://votre-domaine.ionos.com/api
   ```

4. **Build Script pour IONOS**
   Dans `server/package.json`, la commande `npm start` démarre le serveur.

5. **Configuration du Frontend**
   Créer `.env.production` à la racine:
   ```
   VITE_BACKEND_URL=https://votre-domaine.ionos.com/api
   ```

#### Option B: VPS IONOS (Plus de contrôle)

Si vous avez un VPS ou serveur dédié IONOS:

1. **Installation SSH**
   ```bash
   ssh root@your-vps-ip
   
   # Installer Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install nodejs
   
   # Cloner le projet
   git clone https://github.com/yourname/autreterain.git
   cd autreterain
   ```

2. **Build**
   ```bash
   # Frontend
   npm run build
   
   # Backend
   cd server
   npm install --production  # Production only
   ```

3. **Lancer avec PM2** (préservation après reboot)
   ```bash
   sudo npm install -g pm2
   pm2 start server/index.js --name "crypto-api"
   pm2 startup
   pm2 save
   ```

4. **Configurer Nginx comme Reverse Proxy**
   ```bash
   sudo apt install nginx
   ```
   
   Créer `/etc/nginx/sites-available/default`:
   ```nginx
   server {
       listen 80;
       server_name votre-domaine.com;
       root /home/user/autreterain/dist;  # Frontend files
       
       # Frontend
       location / {
           try_files $uri $uri/ /index.html;
       }
       
       # Backend API
       location /api/ {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   Activer:
   ```bash
   sudo systemctl restart nginx
   ```

5. **SSL/HTTPS**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d votre-domaine.com
   ```

---

## 🔧 Configuration Finale

### Variables d'Environnement à Synchroniser

**Frontend** (`.env.production`):
```
VITE_BACKEND_URL=https://votre-domaine.com/api
```

**Backend** (`.env` ou panel IONOS):
```
NODE_ENV=production
PORT=3001
API_URL=https://votre-domaine.com/api
```

### Base de Données

- **SQLite** (`data.db`) créée automatiquement au premier lancement
- **Permissions**: `chmod 755 server/data.db` si besoin
- **Backup regulièrement**: `data.db` contient tous les admins et visiteurs

---

## ✅ Tests Post-Déploiement

### 1. Vérifier le Backend
```bash
curl https://votre-domaine.com/api/health
# Doit retourner: {"status":"Backend is running ✅","timestamp":"..."}
```

### 2. Tester la Connexion Admin
```bash
curl -X POST https://votre-domaine.com/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"yasarpack","password":"kiuap2026"}'
```

### 3. Créer un Nouvel Admin
```bash
curl -X POST https://votre-domaine.com/api/admin/create \
  -H "Content-Type: application/json" \
  -d '{
    "adminId":"admin-1",
    "username":"testadmin",
    "password":"password123",
    "permissions":{}
  }'
```

### 4. Consulter les Visiteurs
```bash
curl https://votre-domaine.com/api/visitor/all
# Retourne les 500 dernières visites recordées
```

---

## 🔐 Sécurité Recommandations

⚠️ **IMPORTANT POUR PRODUCTION**:

1. **Hasher les mot de passe**
   ```bash
   npm install bcrypt
   ```
   Dans `server/index.js`:
   ```javascript
   const bcrypt = require('bcrypt');
   // Password: await bcrypt.hash(password, 10)
   // Vérif: await bcrypt.compare(password, hashed)
   ```

2. **Authentification JWT**
   ```bash
   npm install jsonwebtoken
   ```

3. **CORS configuré**
   Actuellement accepte localhost, à restreindre:
   ```javascript
   app.use(cors({
     origin: 'https://votre-domaine.com'
   }));
   ```

4. **Rate Limiting**
   ```bash
   npm install express-rate-limit
   ```

5. **HTTPS Obligatoire**
   Utiliser Let's Encrypt (gratuit via Certbot)

---

## 🆘 Dépannage

### Backend ne répond pas
```bash
# Vérifier que Node.js tourne
pm2 status

# Voir les logs
pm2 logs crypto-api

# Redémarrer
pm2 restart crypto-api
```

### "Cannot connect to backend"
- Vérifier `VITE_BACKEND_URL` dans `.env.production`
- Vérifier que le proxy Nginx est configuré correctement
- CORS activé? Voir `server/index.js` ligne ~15

### Visiteurs non enregistrés
- Vérifier que `data.db` existe: `ls -la server/data.db`
- Vérifier les logs: `pm2 logs crypto-api`
- Tester directement: `curl https://domaine.com/api/visitor/stats`

### Admins ne persist pas entre redémarrage
- S'assurer que `data.db` est dans le bon dossier
- Vérifier permissions: `chmod 666 server/data.db`

---

## 📊 Monitoring

### Logs en temps réel
```bash
pm2 logs crypto-api --lines 100
```

### Statistiques
```bash
pm2 monit  # Vue en temps réel
```

### Les visiteurs dans le panel admin
- Dashboard → "Trafic Web" montre les records de la base
- Les données viennent de `/api/visitor/all`

---

## 🔄 Mise à Jour en Production

```bash
# Pull le code
git pull origin main

# Rebuild frontend
npm run build

# Installer deps backend (si nécessaire)
cd server && npm install --production

# Redémarrer
pm2 restart crypto-api

# Vérifier
curl https://votre-domaine.com/api/health
```

---

## 📞 Support Technique

### Si quelque chose ne marche pas:

1. **Vérifier les logs frontend** (F12 → Console)
2. **Vérifier les logs backend** (`pm2 logs`)
3. **Tester les endpoints API** (`curl`)
4. **Vérifier les variables d'environnement**
5. **Vérifier les permissions des fichiers**

---

## 📈 Prochaines Étapes Optionnelles

- ✅ Ajouter Authentication JWT
- ✅ Hasher les mots de passe (bcrypt)
- ✅ Rate limiting sur les APIs
- ✅ Monitoring dashboard
- ✅ Backups automatiques de `data.db`
- ✅ Analytics avancées
- ✅ 2FA pour les admins
