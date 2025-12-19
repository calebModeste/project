# 🏗️ Guide Complet du Backend - TaskFlow
## Avec Explications Ligne par Ligne

---

## 📋 Vue d'ensemble

Le backend de TaskFlow est construit avec **Express.js + TypeScript + MongoDB**, utilisant l'architecture **Domain-Driven Design (DDD)**. Il implémente **JWT** pour l'authentification, **Joi** pour la validation, et **Mongoose** pour la modélisation des données.

---

## 🔧 Scripts et Configuration Backend

### Scripts NPM Backend
```json
{
  "dev:backend": "nodemon --exec tsx api/server.ts",  // Démarre le serveur avec rechargement auto
  "build": "tsc && vite build",                       // Compile TypeScript et build le frontend
  "typecheck": "tsc --noEmit"                        // Vérifie les types sans générer de fichiers
}
```

### Variables d'Environnement (`.env`)
```env
PORT=3001                    # Port du serveur backend
JWT_SECRET=votre_secret_jwt  # Secret pour signer les tokens JWT
MONGODB_URI=mongodb://localhost:27017/taskflow  # URI MongoDB
```

---

## 🏗️ Architecture Backend DDD

```
api/
├── domain/                    # 🎯 Cœur métier
│   ├── models/                # Entités et Value Objects
│   │   ├── User.ts           # Modèle utilisateur
│   │   └── Task.ts           # Modèle tâche
│   └── repositories/         # Interfaces (contrats)
├── application/              # 🔧 Logique d'application
│   ├── services/             # Use Cases / Services
│   │   ├── auth.service.ts   # Authentification
│   │   └── task.service.ts   # Gestion des tâches
│   └── dto/                  # Data Transfer Objects
├── infrastructure/           # ⚙️ Implémentation technique
│   ├── database/             # Configuration MongoDB
│   └── repositories/         # Implémentation des repos
└── presentation/             # 🖥️ Interface avec le monde extérieur
    ├── controllers/           # Gestion des requêtes HTTP
    ├── middleware/           # Validation, auth, error handling
    └── routes/               # Définition des endpoints
```

---

## 🎯 Domain Layer - Cœur Métier

### User Model (`api/domain/models/User.ts`) - LIGNE PAR LIGNE

```typescript
// Ligne 1: Import de Mongoose pour la modélisation MongoDB
import mongoose, { Document, Schema } from 'mongoose';

// Ligne 3: Import de bcrypt pour le hashage des mots de passe
import bcrypt from 'bcryptjs';

// Lignes 5-14: Interface TypeScript pour l'utilisateur
export interface IUser extends Document {
  _id: string;                    // ID MongoDB unique
  username: string;               // Nom d'utilisateur unique
  email: string;                  // Email unique
  password: string;               // Mot de passe hashé
  role: 'user' | 'admin';        // Rôle avec valeurs limitées
  createdAt: Date;               // Date de création
  
  // Méthode instance pour comparer les mots de passe
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Lignes 16-45: Schéma Mongoose définit la structure MongoDB
const userSchema = new Schema<IUser>(
  {
    // Lignes 18-22: Champ username avec validation
    username: {
      type: String,           // Type String
      required: [true, 'Username is required'],  // Requis avec message d'erreur
      unique: true,           // Doit être unique dans la collection
      trim: true,             // Supprime les espaces au début/fin
      minlength: [3, 'Username must be at least 3 characters'],  // Longueur minimale
      maxlength: [30, 'Username cannot exceed 30 characters'],   // Longueur maximale
      match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
    },
    
    // Lignes 24-30: Champ email avec validation
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,        // Convertit en minuscules automatiquement
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']  // Regex email simple
    },
    
    // Lignes 32-37: Champ password avec validation
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false           // Par défaut, n'inclut pas le password dans les requêtes
    },
    
    // Ligne 39: Champ role avec valeur par défaut
    role: {
      type: String,
      enum: ['user', 'admin'],  // Valeurs autorisées seulement
      default: 'user'           // Valeur par défaut pour nouveaux utilisateurs
    }
  },
  {
    // Lignes 43-44: Options du schéma
    timestamps: true,  // Ajoute automatiquement createdAt et updatedAt
  }
);

// Lignes 47-57: Middleware PRE-SAVE pour hasher le mot de passe AVANT sauvegarde
userSchema.pre('save', async function (next) {
  // Ligne 48: Vérifie si le mot de passe a été modifié
  if (!this.isModified('password')) {
    return next();  // Si pas modifié, continue sans hasher
  }
  
  try {
    // Ligne 52: Génère un salt (sel) pour le hashage
    const salt = await bcrypt.genSalt(12);  // 12 rounds = bon équilibre sécurité/performance
    
    // Ligne 54: Hash le mot de passe avec le salt
    this.password = await bcrypt.hash(this.password, salt);
    
    next();  // Continue vers la sauvegarde
  } catch (error) {
    next(error as Error);  // Passe l'erreur au middleware suivant
  }
});

// Lignes 59-65: Méthode instance pour comparer les mots de passe
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  try {
    // Ligne 62: Compare le mot de passe en clair avec le hash stocké
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    // Ligne 65: Retourne false en cas d'erreur (mot de passe incorrect)
    return false;
  }
};

// Ligne 68: Export du modèle Mongoose
export const User = mongoose.model<IUser>('User', userSchema);
```

---

### Task Model (`api/domain/models/Task.ts`) - LIGNE PAR LIGNE

```typescript
// Lignes 1-2: Imports Mongoose et référence au modèle User
import mongoose, { Document, Schema, Types } from 'mongoose';
import { IUser } from './User.js';

// Lignes 4-23: Interface TypeScript pour la tâche
export interface ITask extends Document {
  _id: string;                                    // ID MongoDB unique
  title: string;                                  // Titre de la tâche
  description: string;                            // Description détaillée
  status: 'todo' | 'in-progress' | 'done';     // Statut avec valeurs limitées
  priority: 'low' | 'medium' | 'high';         // Priorité avec valeurs limitées
  assignee: Types.ObjectId | IUser;            // Référence à l'utilisateur assigné
  project: {                                     // Objet projet imbriqué
    _id: string;
    name: string;
    color: string;
  };
  dueDate?: Date;                                // Date d'échéance (optionnelle)
  tags: string[];                                // Tableau de tags
  createdAt: Date;                               // Date de création
  updatedAt: Date;                               // Date de mise à jour
}

// Lignes 25-70: Schéma Mongoose pour les tâches
const taskSchema = new Schema<ITask>(
  {
    // Lignes 27-32: Champ titre avec validation
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Task title cannot exceed 200 characters']
    },
    
    // Lignes 34-38: Champ description
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
      maxlength: [1000, 'Task description cannot exceed 1000 characters']
    },
    
    // Lignes 40-44: Champ statut avec valeur par défaut
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'done'],
      default: 'todo'
    },
    
    // Lignes 46-50: Champ priorité avec valeur par défaut
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    
    // Lignes 52-57: Référence à l'utilisateur assigné
    assignee: {
      type: Schema.Types.ObjectId,  // Type référence MongoDB
      ref: 'User',                  // Référence au modèle User
      required: [true, 'Task must have an assignee']  // Requis
    },
    
    // Lignes 59-66: Objet projet imbriqué
    project: {
      _id: { type: String, required: true },
      name: { type: String, required: true },
      color: { 
        type: String, 
        default: '#3B82F6',  // Bleu par défaut
        match: [/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color']  // Validation hex color
      }
    },
    
    // Ligne 68: Date d'échéance optionnelle
    dueDate: {
      type: Date,
      required: false  // Optionnel
    },
    
    // Ligne 72: Tableau de tags
    tags: [{
      type: String,
      trim: true,
      lowercase: true  // Convertit en minuscules
    }]
  },
  {
    // Lignes 77-78: Options du schéma
    timestamps: true,  // createdAt et updatedAt automatiques
  }
);

// Lignes 81-85: Index pour améliorer les performances des requêtes
taskSchema.index({ assignee: 1, status: 1 });  // Index composite
taskSchema.index({ createdAt: -1 });          // Index sur date de création (décroissante)

// Ligne 88: Export du modèle
export const Task = mongoose.model<ITask>('Task', taskSchema);
```

---

## 🔧 Application Layer - Services

### AuthService (`api/application/services/auth.service.ts`) - LIGNE PAR LIGNE

```typescript
// Ligne 1: Import JWT pour générer les tokens
import jwt from 'jsonwebtoken';

// Lignes 2-3: Import du modèle User et son interface
import { User } from '../../domain/models/User.js';
import { IUser } from '../../domain/models/User.js';

// Lignes 5-11: Interface pour les réponses d'authentification
export interface AuthResponse {
  success: boolean;           // Succès de l'opération
  token?: string;            // Token JWT (optionnel)
  user?: Partial<IUser>;     // Données utilisateur (sans password)
  error?: string;            // Message d'erreur (optionnel)
}

// Ligne 13: Déclaration de la classe AuthService
export class AuthService {
  
  // Lignes 14-18: Méthode privée pour générer un token JWT
  private generateToken(userId: string): string {
    // Ligne 16: Signe le token avec l'ID utilisateur et expiration
    return jwt.sign(
      { userId },                           // Payload : données à encoder
      process.env.JWT_SECRET!,              // Secret depuis variable d'env
      { expiresIn: '7d' }                   // Expire dans 7 jours
    );
    // NOTE: Le ! après JWT_SECRET indique "je sais que cette valeur existe"
  }

  // Lignes 20-54: Méthode d'inscription complète
  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    try {
      // Lignes 23-26: Vérifie si l'utilisateur existe déjà
      const existingUser = await User.findOne({ 
        $or: [{ email }, { username }]  // $or = email OU username
      });
      
      // Lignes 27-32: Retourne erreur si utilisateur existe
      if (existingUser) {
        return {
          success: false,
          // Message spécifique selon ce qui existe déjà
          error: existingUser.email === email 
            ? 'Email already registered' 
            : 'Username already taken'
        };
      }

      // Lignes 35-37: Crée nouvel utilisateur avec données fournies
      const user = new User({ username, email, password });
      await user.save();  // Sauvegarde avec pré-hashage automatique

      // Ligne 40: Génère token JWT pour le nouvel utilisateur
      const token = this.generateToken(user._id.toString());

      // Lignes 43-50: Retourne succès avec token et données utilisateur
      return {
        success: true,
        token,
        user: {  // Données utilisateur sans le password
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      };
    } catch (error) {
      // Lignes 52-54: Gestion d'erreur globale
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Registration failed'  // Message générique pour le client
      };
    }
  }

  // Lignes 56-95: Méthode de connexion
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Lignes 59-61: Recherche utilisateur par email
      const user = await User.findOne({ email });
      if (!user) {
        return {
          success: false,
          error: 'Invalid credentials'  // Message générique (ne révèle pas l'existence)
        };
      }

      // Lignes 66-71: Vérifie le mot de passe
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return {
          success: false,
          error: 'Invalid credentials'  // Même message que pour email inexistant
        };
      }

      // Ligne 75: Génère token JWT pour utilisateur connecté
      const token = this.generateToken(user._id.toString());

      // Lignes 78-86: Retourne succès avec token et données utilisateur
      return {
        success: true,
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      };
    } catch (error) {
      // Lignes 90-93: Gestion d'erreur
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Login failed'
      };
    }
  }
}
```

---

### TaskService (`api/application/services/task.service.ts`) - LIGNE PAR LIGNE

```typescript
// Lignes 1-2: Import du modèle Task et interface
import { Task } from '../../domain/models/Task.js';
import { ITask } from '../../domain/models/Task.js';

// Lignes 4-10: Interface pour les réponses du service task
export interface TaskResponse {
  success: boolean;     // Succès de l'opération
  data?: any;          // Données retournées (générique)
  error?: string;      // Message d'erreur
}

// Ligne 12: Déclaration de la classe TaskService
export class TaskService {
  
  // Lignes 14-34: Création d'une nouvelle tâche
  async createTask(taskData: Partial<ITask>): Promise<TaskResponse> {
    try {
      // Ligne 16: Crée instance Task avec données fournies
      const task = new Task(taskData);
      
      // Ligne 17: Sauvegarde dans MongoDB
      await task.save();
      
      // Lignes 20-25: Populate (jointure) pour enrichir la réponse
      const populatedTask = await Task.findById(task._id)
        .populate('assignee', 'username email')  // Jointure User : retourne username+email
        .populate('project', 'name color');      // Jointure Project : retourne name+color
      
      // Lignes 28-31: Retourne succès avec tâche enrichie
      return {
        success: true,
        data: populatedTask
      };
    } catch (error) {
      // Lignes 33-34: Gestion d'erreur
      console.error('Create task error:', error);
      return {
        success: false,
        error: 'Failed to create task'
      };
    }
  }

  // Lignes 36-54: Récupération de toutes les tâches
  async getTasks(filters: any = {}): Promise<TaskResponse> {
    try {
      // Lignes 39-46: Construction de la requête avec populate et tri
      const query = Task.find(filters)           // Filtres optionnels
        .populate('assignee', 'username email')  // Jointure User
        .populate('project', 'name color')       // Jointure Project
        .sort({ createdAt: -1 });               // Tri par date décroissante
      
      // Ligne 48: Exécution de la requête
      const tasks = await query.exec();
      
      // Lignes 51-54: Retourne les tâches
      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Get tasks error:', error);
      return {
        success: false,
        error: 'Failed to fetch tasks'
      };
    }
  }

  // Lignes 56-80: Récupération d'une tâche par ID
  async getTaskById(taskId: string): Promise<TaskResponse> {
    try {
      // Lignes 59-65: Recherche avec populate
      const task = await Task.findById(taskId)
        .populate('assignee', 'username email')
        .populate('project', 'name color');
      
      // Lignes 67-71: Vérifie si la tâche existe
      if (!task) {
        return {
          success: false,
          error: 'Task not found'
        };
      }
      
      // Lignes 74-77: Retourne la tâche
      return {
        success: true,
        data: task
      };
    } catch (error) {
      console.error('Get task error:', error);
      return {
        success: false,
        error: 'Failed to fetch task'
      };
    }
  }

  // Lignes 82-110: Mise à jour d'une tâche
  async updateTask(taskId: string, updateData: Partial<ITask>): Promise<TaskResponse> {
    try {
      // Lignes 85-91: Update avec options
      const task = await Task.findByIdAndUpdate(
        taskId,                          // ID de la tâche
        updateData,                      // Données à mettre à jour
        { 
          new: true,                     // Retourne le document mis à jour
          runValidators: true            // Exécute les validateurs du schéma
        }
      )
        .populate('assignee', 'username email')
        .populate('project', 'name color');
      
      // Lignes 93-97: Vérifie si la tâche existe
      if (!task) {
        return {
          success: false,
          error: 'Task not found'
        };
      }
      
      // Lignes 100-103: Retourne la tâche mise à jour
      return {
        success: true,
        data: task
      };
    } catch (error) {
      console.error('Update task error:', error);
      return {
        success: false,
        error: 'Failed to update task'
      };
    }
  }

  // Lignes 112-136: Suppression d'une tâche
  async deleteTask(taskId: string): Promise<TaskResponse> {
    try {
      // Ligne 115: Suppression directe par ID
      const task = await Task.findByIdAndDelete(taskId);
      
      // Lignes 117-122: Vérifie si la tâche existait
      if (!task) {
        return {
          success: false,
          error: 'Task not found'
        };
      }
      
      // Lignes 125-128: Retourne succès
      return {
        success: true,
        data: { message: 'Task deleted successfully' }
      };
    } catch (error) {
      console.error('Delete task error:', error);
      return {
        success: false,
        error: 'Failed to delete task'
      };
    }
  }
}
```

---

## ⚙️ Infrastructure Layer - Base de Données

### MongoDB Configuration (`api/infrastructure/database/mongodb.ts`) - LIGNE PAR LIGNE

```typescript
// Ligne 1: Import de Mongoose pour MongoDB
import mongoose from 'mongoose';

// Ligne 3: Interface pour la configuration de connexion
interface MongoConfig {
  uri: string;        // URI de connexion MongoDB
  dbName?: string;    // Nom de la base (optionnel)
}

// Ligne 6: Classe pour gérer la connexion MongoDB
export class MongoDBConnection {
  private static instance: MongoDBConnection;  // Singleton pattern
  private isConnected: boolean = false;        // État de connexion

  // Ligne 10: Constructeur privé (singleton)
  private constructor() {}

  // Lignes 13-17: Méthode statique pour obtenir l'instance unique
  public static getInstance(): MongoDBConnection {
    if (!MongoDBConnection.instance) {
      MongoDBConnection.instance = new MongoDBConnection();
    }
    return MongoDBConnection.instance;
  }

  // Lignes 20-47: Méthode principale de connexion
  public async connect(config: MongoConfig): Promise<void> {
    try {
      // Ligne 22: Vérifie si déjà connecté
      if (this.isConnected) {
        console.log('MongoDB already connected');
        return;
      }

      // Lignes 26-31: Configuration de connexion Mongoose
      const mongooseOptions = {
        maxPoolSize: 10,        // Pool de connexions max
        serverSelectionTimeoutMS: 5000,  // Timeout 5 secondes
        socketTimeoutMS: 45000,         // Socket timeout 45 secondes
        bufferCommands: false,            // Pas de buffer si déconnecté
      };

      // Ligne 34: Connexion à MongoDB
      await mongoose.connect(config.uri, mongooseOptions);
      
      // Ligne 36: Met à jour l'état de connexion
      this.isConnected = true;
      
      console.log('MongoDB connected successfully');
      
      // Lignes 40-45: Gestionnaire d'événements pour la déconnexion
      mongoose.connection.on('disconnected', () => {
        console.log('MongoDB disconnected');
        this.isConnected = false;
      });

    } catch (error) {
      // Lignes 47-48: Gestion d'erreur de connexion
      console.error('MongoDB connection error:', error);
      throw error;  // Propage l'erreur pour le traitement supérieur
    }
  }

  // Lignes 51-57: Méthode de déconnexion
  public async disconnect(): Promise<void> {
    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('MongoDB disconnected');
    } catch (error) {
      console.error('MongoDB disconnection error:', error);
      throw error;
    }
  }

  // Ligne 60: Getter pour vérifier l'état de connexion
  public getConnectionStatus(): boolean {
    return this.isConnected;
  }
}
```

---

## 🖥️ Presentation Layer - Contrôleurs & Routes

### Auth Controller (`api/presentation/controllers/auth.controller.ts`) - LIGNE PAR LIGNE

```typescript
// Lignes 1-4: Imports Express et services
import { Request, Response } from 'express';
import { AuthService } from '../../application/services/auth.service.js';
import { validateRegistration, validateLogin } from '../middleware/validation.js';

// Ligne 6: Instance du service d'authentification
const authService = new AuthService();

// Lignes 9-35: Contrôleur d'inscription
export const register = async (req: Request, res: Response) => {
  try {
    // Lignes 11-13: Extraction des données du body
    const { username, email, password } = req.body;
    
    // Ligne 16: Validation des données d'entrée
    const validationResult = validateRegistration(req.body);
    if (!validationResult.isValid) {
      // Ligne 18: Retourne 400 avec message d'erreur de validation
      return res.status(400).json({ 
        success: false, 
        error: validationResult.error 
      });
    }

    // Ligne 23: Appel au service d'application
    const result = await authService.register(username, email, password);
    
    // Lignes 25-29: Réponse selon le résultat
    if (result.success) {
      res.status(201).json(result);  // 201 = Created
    } else {
      res.status(400).json(result);  // 400 = Bad Request
    }
    
  } catch (error) {
    // Lignes 32-34: Gestion d'erreur globale
    console.error('Register controller error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
};

// Lignes 38-62: Contrôleur de connexion
export const login = async (req: Request, res: Response) => {
  try {
    // Lignes 40-41: Extraction des données
    const { email, password } = req.body;
    
    // Ligne 44: Validation des données
    const validationResult = validateLogin(req.body);
    if (!validationResult.isValid) {
      return res.status(400).json({ 
        success: false, 
        error: validationResult.error 
      });
    }

    // Ligne 50: Appel au service
    const result = await authService.login(email, password);
    
    // Lignes 52-57: Réponse selon le résultat
    if (result.success) {
      res.json(result);  // 200 = OK
    } else {
      res.status(401).json(result);  // 401 = Unauthorized
    }
    
  } catch (error) {
    console.error('Login controller error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
};
```

---

### Task Controller (`api/presentation/controllers/task.controller.ts`) - LIGNE PAR LIGNE

```typescript
// Lignes 1-6: Imports Express, services, middleware
import { Request, Response } from 'express';
import { TaskService } from '../../application/services/task.service.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateTask } from '../middleware/validation.js';

// Ligne 8: Interface pour étendre Request avec user
interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

// Ligne 15: Instance du service
const taskService = new TaskService();

// Lignes 18-39: Création d'une tâche
export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    // Lignes 20-23: Construction des données avec utilisateur connecté
    const taskData = {
      ...req.body,              // Données du body
      assignee: req.user.userId  // Force l'assignee à l'utilisateur connecté
    };
    
    // Ligne 26: Appel au service
    const result = await taskService.createTask(taskData);
    
    // Lignes 28-33: Réponse selon le résultat
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
    
  } catch (error) {
    console.error('Create task controller error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Lignes 42-57: Récupération des tâches de l'utilisateur
export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    // Ligne 44: Filtre par utilisateur connecté (sécurité)
    const filters = { assignee: req.user.userId };
    
    // Ligne 46: Appel au service avec filtres
    const result = await taskService.getTasks(filters);
    
    // Ligne 48: Réponse toujours 200, même tableau vide
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
    
  } catch (error) {
    console.error('Get tasks controller error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Lignes 60-89: Mise à jour d'une tâche avec vérification d'ownership
export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;  // ID depuis URL params
    
    // Lignes 66-71: Vérifie que la tâche existe et appartient à l'utilisateur
    const existingTask = await Task.findById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // VÉRIFICATION D'OWNERSHIP CRITIQUE
    if (existingTask.assignee.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to update this task' });
    }
    
    // Ligne 78: Appel au service
    const result = await taskService.updateTask(id, req.body);
    
    // Lignes 80-85: Réponse
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
    
  } catch (error) {
    console.error('Update task controller error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Lignes 92-121: Suppression d'une tâche avec vérification d'ownership
export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    // Lignes 98-108: Vérification d'ownership (CRITIQUE POUR LA SÉCURITÉ)
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // VÉRIFICATION: L'utilisateur peut-il supprimer cette tâche ?
    if (task.assignee.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this task' });
    }
    
    // Ligne 113: Appel au service pour suppression
    const result = await taskService.deleteTask(id);
    
    // Lignes 115-120: Réponse
    if (result.success) {
      res.json(result);
    } else {
      res.status(404).json({ error: result.error });
    }
    
  } catch (error) {
    console.error('Delete task controller error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
```

---

## 🔒 Middleware - Sécurité & Validation

### Authentication Middleware (`api/presentation/middleware/auth.ts`) - LIGNE PAR LIGNE

```typescript
// Lignes 1-3: Imports JWT et types
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

// Lignes 5-9: Interface pour le payload JWT
interface TokenPayload {
  userId: string;
  email: string;
}

// Lignes 11-13: Interface pour étendre Request Express
interface AuthRequest extends Request {
  user?: TokenPayload;  // Ajoute la propriété user
}

// Lignes 15-42: Middleware d'authentification principal
export const authenticateToken = (
  req: AuthRequest, 
  res: Response, 
  next: NextFunction
) => {
  try {
    // Ligne 19: Extrait l'en-tête Authorization
    const authHeader = req.headers['authorization'];
    
    // Ligne 20: Extrait le token (format: "Bearer TOKEN")
    const token = authHeader && authHeader.split(' ')[1];
    
    // Lignes 23-26: Vérifie si le token existe
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access token required' 
      });
    }
    
    // Lignes 29-32: Vérifie et décode le token JWT
    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET!  // Secret depuis variable d'env
    ) as TokenPayload;
    
    // Ligne 34: Ajoute les données utilisateur à la requête
    req.user = decoded;
    
    // Ligne 36: Continue vers le prochain middleware/controller
    next();
    
  } catch (error) {
    // Lignes 39-41: Gestion des erreurs JWT
    return res.status(403).json({ 
      success: false, 
      error: 'Invalid or expired token' 
    });
  }
};
```

---

### Validation Middleware (`api/presentation/middleware/validation.ts`) - LIGNE PAR LIGNE

```typescript
// Ligne 1: Import Joi pour la validation
import Joi from 'joi';

// Lignes 3-16: Schéma de validation pour l'inscription
const registrationSchema = Joi.object({
  username: Joi.string()
    .alphanum()                    // Alphanumérique seulement
    .min(3).max(30)               // Longueur 3-30 caractères
    .required(),                   // Requis
  
  email: Joi.string()
    .email()                       // Format email valide
    .required(),
  
  password: Joi.string()
    .min(6)                        // Minimum 6 caractères
    .required()
    .pattern(new RegExp('.*[A-Z].*'))  // Au moins une majuscule
    .message('Password must contain at least one uppercase letter')
});

// Lignes 18-24: Schéma de validation pour la connexion
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(1).required()  // Au moins 1 caractère
});

// Lignes 26-33: Schéma de validation pour les tâches
const taskSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().min(1).max(1000).required(),
  status: Joi.string().valid('todo', 'in-progress', 'done').optional(),
  priority: Joi.string().valid('low', 'medium', 'high').optional(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string()).optional()
});

// Lignes 35-41: Fonction de validation de l'inscription
export const validateRegistration = (data: any) => {
  const { error } = registrationSchema.validate(data);
  return {
    isValid: !error,           // true si pas d'erreur
    error: error?.details[0]?.message  // Premier message d'erreur
  };
};

// Lignes 43-47: Fonction de validation de la connexion
export const validateLogin = (data: any) => {
  const { error } = loginSchema.validate(data);
  return {
    isValid: !error,
    error: error?.details[0]?.message
  };
};

// Lignes 49-53: Fonction de validation des tâches
export const validateTask = (data: any) => {
  const { error } = taskSchema.validate(data);
  return {
    isValid: !error,
    error: error?.details[0]?.message
  };
};
```

---

## 🚀 Server & Routes Configuration

### Server Setup (`api/server.ts`) - LIGNE PAR LIGNE

```typescript
// Lignes 1-10: Imports Express et configuration
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoDBConnection } from './infrastructure/database/mongodb.js';
import { authRoutes } from './presentation/routes/auth.routes.js';
import { taskRoutes } from './presentation/routes/task.routes.js';
import { errorHandler } from './presentation/middleware/errorHandler.js';

// Ligne 12: Charge les variables d'environnement
// EXPLICATION: dotenv charge les variables depuis .env dans process.env
dotenv.config();

// Ligne 14: Crée l'application Express
const app = express();

// Ligne 16: Configuration du port
const PORT = process.env.PORT || 3001;

// Lignes 19-23: Middleware global - CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',  // URL frontend
  credentials: true,  // Autorise les cookies/credentials
}));

// Lignes 25-26: Middleware global - Body parsing
app.use(express.json());        // Parse le JSON dans req.body
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded

// Lignes 29-30: Routes API
app.use('/api/auth', authRoutes);   // Routes d'authentification
app.use('/api/tasks', taskRoutes);  // Routes des tâches

// Ligne 33: Route de test pour vérifier que le serveur fonctionne
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'TaskFlow API is running',
    timestamp: new Date().toISOString()
  });
});

// Ligne 40: Middleware de gestion d'erreurs (DOIT être après les routes)
app.use(errorHandler);

// Lignes 43-62: Fonction de démarrage du serveur
const startServer = async () => {
  try {
    // Ligne 45: Connexion à MongoDB
    const mongoConnection = MongoDBConnection.getInstance();
    await mongoConnection.connect({
      uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow'
    });
    
    // Ligne 51: Démarrage du serveur Express
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
      console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth`);
      console.log(`📋 Task endpoints: http://localhost:${PORT}/api/tasks`);
    });
    
  } catch (error) {
    // Lignes 58-60: Gestion d'erreur critique
    console.error('Failed to start server:', error);
    process.exit(1);  // Quitte le processus avec code d'erreur
  }
};

// Ligne 63: Démarre le serveur
startServer();

// Lignes 66-72: Gestionnaire d'arrêt gracieux
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  
  try {
    // Ferme la connexion MongoDB proprement
    const mongoConnection = MongoDBConnection.getInstance();
    await mongoConnection.disconnect();
    
    console.log('✅ Server shutdown complete');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});
```

---

## 🔄 Flux de Requêtes Backend Complet

### 1. **Flux d'Inscription**
```
POST /api/auth/register
↓
Validation Joi (username, email, password)
↓
AuthController.register()
↓
AuthService.register() → Vérifie si existe
↓
User.save() → Pr-hash password
↓
Génération JWT token
↓
Réponse: { success: true, token, user }
```

### 2. **Flux de Création de Tâche**
```
POST /api/tasks (avec Bearer token)
↓
AuthMiddleware → Vérifie JWT token
↓
TaskController.createTask() → Force assignee = user connecté
↓
TaskService.createTask() → Validation métier
↓
Task.save() → Sauvegarde MongoDB
↓
Populate(User, Project) → Enrichit la réponse
↓
Réponse: { success: true, data: task }
```

### 3. **Flux de Suppression de Tâche (CRITIQUE)**
```
DELETE /api/tasks/:id (avec Bearer token)
↓
AuthMiddleware → Vérifie JWT token
↓
TaskController.deleteTask()
↓
VÉRIFICATION D'OWNERSHIP CRITIQUE:
  const task = await Task.findById(id)
  if (task.assignee.toString() !== userId) {
    return res.status(403).json({ error: 'Not authorized' })
  }
↓
TaskService.deleteTask() → Task.findByIdAndDelete()
↓
Réponse: { success: true, data: { message: 'Task deleted' } }
```

---

## 🎯 Points Clés de l'Architecture Backend

### ✅ **Sécurité Implémentée**
- **JWT** avec expiration (7 jours)
- **Hashage bcrypt** des mots de passe (salt rounds: 12)
- **Validation d'entrée** avec Joi
- **Vérification d'ownership** pour toutes les opérations
- **Password select: false** pour ne pas retourner les mots de passe

### ✅ **Architecture DDD Respectée**
- **Domain**: Modèles avec logique métier (comparePassword)
- **Application**: Services avec orchestration
- **Infrastructure**: MongoDB, implémentation technique
- **Presentation**: Controllers, middleware, routes

### ✅ **Performance & Évolutivité**
- **Indexes MongoDB** pour optimiser les requêtes
- **Connection pooling** (maxPoolSize: 10)
- **Population sélective** (.populate(fields))
- **Singleton pattern** pour MongoDB connection

### ✅ **Error Handling Complet**
- Try/catch dans tous les services et contrôleurs
- Messages d'erreur user-friendly
- Logs détaillés pour debugging
- Codes HTTP appropriés (201, 400, 401, 403, 404, 500)

---

Cette architecture backend robuste et sécurisée rend TaskFlow **scalable**, **maintenable** et **prêt pour la production**.