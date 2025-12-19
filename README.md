# 🎯 PRÉSENTATION ORALE - TASKFLOW
**Application de Gestion de Tâches Collaboratives**

## 👥 RÉPARTITION DES RÔLES (3 membres)

### 🗣️ **Membre 1** - Contexte & Architecture
### 🗣️ **Membre 2** - Backend Express + MongoDB  
### 🗣️ **Membre 3** - Frontend React + Démonstration

---

## 📋 PARTIE 1 - CONTEXTE & ARCHITECTURE

### 🎯 **Contexte du Projet**
> "TaskFlow est une application de gestion de tâches collaborative moderne, conçue pour simplifier le travail en équipe"

**Besoins fonctionnels identifiés :**
- ✅ Authentification sécurisée des utilisateurs
- ✅ Création et gestion des tâches (CRUD complet)
- ✅ Assignation des tâches aux membres
- ✅ Système de projets pour organiser les tâches
- ✅ Filtrage et recherche avancée
- ✅ Interface responsive et moderne

### 🏗️ **Architecture Technique - DDD (Domain-Driven Design)**

```
┌─────────────────────────────────────────┐
│              FRONTEND                   │
│         React + TypeScript              │
│         ┌─────────────────┐             │
│         │   Components    │             │
│         │     Pages       │             │
│         │    Services     │             │
│         └─────────────────┘             │
└─────────────────┬───────────────────────┘
                  │ API REST
┌─────────────────▼───────────────────────┐
│              BACKEND                   │
│         Express + TypeScript           │
│  ┌─────────────────────────────────┐   │
│  │  Routes  │ Services │  Models  │   │
│  └─────────────────────────────────┘   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│           BASE DE DONNÉES              │
│            MongoDB                     │
│      Collections: Users, Tasks,        │
│      Projects, etc.                    │
└─────────────────────────────────────────┘
```

### 🔑 **Points Clés de l'Architecture**

**Séparation des responsabilités :**
- **Frontend** : Interface utilisateur et logique de présentation
- **Backend** : Logique métier et sécurité
- **Base de données** : Persistance des données

**Sécurité intégrée :**
- Authentification JWT avec tokens sécurisés
- Hashage des mots de passe avec bcrypt
- Validation des données côté client ET serveur
- Gestion des erreurs centralisée

---

## 💻 PARTIE 2 - BACKEND EXPRESS + MONGODB

### 🚀 **Architecture DDD du Backend**

```
api/
├── domain/          # Entités métier
├── application/     # Services métier
├── infrastructure/  # Connexion DB, middlewares
└── presentation/    # Routes et contrôleurs
```

### 🗄️ **Modélisation MongoDB - Schémas Mongoose**

#### **User Schema** (`api/domain/models/user.model.ts`)
```typescript
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true }, // Champ unique
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  tasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }], // Référence
  projects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }] // Tableau
});
```

#### **Task Schema** (`api/domain/models/task.model.ts`)
```typescript
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  tags: [String], // Champ tableau
  dueDate: Date
}, { timestamps: true });
```

### 🔐 **Système d'Authentification**

#### **Routes d'authentification** (`api/presentation/routes/auth.routes.ts`)
```typescript
// Validation avec Joi
const registerSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

// Hashage du mot de passe
const hashedPassword = await bcrypt.hash(password, 12);

// Génération du JWT
const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
```

#### **Middleware d'authentification** (`api/infrastructure/middleware/auth.ts`)
```typescript
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};
```

### 🛠️ **Services CRUD** (`api/application/services/task.service.ts`)

#### **Exemple de service avec gestion d'erreurs**
```typescript
async createTask(taskData: any) {
  try {
    const task = new Task(taskData);
    await task.save();
    
    // Peupler les références
    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'username email')
      .populate('project', 'name color');
    
    return { success: true, data: populatedTask };
  } catch (error) {
    console.error('Error creating task:', error);
    return { success: false, error: 'Failed to create task' };
  }
}
```

### 🔧 **Configuration Express** (`api/server.ts`)
```typescript
// Middleware CORS configuré
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : 'http://localhost:5173',
  credentials: true
}));

// Gestion d'erreurs centralisée
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error(error.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});
```

---

## ⚛️ PARTIE 3 - FRONTEND REACT + DÉMONSTRATION

### 🎨 **Architecture DDD du Frontend**

```
src/
├── domain/          # Modèles et entités
├── application/     # Services et stores
├── presentation/    # Components et pages
└── infrastructure/  # API client
```

### 🔄 **State Management avec Zustand** (`src/application/stores/auth.store.ts`)
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  login: async (email, password) => {
    const response = await authService.login(email, password);
    localStorage.setItem('token', response.token);
    set({ user: response.user, token: response.token });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  }
}));
```

### 🛡️ **Routes Protégées** (`src/presentation/router/AppRouter.tsx`)
```typescript
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuthStore();
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};
```

### 🎯 **Service API Centralisé** (`src/infrastructure/api/apiClient.ts`)
```typescript
class ApiClient {
  async request<T>(method: string, url: string, data?: any): Promise<AxiosResponse<T>> {
    const token = localStorage.getItem('token');
    
    const config: AxiosRequestConfig = {
      method,
      url: `${this.baseURL}${url}`,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      ...(data && { data })
    };
    
    try {
      return await axios(config);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        // Token expiré
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw error;
    }
  }
}
```

### 🎪 **Démonstration Interactive**

#### **1. Authentification**
```
✅ Page de connexion avec validation
✅ Enregistrement avec vérification des doublons
✅ Redirection automatique après connexion
✅ Persistance de la session au rechargement
```

#### **2. Dashboard Principal**
```
✅ Liste des tâches avec animations fluides
✅ Filtres par statut (todo/in-progress/done)
✅ Recherche en temps réel
✅ Changement de statut direct dans la carte
✅ Suppression instantanée sans confirmation
```

#### **3. CRUD Complet**
```
✅ Création de tâche avec formulaire
✅ Édition avec pré-remplissage
✅ Suppression avec feedback visuel
✅ Assignation à des projets
✅ Gestion des dates d'échéance
```

---

## ❓ RÉPONSES AUX QUESTIONS POSSIBLES

### **Q: "Pourquoi avoir choisi MongoDB plutôt qu'une base SQL ?"**
**R:** MongoDB offre une flexibilité parfaite pour un projet en évolution rapide. Les documents JSON correspondent naturellement aux objets JavaScript, et le système d'agrégation est puissant pour les analyses. Pour une application de tâches où les champs peuvent évoluer, c'est idéal.

### **Q: "Comment gérez-vous la sécurité des mots de passe ?"**
**R:** Nous utilisons bcrypt avec un salt de 12 rounds. Le mot de passe est hashé côté serveur avant d'être stocké. Jamais stocké en clair. Le JWT a une expiration de 7 jours pour limiter les risques en cas de vol.

### **Q: "Pourquoi Zustand plutôt que Redux ?"**
**R:** Zustand est plus simple, plus léger (8kb vs 40kb), et n'a pas besoin de boilerplate. Parfait pour notre taille de projet. L'API est intuitive avec des hooks natifs.

### **Q: "Comment fonctionne le système de filtres ?"**
**R:** Les filtres sont gérés côté client pour une réactivité instantanée. On filtre le tableau de tâches en mémoire selon le statut sélectionné et le terme de recherche. Pas besoin d'appels API supplémentaires.

### **Q: "Comment gérez-vous les erreurs réseau ?"**
**R:** Try/catch dans tous les services, messages d'erreur clairs à l'utilisateur, retry automatique pour certaines erreurs, et gestion spéciale du 401 (token expiré) avec redirection vers login.

---

## 📊 POINTS FORTS DU PROJET

### ✅ **Fonctionnalités Obligatoires Implémentées**
- [x] Authentification complète (register/login/logout)
- [x] CRUD complet sur les tâches
- [x] Deux ressources minimum (Users, Tasks, Projects)
- [x] Validation des données côté client ET serveur
- [x] Gestion des erreurs centralisée
- [x] Interface moderne et responsive

### ✅ **Bonus Techniques**
- [x] Architecture DDD respectée
- [x] TypeScript partout pour la sécurité
- [x] Animations fluides avec Framer Motion
- [x] Toast notifications pour le feedback
- [x] Hot module replacement pour le dev
- [x] Logging détaillé pour le debug

### ✅ **Qualité du Code**
- [x] Composants React < 300 lignes
- [x] Séparation des responsabilités
- [x] Services réutilisables
- [x] Gestion d'état cohérente
- [x] Code commenté pour la maintenance

---

## 🚀 LANCEMENT DU PROJET

### Prérequis
- Node.js 18+
- MongoDB 6+
- npm ou pnpm

### Installation
```bash
# Cloner le projet
git clone <url>
cd task-manager-app

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos configurations

# Lancer MongoDB
mongod --dbpath /data/db

# Lancer l'application
npm run dev
```

### Scripts disponibles
- `npm run dev` - Lance frontend + backend en développement
- `npm run dev:frontend` - Lance uniquement le frontend
- `npm run dev:backend` - Lance uniquement le backend
- `npm run build` - Build pour la production
- `npm run preview` - Prévisualise le build de production

---

**🎉 MERCI POUR VOTRE ATTENTION !**
**Prêt pour la démonstration live !**

## 📱 Accès à l'application
- Frontend: http://localhost:5179
- Backend API: http://localhost:3001
- Documentation API: http://localhost:3001/api-docs (si Swagger configuré)