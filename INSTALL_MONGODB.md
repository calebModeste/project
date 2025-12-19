# 🗄️ INSTALLATION DE MONGODB SUR WINDOWS

MongoDB n'est pas détecté sur votre système. Voici comment l'installer.

---

## 📥 **MÉTHODE 1 : Installation Standard (RECOMMANDÉ)**

### 1. Télécharger MongoDB

1. Allez sur : https://www.mongodb.com/try/download/community
2. Sélectionnez :
   - **Version :** 7.0 ou supérieure
   - **Platform :** Windows
   - **Package :** MSI
3. Cliquez sur **Download**

### 2. Installer MongoDB

1. **Double-cliquez** sur le fichier `.msi` téléchargé
2. Suivez l'assistant d'installation :

   - Choisissez **Complete** pour une installation complète
   - **Cochez** "Install MongoDB as a Service"
   - **Cochez** "Run service as Network Service user"
   - Laissez le chemin par défaut : `C:\Program Files\MongoDB\Server\7.0\`

3. **Décochez** "Install MongoDB Compass" (optionnel, c'est l'interface graphique)

### 3. Vérifier l'installation

Ouvrez un **nouveau** PowerShell (en tant qu'administrateur) :

```powershell
# Vérifier que MongoDB est installé
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --version
```

### 4. Ajouter MongoDB au PATH (Important!)

**Option A : Via l'interface Windows**

1. Touche Windows + Rechercher "variables d'environnement"
2. Cliquer sur "Modifier les variables d'environnement système"
3. Cliquer sur "Variables d'environnement"
4. Dans "Variables système", sélectionner "Path" → "Modifier"
5. Cliquer sur "Nouveau"
6. Ajouter : `C:\Program Files\MongoDB\Server\7.0\bin`
7. Cliquer sur "OK" sur toutes les fenêtres

**Option B : Via PowerShell (en tant qu'administrateur)**

```powershell
$mongoPath = "C:\Program Files\MongoDB\Server\7.0\bin"
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";$mongoPath", [System.EnvironmentVariableTarget]::Machine)
```

### 5. Redémarrer le terminal

⚠️ **IMPORTANT :** Fermez et rouvrez tous vos terminaux pour que le PATH soit mis à jour.

### 6. Tester MongoDB

```powershell
# Dans un nouveau terminal
mongod --version
mongosh --version
```

---

## 📥 **MÉTHODE 2 : Installation via Chocolatey (Alternative)**

Si vous avez Chocolatey installé :

```powershell
# En tant qu'administrateur
choco install mongodb
choco install mongodb-shell
```

---

## 🚀 **DÉMARRER MONGODB**

### Si installé comme service (recommandé)

MongoDB démarre automatiquement. Pour le contrôler :

```powershell
# Vérifier l'état
sc query MongoDB

# Démarrer
net start MongoDB

# Arrêter
net stop MongoDB

# Redémarrer
net stop MongoDB
net start MongoDB
```

### Si installé manuellement

```powershell
# Créer le dossier de données
New-Item -ItemType Directory -Force -Path C:\data\db

# Démarrer MongoDB
mongod --dbpath="C:\data\db"
```

---

## 🧪 **TESTER LA CONNEXION**

### 1. Vérifier que MongoDB est démarré

```powershell
# Vérifier le service
Get-Service MongoDB

# Devrait afficher : Status = Running
```

### 2. Se connecter avec mongosh

```powershell
mongosh

# Vous devriez voir :
# Current Mongosh Log ID: ...
# Connecting to: mongodb://127.0.0.1:27017
# Using MongoDB: 7.0.x
# Using Mongosh: x.x.x
```

### 3. Tester quelques commandes

```javascript
// Dans mongosh
show dbs              // Liste des bases de données
use test              // Créer/sélectionner une base
db.test.insertOne({name: "test"})  // Insérer un document
db.test.find()        // Trouver les documents
exit                  // Quitter mongosh
```

---

## 🐛 **DÉPANNAGE**

### Problème : "mongod" n'est pas reconnu

**Cause :** MongoDB n'est pas dans le PATH

**Solution :**

1. Vérifier que MongoDB est installé dans `C:\Program Files\MongoDB\Server\7.0\bin`
2. Ajouter ce chemin au PATH (voir étape 4 ci-dessus)
3. **Redémarrer tous les terminaux**

### Problème : Service MongoDB ne démarre pas

**Solution 1 :** Vérifier les logs

```powershell
Get-Content "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"
```

**Solution 2 :** Recréer les dossiers de données

```powershell
# En tant qu'administrateur
Remove-Item -Path "C:\data\db" -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path "C:\data\db"

# Redémarrer le service
net stop MongoDB
net start MongoDB
```

### Problème : Port 27017 déjà utilisé

```powershell
# Trouver le processus
netstat -ano | findstr :27017

# Tuer le processus (remplacer <PID> par le numéro trouvé)
taskkill /PID <PID> /F
```

---

## 📱 **INSTALLER MONGODB COMPASS (Interface Graphique)**

MongoDB Compass est une interface graphique pratique pour visualiser vos données.

### Téléchargement :

https://www.mongodb.com/try/download/compass

### Utilisation :

1. Lancer MongoDB Compass
2. Se connecter à : `mongodb://localhost:27017`
3. Vous verrez toutes vos bases de données

---

## ✅ **CHECKLIST DE VÉRIFICATION**

Avant de passer à TaskFlow, vérifiez que :

- [ ] MongoDB est installé
- [ ] MongoDB est dans le PATH
- [ ] Le service MongoDB est démarré
- [ ] `mongod --version` fonctionne
- [ ] `mongosh` se connecte sans erreur
- [ ] Le port 27017 est accessible

---

## 🎉 **PROCHAINE ÉTAPE**

Une fois MongoDB installé et fonctionnel, retournez au projet TaskFlow :

```bash
cd "C:\Users\tsiba\Documents\cours\Master IA\api create js\projet\project"
npm run seed
npm run dev
```

---

## 📚 **RESSOURCES**

- **Documentation officielle :** https://docs.mongodb.com/manual/tutorial/install-mongodb-on-windows/
- **Compass :** https://www.mongodb.com/products/compass
- **MongoDB University (gratuit) :** https://university.mongodb.com/
