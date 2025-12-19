/**
 * Script pour créer et peupler la base de données MongoDB
 * Usage: npm run seed
 */

import dotenv from "dotenv";
import { connectDB, disconnectDB } from "../infrastructure/database/mongodb.js";
import { User } from "../domain/models/User.js";
import { Project } from "../domain/models/Project.js";
import { Task } from "../domain/models/Task.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log("Démarrage du seed de la base de données...\n");

    // Connexion à MongoDB
    await connectDB();

    // Suppression des données existantes
    console.log("Suppression des données existantes...");
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    console.log("Données supprimées\n");

    // Création des utilisateurs
    console.log("Création des utilisateurs...");
    const users = await User.create([
      {
        username: "admin",
        email: "admin@taskflow.com",
        password: "Admin123!",
        role: "admin",
      },
      {
        username: "alice",
        email: "alice@taskflow.com",
        password: "Alice123!",
        role: "user",
      },
      {
        username: "bob",
        email: "bob@taskflow.com",
        password: "Bob123!",
        role: "user",
      },
      {
        username: "charlie",
        email: "charlie@taskflow.com",
        password: "Charlie123!",
        role: "user",
      },
      {
        username: "diana",
        email: "diana@taskflow.com",
        password: "Diana123!",
        role: "user",
      },
    ]);

    console.log(`${users.length} utilisateurs créés`);
    users.forEach((user) => {
      console.log(`   - ${user.username} (${user.email})`);
    });
    console.log("");

    // Création des projets
    console.log("Création des projets...");
    const projects = await Project.create([
      {
        name: "Site Web E-commerce",
        description: "Développement du nouveau site e-commerce de l'entreprise",
        owner: users[0]._id,
        members: [users[0]._id, users[1]._id, users[2]._id],
        color: "#6366f1",
      },
      {
        name: "Application Mobile",
        description:
          "Application mobile iOS et Android pour la gestion des commandes",
        owner: users[0]._id,
        members: [users[0]._id, users[2]._id, users[3]._id],
        color: "#8b5cf6",
      },
      {
        name: "API REST",
        description: "Refonte complète de l'API backend avec documentation",
        owner: users[1]._id,
        members: [users[1]._id, users[3]._id, users[4]._id],
        color: "#10b981",
      },
      {
        name: "Marketing Q1 2025",
        description: "Campagne marketing pour le premier trimestre",
        owner: users[2]._id,
        members: [users[2]._id, users[4]._id],
        color: "#f59e0b",
      },
      {
        name: "Infrastructure Cloud",
        description: "Migration vers l'infrastructure cloud AWS",
        owner: users[0]._id,
        members: [users[0]._id, users[1]._id, users[3]._id, users[4]._id],
        color: "#ef4444",
      },
    ]);

    console.log(`${projects.length} projets créés`);
    projects.forEach((project) => {
      console.log(`   - ${project.name} (${project.members.length} membres)`);
    });
    console.log("");

    // Création des tâches
    console.log("Création des tâches...");

    const tasksData = [
      // Projet 1: Site Web E-commerce
      {
        title: "Maquette page d'accueil",
        description: "Créer les maquettes Figma pour la page d'accueil du site",
        status: "done",
        priority: "high",
        assignee: users[1]._id,
        project: projects[0]._id,
        dueDate: new Date("2025-12-22"),
        tags: ["design", "figma", "ui/ux"],
      },
      {
        title: "Intégration page produit",
        description: "Développer la page de détail produit en React",
        status: "in-progress",
        priority: "high",
        assignee: users[2]._id,
        project: projects[0]._id,
        dueDate: new Date("2025-12-25"),
        tags: ["frontend", "react", "typescript"],
      },
      {
        title: "API catalogue produits",
        description: "Créer l'endpoint API pour le catalogue produits",
        status: "todo",
        priority: "medium",
        assignee: users[0]._id,
        project: projects[0]._id,
        dueDate: new Date("2025-12-28"),
        tags: ["backend", "api", "mongodb"],
      },
      {
        title: "Tests E2E checkout",
        description:
          "Écrire les tests end-to-end pour le processus de commande",
        status: "todo",
        priority: "medium",
        assignee: users[1]._id,
        project: projects[0]._id,
        dueDate: new Date("2026-01-05"),
        tags: ["testing", "e2e", "playwright"],
      },

      // Projet 2: Application Mobile
      {
        title: "Setup React Native",
        description: "Initialiser le projet React Native avec Expo",
        status: "done",
        priority: "high",
        assignee: users[2]._id,
        project: projects[1]._id,
        dueDate: new Date("2025-12-15"),
        tags: ["mobile", "react-native", "setup"],
      },
      {
        title: "Écran de connexion",
        description: "Développer l'écran de connexion avec authentification",
        status: "in-progress",
        priority: "high",
        assignee: users[3]._id,
        project: projects[1]._id,
        dueDate: new Date("2025-12-23"),
        tags: ["mobile", "auth", "ui"],
      },
      {
        title: "Navigation principale",
        description: "Implémenter la navigation avec React Navigation",
        status: "todo",
        priority: "high",
        assignee: users[2]._id,
        project: projects[1]._id,
        dueDate: new Date("2025-12-26"),
        tags: ["mobile", "navigation"],
      },
      {
        title: "Liste des commandes",
        description: "Afficher la liste des commandes utilisateur",
        status: "todo",
        priority: "medium",
        assignee: users[3]._id,
        project: projects[1]._id,
        dueDate: new Date("2026-01-02"),
        tags: ["mobile", "ui", "orders"],
      },

      // Projet 3: API REST
      {
        title: "Documentation OpenAPI",
        description: "Créer la documentation OpenAPI/Swagger pour l'API",
        status: "in-progress",
        priority: "high",
        assignee: users[1]._id,
        project: projects[2]._id,
        dueDate: new Date("2025-12-24"),
        tags: ["documentation", "swagger", "api"],
      },
      {
        title: "Endpoints authentification",
        description: "Refactoriser les endpoints d'authentification JWT",
        status: "done",
        priority: "high",
        assignee: users[3]._id,
        project: projects[2]._id,
        dueDate: new Date("2025-12-20"),
        tags: ["backend", "auth", "jwt"],
      },
      {
        title: "Rate limiting",
        description: "Implémenter le rate limiting pour protéger l'API",
        status: "todo",
        priority: "medium",
        assignee: users[4]._id,
        project: projects[2]._id,
        dueDate: new Date("2025-12-30"),
        tags: ["security", "middleware"],
      },
      {
        title: "Tests unitaires",
        description: "Écrire les tests unitaires pour tous les endpoints",
        status: "todo",
        priority: "low",
        assignee: users[1]._id,
        project: projects[2]._id,
        dueDate: new Date("2026-01-10"),
        tags: ["testing", "jest", "unit-tests"],
      },

      // Projet 4: Marketing Q1 2025
      {
        title: "Plan de contenu",
        description: "Créer le plan de contenu pour les réseaux sociaux",
        status: "done",
        priority: "high",
        assignee: users[4]._id,
        project: projects[3]._id,
        dueDate: new Date("2025-12-18"),
        tags: ["marketing", "content", "social-media"],
      },
      {
        title: "Campagne email",
        description: "Préparer la campagne email pour les nouveaux produits",
        status: "in-progress",
        priority: "high",
        assignee: users[2]._id,
        project: projects[3]._id,
        dueDate: new Date("2025-12-27"),
        tags: ["marketing", "email", "campaign"],
      },
      {
        title: "Analytics dashboard",
        description: "Configurer le dashboard Google Analytics",
        status: "todo",
        priority: "medium",
        assignee: users[4]._id,
        project: projects[3]._id,
        dueDate: new Date("2026-01-05"),
        tags: ["analytics", "tracking"],
      },

      // Projet 5: Infrastructure Cloud
      {
        title: "Audit infrastructure actuelle",
        description: "Documenter l'infrastructure existante et les dépendances",
        status: "done",
        priority: "high",
        assignee: users[1]._id,
        project: projects[4]._id,
        dueDate: new Date("2025-12-10"),
        tags: ["devops", "infrastructure", "audit"],
      },
      {
        title: "Configuration AWS VPC",
        description: "Configurer le Virtual Private Cloud sur AWS",
        status: "in-progress",
        priority: "high",
        assignee: users[0]._id,
        project: projects[4]._id,
        dueDate: new Date("2025-12-22"),
        tags: ["aws", "networking", "vpc"],
      },
      {
        title: "Migration base de données",
        description: "Migrer MongoDB vers AWS DocumentDB",
        status: "todo",
        priority: "high",
        assignee: users[3]._id,
        project: projects[4]._id,
        dueDate: new Date("2025-12-29"),
        tags: ["database", "migration", "aws"],
      },
      {
        title: "CI/CD Pipeline",
        description: "Mettre en place le pipeline CI/CD avec GitHub Actions",
        status: "todo",
        priority: "medium",
        assignee: users[4]._id,
        project: projects[4]._id,
        dueDate: new Date("2026-01-08"),
        tags: ["devops", "ci-cd", "automation"],
      },
      {
        title: "Monitoring et alertes",
        description: "Configurer CloudWatch pour le monitoring",
        status: "todo",
        priority: "low",
        assignee: users[1]._id,
        project: projects[4]._id,
        dueDate: new Date("2026-01-15"),
        tags: ["monitoring", "cloudwatch", "alerts"],
      },
    ];

    const tasks = await Task.create(tasksData);

    console.log(`${tasks.length} tâches créées`);

    // Statistiques par projet
    for (const project of projects) {
      const projectTasks = tasks.filter(
        (t) => t.project.toString() === project._id.toString()
      );
      const todoCount = projectTasks.filter((t) => t.status === "todo").length;
      const inProgressCount = projectTasks.filter(
        (t) => t.status === "in-progress"
      ).length;
      const doneCount = projectTasks.filter((t) => t.status === "done").length;

      console.log(`${project.name}:`);
      console.log(
        `- Todo: ${todoCount} | In Progress: ${inProgressCount} | Done: ${doneCount}`
      );
    }

    console.log("*******************************************");
    console.log(`   Utilisateurs créés: ${users.length}`);
    console.log(`    Projets créés: ${projects.length}`);
    console.log(`    Tâches créées: ${tasks.length}`);
    console.log("*******************************************");
    console.log("\n Base de données initialisée avec succès!\n");
    console.log(" Comptes de test créés:");
    console.log("    admin@taskflow.com |  Admin123!");
    console.log("    alice@taskflow.com |  Alice123!");
    console.log("    bob@taskflow.com   |  Bob123!");
    console.log("    charlie@taskflow.com |  Charlie123!");
    console.log("    diana@taskflow.com |  Diana123!\n");
  } catch (error) {
    console.error(" Erreur lors du seed:", error);
    process.exit(1);
  } finally {
    // Déconnexion de MongoDB
    await disconnectDB();
  }
};

seedDatabase();
