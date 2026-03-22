# 🚀 Crypto Exchange - Authentification Multi-Appareils & Tracking Visiteurs

## ✅ Nouvelles Fonctionnalités Ajoutées

### 1. Backend Node.js/Express
- ✅ **Synchronisation des Admins**: Tous les admins créés sont stockés dans une base de données SQLite
- ✅ **Authentification Multi-Appareils**: Un admin peut se connecter depuis n'importe quel apareil avec ses identifiants
- ✅ **API Sécurisée**: Endpoints pour login, création d'admin, et gestion des permissions

### 2. Suivi des Visiteurs Web
- ✅ **Tracking Complet**: Chaque visite est enregistrée dans la base de données
- ✅ **Détails Détaillés**: IP, pays, ville, page, langue, source du trafic
- ✅ **Affichage dans Admin**: Panel "Trafic Web" pour consulter les statistiques

### 3. Fallback Intelligent
- ✅ Si le backend est indisponible, l'app fonctionne en localStorage local
- ✅ Connexion au backend essayée en premier, localStorage en fallback

---

## 🎯 Utilisation Rapide

### Mode Développement

**Terminal 1 - Frontend**:
```bash
npm run dev
# ➜ http://localhost:5173
```

**Terminal 2 - Backend**:
```bash
cd server
npm install  # (première fois seulement)
npm run dev
# 🚀 Backend API running on http://localhost:3001
```

**Variables d'environnement Frontend**:
- `.env.local` (fourni) pointe vers `http://localhost:3001`

### Super Admin par Défaut
- **Utilisateur**: `yasarpack`
- **Mot de passe**: `kiuap2026`

---

## 📊 Nouveau Workflow

### Créer un Nouvel Admin (Multi-Appareils)
1. Se connecter en tant que Super Admin (`yasarpack`)
2. Aller dans **Admin Panel** → **👤 Admins**
3. Cliquer sur **"➕ Créer un Nouvel Administrateur"**
4. Entrer les identifiants du nouvel admin
5. Clic sur **"Créer l'administrateur"**
6. ✅ Cet admin peut maintenant se connecter depuis **TOUT APPAREIL** avec ses identifiants!

### Consulter les Visiteurs Web
1. Aller dans **Admin Panel** → **📊 Trafic Web**
2. Voir:
   - 📈 Visites totales
   - 🌍 Pays uniques
   - 📄 Pages visitées
   - ⏰ Dernières 24h
3. Consulter l'**Historique des Visites** (500 dernières visites)

---

## 🏗️ Architecture

```
Frontend (React/Vite)
    ↓
    ├─→ BackendAPI Service
    │       └─→ http://localhost:3001
    │
    └─→ Store (Zustand) + localStorage
            (Fallback si backend indisponible)

Backend (Express/Node.js)
    ├─→ SQLite Database
    │       ├─ admins (synchronisation multi-appareils)
    │       ├─ visitors (tracking des visiteurs)
    │       └─ daily_stats (statistiques quotidiennes)
    │
    ├─ /api/admin/* (authentification, création admin)
    ├─ /api/visitor/* (enregistrement et consultation visites)
    └─ /api/health (vérification disponibilité)
```

---

## 📁 Fichiers Clés

### Frontend
- `src/services/backendApi.ts` - Client API pour communiquer avec le backend
- `src/store.ts` - Zustand store avec `loginAsync()` et `createAdminAsync()`
- `src/pages/Login.tsx` - Connexion avec fallback backend
- `src/pages/Admin.tsx` - Panel admin avec création d'admin
- `src/App.tsx` - Intégration du tracking visiteurs
- `.env.local` - URL du backend en développement

### Backend
- `server/index.js` - Serveur Express principal
- `server/package.json` - Dépendances Node.js
- `server/.env` - Variables d'environnement backend
- `server/data.db` - Base de données SQLite (créée auto)
- `server/README.md` - Documentation complète du backend

### Configuration
- `DEPLOYMENT.md` - Guide de déploiement sur IONOS
- `.env.local` - Config frontend développement

---

## 🔄 Flux de Connexion Détaillé

1. **Utilisateur clique "Se connecter"**
2. **Frontend appelle `loginAsync(username, password)`**
3. **Store tente de se connecter au backend**
   ✅ Si succès → Connexion via API backend
   ❌ Si échec → Fallback sur localStorage local
4. **Stockage du user dans Zustand**
5. **Redirection vers `/wallet`**

---

## 📊 Flux de Tracking des Visiteurs

1. **First Load d'App.tsx**
2. **Frontend vérifie sessionStorage** `visited_[TODAY]`
3. Si pas encore visité aujourd'hui:
   - Fetch IP via `ipapi.co`
   - Enregistrer localement → `useAnalyticsStore.recordVisit()`
   - **Envoyer au backend** → `/api/visitor/record`
   - Envoyer à Discord webhook
4. **Panel Admin → Trafic Web** affiche les données du backend

---

## 🔐 Sécurité (Développement)

⚠️ **AVANT DE DÉPLOYER EN PRODUCTION**:
- Hasher les mots de passe (bcrypt)
- Utiliser JWT pour l'authentification
- Activer HTTPS/SSL
- Configurer CORS correctement
- Ajouter rate limiting
- Voir `DEPLOYMENT.md` pour plus de détails

---

## 🚢 Déploiement sur IONOS

1. **Lire** `DEPLOYMENT.md` (guide complet)
2. **Builder le frontend**: `npm run build`
3. **Pousser sur Git** (le code complet avec /server)
4. **Configureric l'app Node.js sur IONOS**
5. **Définir les variables d'environnement**
6. **Test**: `https://votre-domaine.com/api/health`

Voir `DEPLOYMENT.md` pour les détails complets!

---

## 🆘 Dépannage Rapide

### "Cannot connect to backend"
```bash
# Vérifier que le serveur backend tourne
cd server && npm run dev

# Vérifier que VITE_BACKEND_URL est correct
cat .env.local
```

### "La page montre toujours l'ancien contenu"
```bash
# Vider le cache du navigateur
# Ctrl+Shift+Del → Tout supprimer
```

### "Les visiteurs ne s'enregistrent pas"
```bash
# Vérifier les logs du backend
cd server && npm run dev
# Chercher les logs "recordVisit"
```

### "Admin créé mais ne peut pas se connecter"
- Backend doit tourner: `npm run dev` dans `/server`
- Vérifier que le nouvel admin est dans la DB: `curl http://localhost:3001/api/admin/list`

---

## 📈 Prochaines Étapes

- [ ] Tester la connexion multi-appareils (créer un admin, se connecter depuis autre PC)
- [ ] Vérifier les visiteurs dans le panel Trafic Web
- [ ] Configurer le déploiement sur IONOS
- [ ] Mettre en place la sécurité (bcrypt, JWT, HTTPS)

---

## 🎓 Documentations Associées

- 📘 [Backend API Documentation](server/README.md)
- 📖 [Deployment Guide](DEPLOYMENT.md)
- 💼 [Store (Zustand) Documentation](src/store.ts)

---

## 💡 Points Clés à Retenir

✅ Les admins créés sont **maintenant synchronisés au backend**  
✅ Connectez-vous depuis **n'importe quel appareil** avec les mêmes identifiants  
✅ Les visiteurs web **sont maintenant trackés en base de données**  
✅ Si le backend tombe, l'app **continue de fonctionner** (fallback localStorage)  
✅ Tous les changements sont **prêts pour IONOS**  

---

**Besoin d'aide?** Consulte DEPLOYMENT.md ou les commentaires dans le code!
