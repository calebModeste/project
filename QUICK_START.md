# 🚀 LANCEMENT RAPIDE - TaskFlow

## 📋 Prérequis

- Node.js (v18+)
- MongoDB (installé et démarré)

## ⚡ Démarrage en 3 étapes

### 1️⃣ Installer les dépendances

```bash
npm install
```

### 2️⃣ Démarrer MongoDB

**Windows (PowerShell en admin) :**

```bash
mongod
# Ou si service installé
net start MongoDB
```

**macOS/Linux :**

```bash
sudo systemctl start mongod
# Ou avec Homebrew
brew services start mongodb-community
```

### 3️⃣ Initialiser la base de données

```bash
npm run seed
```

Cela créera 5 utilisateurs, 5 projets et 20+ tâches de test.

### 4️⃣ Lancer l'application

```bash
npm run dev
```

🎯 **Frontend :** http://localhost:5173  
🔧 **Backend :** http://localhost:3001

## 🔐 Comptes de test

| Email              | Mot de passe |
| ------------------ | ------------ |
| admin@taskflow.com | Admin123!    |
| alice@taskflow.com | Alice123!    |
| bob@taskflow.com   | Bob123!      |

## 📝 Commandes utiles

```bash
npm run dev              # Lancer frontend + backend
npm run dev:frontend     # Lancer uniquement React
npm run dev:backend      # Lancer uniquement Express
npm run seed            # Réinitialiser la base de données
npm run build           # Build de production
npm run lint            # Vérifier le code
```

## 🐛 Problèmes courants

### Port 3001 déjà utilisé

```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3001 | xargs kill -9
```

### MongoDB ne démarre pas

- Vérifier que MongoDB est installé : `mongod --version`
- Vérifier que le service est démarré
- Vérifier l'URI dans `.env` : `mongodb://localhost:27017/taskflow`

### Erreur de modules

```bash
rm -rf node_modules package-lock.json
npm install
```

---

📖 **Documentation complète :** Voir [INSTALLATION.md](INSTALLATION.md)
