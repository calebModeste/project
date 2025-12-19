# 🚀 GUIDE D'INSTALLATION - TaskFlow

Ce guide vous explique comment installer et lancer le projet TaskFlow sur votre machine locale.

---

## 📋 **PRÉREQUIS**

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** (version 18 ou supérieure) - [Télécharger](https://nodejs.org/)
- **MongoDB** (version 5 ou supérieure) - [Télécharger](https://www.mongodb.com/try/download/community)
- **npm** ou **yarn** (inclus avec Node.js)
- **Git** (optionnel, pour cloner le projet)

### Vérifier les installations :

```bash
node --version    # Doit afficher v18.x.x ou supérieur
npm --version     # Doit afficher 9.x.x ou supérieur
mongod --version  # Doit afficher version 5.x.x ou supérieur
```

---

## 📥 **ÉTAPE 1 : INSTALLATION DES DÉPENDANCES**

### 1. Cloner ou télécharger le projet

```bash
# Si vous utilisez Git
git clone <url-du-repo>
cd project

# Ou extraire l'archive ZIP et naviguer dans le dossier
```

### 2. Installer les dépendances Node.js

```bash
npm install
```

Cette commande installera toutes les dépendances nécessaires pour le frontend et le backend.

---

## 🗄️ **ÉTAPE 2 : CONFIGURATION DE MONGODB**

### 1. Démarrer MongoDB

**Sur Windows :**

```bash
# Ouvrir un nouveau terminal PowerShell en tant qu'administrateur
mongod

# Ou si MongoDB est installé comme service
net start MongoDB
```

**Sur macOS/Linux :**

```bash
# Démarrer MongoDB
sudo systemctl start mongod

# Ou avec Homebrew sur macOS
brew services start mongodb-community
```

### 2. Vérifier que MongoDB fonctionne

```bash
# Dans un nouveau terminal
mongosh

# Vous devriez voir une connexion réussie à MongoDB
# Tapez 'exit' pour quitter
```

---

## ⚙️ **ÉTAPE 3 : CONFIGURATION DE L'ENVIRONNEMENT**

Le fichier `.env` est déjà configuré dans le projet avec les valeurs par défaut :

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### ⚠️ IMPORTANT : Modifier le JWT_SECRET

Pour la sécurité, modifiez le `JWT_SECRET` dans le fichier `.env` :

```env
JWT_SECRET=votre-clé-secrète-très-longue-et-complexe-123456
```

---

## 🌱 **ÉTAPE 4 : INITIALISER LA BASE DE DONNÉES**

### Créer et peupler la base de données avec des données de test

```bash
npm run seed
```

Cette commande va :

- ✅ Se connecter à MongoDB
- ✅ Créer la base de données `taskflow`
- ✅ Créer les collections (users, projects, tasks)
- ✅ Insérer 5 utilisateurs de test
- ✅ Insérer 5 projets
- ✅ Insérer 20+ tâches

### Comptes de test créés :

| Email                | Mot de passe | Rôle  |
| -------------------- | ------------ | ----- |
| admin@taskflow.com   | Admin123!    | Admin |
| alice@taskflow.com   | Alice123!    | User  |
| bob@taskflow.com     | Bob123!      | User  |
| charlie@taskflow.com | Charlie123!  | User  |
| diana@taskflow.com   | Diana123!    | User  |

---

## 🚀 **ÉTAPE 5 : LANCER L'APPLICATION**

### Option 1 : Lancer Frontend + Backend ensemble (RECOMMANDÉ)

```bash
npm run dev
```

Cette commande démarre :

- 🎨 **Frontend React** sur http://localhost:5173
- 🔧 **Backend Express** sur http://localhost:3001

### Option 2 : Lancer Frontend et Backend séparément

**Terminal 1 - Backend :**

```bash
npm run dev:backend
```

**Terminal 2 - Frontend :**

```bash
npm run dev:frontend
```

---

## 🌐 **ÉTAPE 6 : ACCÉDER À L'APPLICATION**

### 1. Ouvrir votre navigateur

Allez sur : **http://localhost:5173**

### 2. Se connecter

Utilisez un des comptes de test :

- **Email :** admin@taskflow.com
- **Mot de passe :** Admin123!

### 3. Explorer l'application

Vous devriez voir :

- ✅ Dashboard avec les tâches
- ✅ Projets créés
- ✅ Possibilité de créer, modifier, supprimer des tâches

---

## 🛠️ **COMMANDES UTILES**

### Développement

```bash
# Lancer en mode développement (frontend + backend)
npm run dev

# Lancer uniquement le frontend
npm run dev:frontend

# Lancer uniquement le backend
npm run dev:backend

# Réinitialiser la base de données
npm run seed
```

### Build & Production

```bash
# Build pour la production
npm run build

# Prévisualiser le build de production
npm run preview

# Vérifier les types TypeScript
npm run typecheck

# Linter le code
npm run lint
```

### Base de données

```bash
# Initialiser/Réinitialiser la base de données
npm run seed

# Se connecter à MongoDB en ligne de commande
mongosh

# Dans mongosh, sélectionner la base de données
use taskflow

# Voir les collections
show collections

# Voir les utilisateurs
db.users.find().pretty()

# Voir les tâches
db.tasks.find().pretty()
```

---

## 🐛 **DÉPANNAGE**

### Problème : Port déjà utilisé

**Erreur :** `Port 3001 is already in use`

**Solution :**

```bash
# Windows - Trouver et tuer le processus
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3001 | xargs kill -9
```

### Problème : MongoDB ne se connecte pas

**Erreur :** `MongoServerError: connect ECONNREFUSED`

**Solutions :**

1. Vérifier que MongoDB est démarré : `mongod`
2. Vérifier l'URI dans `.env` : `mongodb://localhost:27017/taskflow`
3. Vérifier les permissions de MongoDB

### Problème : Erreur de dépendances

**Solution :**

```bash
# Supprimer node_modules et package-lock.json
rm -rf node_modules package-lock.json

# Réinstaller
npm install
```

### Problème : Erreur CORS

**Solution :** Le backend est déjà configuré avec CORS activé. Si le problème persiste :

1. Vérifier que le backend tourne sur http://localhost:3001
2. Vérifier que le frontend tourne sur http://localhost:5173

---

## 📁 **STRUCTURE DU PROJET**

```
project/
├── api/                        # Backend Express
│   ├── domain/                 # Modèles MongoDB
│   │   └── models/
│   │       ├── User.ts
│   │       ├── Task.ts
│   │       └── Project.ts
│   ├── application/            # Services métier
│   │   └── services/
│   ├── infrastructure/         # Infrastructure
│   │   ├── database/
│   │   │   └── mongodb.ts
│   │   └── middleware/
│   ├── presentation/           # Routes API
│   │   └── routes/
│   ├── scripts/                # Scripts utilitaires
│   │   └── seedDatabase.ts
│   └── server.ts               # Point d'entrée backend
├── src/                        # Frontend React
│   ├── components/
│   ├── pages/
│   ├── stores/                 # Zustand stores
│   └── services/               # Services API
├── .env                        # Variables d'environnement
├── package.json
└── vite.config.ts
```

---

## 📚 **RESSOURCES**

- **Documentation MongoDB :** https://docs.mongodb.com/
- **Documentation Express :** https://expressjs.com/
- **Documentation React :** https://react.dev/
- **Documentation Vite :** https://vitejs.dev/

---

## ✅ **CHECKLIST DE VÉRIFICATION**

Avant de démarrer, assurez-vous que :

- [ ] Node.js est installé (v18+)
- [ ] MongoDB est installé et démarré
- [ ] Les dépendances sont installées (`npm install`)
- [ ] Le fichier `.env` est configuré
- [ ] La base de données est initialisée (`npm run seed`)
- [ ] Le backend démarre sans erreur
- [ ] Le frontend démarre sans erreur
- [ ] Vous pouvez vous connecter avec un compte de test

---

## 🎉 **C'EST PARTI !**

Vous êtes maintenant prêt à utiliser TaskFlow. Bon développement ! 🚀

Pour toute question ou problème, consultez la section Dépannage ci-dessus.
