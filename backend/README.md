# 🏖️ ENAA-Leave

> **Plateforme Digitalisée de Gestion des Congés**

[![Laravel](https://img.shields.io/badge/Laravel-11-red?logo=laravel)](https://laravel.com/)
[![PHP](https://img.shields.io/badge/PHP-8.3-blue?logo=php)](https://www.php.net/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwindcss)](https://tailwindcss.com/)

---

## 📋 Table des matières

* [📖 Présentation](#-présentation)
* [🎯 Objectifs](#-objectifs)
* [✨ Fonctionnalités](#-fonctionnalités)
* [👥 Rôles](#-rôles)
* [🔄 Workflow](#-workflow)
* [🏗️ Architecture](#️-architecture)
* [🛠️ Technologies](#️-technologies)
* [📁 Structure du projet](#-structure-du-projet)
* [⚙️ Installation](#️-installation)
* [🐳 Docker](#-docker)
* [🗄️ Base de données](#️-base-de-données)
* [🔌 API](#-api)
* [🔐 Sécurité](#-sécurité)
* [🧪 Tests](#-tests)
* [🌿 Git Workflow](#-git-workflow)
* [📋 Agile / Jira](#-agile--jira)
* [📦 Livrables](#-livrables)
* [🎓 Soutenance](#-soutenance)
* [👨‍💻 Auteur](#-auteur)

---

## 📖 Présentation

**ENAA-Leave** est une plateforme web permettant de **digitaliser, automatiser et centraliser la gestion des congés et des absences** au sein de l'École Numérique ENAA.

La solution remplace les procédures basées sur les formulaires papier et les échanges informels par un workflow numérique complet.

### Problématique

La gestion traditionnelle des congés entraîne plusieurs difficultés :

* ❌ Utilisation de formulaires papier
* ❌ Échanges par e-mail difficiles à suivre
* ❌ Manque de visibilité sur les soldes
* ❌ Difficulté à suivre les validations
* ❌ Risque de conflits d'absences
* ❌ Gestion complexe des remplacements de cours

### Solution

ENAA-Leave centralise l'ensemble du processus :

```text
┌──────────────┐
│ Collaborateur│
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ Demande de congé │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Manager N+1      │
│ Validation       │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ RH               │
│ Validation finale│
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Demande approuvée│
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Déduction solde  │
└──────────────────┘
```

---

## 🎯 Objectifs

### Objectif principal

> **Dématérialiser et automatiser le workflow de gestion des congés de A à Z.**

### Objectifs secondaires

* 📄 Supprimer les formulaires papier
* 🔄 Automatiser les validations
* 📊 Suivre les soldes en temps réel
* 🗓️ Visualiser les absences
* 👨‍🏫 Garantir la continuité pédagogique
* 🔔 Automatiser les notifications
* 📈 Faciliter le reporting RH
* 💾 Centraliser les données
* 🔐 Sécuriser les accès

---

## ✨ Fonctionnalités

### 🔐 Authentification

* Connexion utilisateur
* Déconnexion
* Laravel Sanctum
* Bearer Token
* Gestion des rôles
* Gestion des permissions
* Routes API protégées
* Routes React protégées

### 👤 Espace Collaborateur

* Consultation du profil
* Consultation du département
* Consultation du rôle
* Consultation du manager
* Consultation des soldes
* Création de demandes
* Historique des demandes
* Suivi du statut

### 📝 Gestion des congés

* Création d'une demande
* Types de congés
* Dates début / fin
* Journée entière / demi-journée
* Motif
* Justificatif PDF/Image
* Calcul automatique des jours ouvrés
* Vérification du solde

### 👨‍🏫 Continuité pédagogique

Pour les formateurs :

* Sélection d'un remplaçant
* Proposition d'un rattrapage
* Gestion des cours impactés
* Validation du plan de continuité

### 👨‍💼 Workflow

* Validation Manager
* Validation RH
* Refus avec motif
* Demande de précision
* Déduction automatique du solde

### 📅 Calendrier

* Calendrier interactif
* Vue mensuelle
* Vue hebdomadaire
* Absences validées
* Filtrage par département
* Détection des absences simultanées

### 🔔 Notifications

* Notifications In-App
* Notifications Email
* Changement de statut
* Validation
* Refus
* Demande de précision
* Laravel Queues

### 👩‍💼 Administration RH

* Gestion des employés
* Gestion des rôles
* Gestion des permissions
* Gestion des types de congés
* Gestion des quotas
* Dashboard RH
* Statistiques
* Calendrier global
* Export paie

### 📊 Reporting

Formats disponibles :

* CSV
* Excel
* PDF

---

## 👥 Rôles

| Rôle            | Description            |
| --------------- | ---------------------- |
| 👤 `employee`   | Collaborateur standard |
| 👨‍🏫 `trainer` | Formateur              |
| 👨‍💼 `manager` | Manager N+1            |
| 👩‍💼 `hr`      | Ressources humaines    |
| 🔑 `admin`      | Administrateur         |

---

## 🔄 Workflow

### Cycle de vie d'une demande

```text
                 ┌─────────────┐
                 │   EMPLOYEE  │
                 └──────┬──────┘
                        │
                        ▼
              ┌──────────────────┐
              │ PENDING_MANAGER   │
              └────────┬─────────┘
                       │
                Manager valide
                       │
                       ▼
              ┌──────────────────┐
              │    PENDING_HR    │
              └────────┬─────────┘
                       │
                   RH valide
                       │
                       ▼
              ┌──────────────────┐
              │     APPROVED     │
              └────────┬─────────┘
                       │
                       ▼
              ┌──────────────────┐
              │ Balance déduite  │
              └──────────────────┘
```

### Statuts

```text
draft
pending_manager
rejected_manager
pending_hr
rejected_hr
approved
cancelled
```

### Workflow Engine

La gestion des transitions est centralisée dans :

```text
app/Services/WorkflowEngineService.php
```

---

## 🧮 Calcul des jours ouvrés

Le calcul est centralisé dans :

```text
app/Services/LeaveCalculatorService.php
```

### Règles

```text
Lundi      → ✓
Mardi      → ✓
Mercredi   → ✓
Jeudi      → ✓
Vendredi   → ✓
Samedi     → ✗
Dimanche   → ✗
Jour férié → ✗
```

Le service prend également en charge :

* Demi-journées
* Jours fériés
* Périodes de congés
* Vérification du solde

---

## 🏗️ Architecture

```text
                        ┌────────────────────┐
                        │     React 19       │
                        │      Vite          │
                        │   Tailwind CSS     │
                        └─────────┬──────────┘
                                  │
                                Axios
                                  │
                                  ▼
                        ┌────────────────────┐
                        │   Laravel 11 API   │
                        │     REST JSON      │
                        └─────────┬──────────┘
                                  │
               ┌──────────────────┼──────────────────┐
               │                  │                  │
               ▼                  ▼                  ▼
        Controllers          Services            Policies
               │                  │
               │          ┌───────┴────────┐
               │          │                │
               │          ▼                ▼
               │   LeaveCalculator   WorkflowEngine
               │
               └──────────────────┬─────────────────┘
                                  │
                                  ▼
                        ┌────────────────────┐
                        │      MySQL 8       │
                        └────────────────────┘
```

---

## 🛠️ Technologies

### Backend

| Technologie       | Version |
| ----------------- | ------- |
| PHP               | 8.3     |
| Laravel           | 11      |
| Laravel Sanctum   | -       |
| Spatie Permission | -       |
| MySQL             | 8.0     |
| PHPUnit           | -       |

### Frontend

| Technologie  | Version |
| ------------ | ------- |
| React        | 19      |
| Vite         | -       |
| React Router | v6      |
| Axios        | -       |
| Tailwind CSS | -       |
| FullCalendar | -       |

### DevOps

| Technologie       | Utilisation             |
| ----------------- | ----------------------- |
| Docker            | Conteneurisation        |
| Docker Compose    | Orchestration           |
| Nginx             | Serveur frontend        |
| Multi-stage Build | Optimisation des images |

---

## 📁 Structure du projet

```text
enaa-leave/
│
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   ├── Middleware/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   │
│   │   ├── Models/
│   │   ├── Policies/
│   │   └── Services/
│   │       ├── LeaveCalculatorService.php
│   │       └── WorkflowEngineService.php
│   │
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   │
│   ├── routes/
│   │   └── api.php
│   │
│   ├── tests/
│   │   ├── Feature/
│   │   └── Unit/
│   │
│   ├── .env.example
│   └── artisan
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── calendar/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── employee/
│   │   │   ├── manager/
│   │   │   └── hr/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Installation

### Prérequis

* Git
* Docker
* Docker Compose

Vérifier :

```bash
git --version
docker --version
docker compose version
```

### Cloner le projet

```bash
git clone <URL_DU_REPOSITORY>
cd enaa-leave
```

---

## 🔧 Configuration

### Backend

```bash
cd backend
cp .env.example .env
```

Configuration Docker MySQL :

```env
APP_NAME=ENAA-Leave
APP_ENV=local
APP_DEBUG=true

DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=enaa_leave
DB_USERNAME=root
DB_PASSWORD=root
```

---

## 🐳 Docker

### Démarrer le projet

Depuis la racine :

```bash
docker compose up -d
```

### Rebuild

```bash
docker compose up -d --build
```

### Vérifier les containers

```bash
docker compose ps
```

### Arrêter

```bash
docker compose down
```

### Arrêter et supprimer les volumes

```bash
docker compose down -v
```

---

## 🗄️ Base de données

### Migration

```bash
docker compose exec api php artisan migrate
```

### Migration + Seeders

```bash
docker compose exec api php artisan migrate --seed
```

### Générer la clé Laravel

```bash
docker compose exec api php artisan key:generate
```

### Nettoyer les caches

```bash
docker compose exec api php artisan optimize:clear
```

---

## 🔌 API

Toutes les routes protégées utilisent :

```http
Authorization: Bearer <token>
```

### 🔐 Authentification

```http
POST /api/login
POST /api/logout
GET  /api/me
```

### 📝 Demandes

```http
GET    /api/leave-requests
POST   /api/leave-requests
GET    /api/leave-requests/{id}
PUT    /api/leave-requests/{id}
DELETE /api/leave-requests/{id}
```

### 🔄 Workflow

```http
POST /api/leave-requests/{id}/approve
POST /api/leave-requests/{id}/reject
POST /api/leave-requests/{id}/request-information
```

### 🧮 Soldes

```http
GET /api/balances
GET /api/balances/{id}
```

### 📅 Calendrier

```http
GET /api/calendar
```

### 👩‍💼 RH

```http
GET    /api/hr/dashboard
GET    /api/hr/employees
POST   /api/hr/employees
PUT    /api/hr/employees/{id}
DELETE /api/hr/employees/{id}
```

### 📊 Reporting

```http
GET /api/hr/reports
GET /api/hr/reports/export
```

> Les endpoints peuvent évoluer selon l'implémentation finale du projet.

---

## 🔐 Sécurité

ENAA-Leave utilise :

* Laravel Sanctum
* Bearer Token
* Middleware `auth:sanctum`
* Spatie Permission
* Laravel Policies
* Form Requests
* Validation des données
* Validation des fichiers
* Hashage des mots de passe
* CORS
* Contrôle des permissions
* Protection des endpoints

### Exemple

```http
Authorization: Bearer eyJ...
```

Les mots de passe et informations sensibles ne sont jamais retournés dans les réponses JSON.

---

## 🧪 Tests

### Tous les tests

```bash
docker compose exec api php artisan test
```

### Tests Unitaires

```bash
docker compose exec api php artisan test --testsuite=Unit
```

### Tests Feature

```bash
docker compose exec api php artisan test --testsuite=Feature
```

### Tests principaux

#### Authentification

```text
✓ Login valide
✓ Login invalide
✓ Token valide
✓ Token invalide
✓ Logout
```

#### Calcul des congés

```text
✓ Jours ouvrés
✓ Weekend exclu
✓ Jours fériés exclus
✓ Demi-journée
✓ Solde insuffisant
```

#### Workflow

```text
✓ Employee → Manager
✓ Manager → HR
✓ HR → Approved
✓ Manager → Rejected
✓ HR → Rejected
✓ Transition interdite
```

#### Permissions

```text
✓ Employee ne peut pas valider
✓ Manager peut valider les demandes de son équipe
✓ RH peut effectuer la validation finale
✓ Admin possède les permissions nécessaires
```

---

## 🌿 Git Workflow

### Branches principales

```text
main
develop
```

### Branches features

```text
feature/auth
feature/leave-request
feature/workflow
feature/calendar
feature/notifications
feature/hr
feature/tests
feature/docker
```

### Exemple

```bash
git checkout -b feature/leave-request
```

---

## 📝 Convention des commits

Le projet utilise une convention de commits claire :

| Type       | Utilisation             |
| ---------- | ----------------------- |
| `feat`     | Nouvelle fonctionnalité |
| `fix`      | Correction d'un bug     |
| `refactor` | Refactoring             |
| `test`     | Tests                   |
| `docs`     | Documentation           |
| `style`    | Style / formatage       |
| `chore`    | Maintenance             |

### Exemples

```bash
git commit -m "feat: implement sanctum authentication"

git commit -m "feat: add leave request workflow"

git commit -m "feat: implement leave calculator service"

git commit -m "feat: add manager approval"

git commit -m "feat: add HR approval"

git commit -m "test: add workflow service tests"

git commit -m "fix: resolve leave balance calculation"

git commit -m "docs: update README"

git commit -m "chore: configure docker compose"
```

---

## 📋 Agile / Jira

Le projet est développé selon une méthodologie **Agile Scrum**.

### Epic 1 — Authentification & Espace Collaborateur

* US 1.1 — Connexion utilisateur
* US 1.2 — Gestion des rôles
* US 1.3 — Consultation du profil
* US 1.4 — Consultation du solde

### Epic 2 — Soumission & Workflow

* US 2.1 — Création d'une demande
* US 2.2 — Calcul des jours ouvrés
* US 2.3 — Gestion des justificatifs
* US 2.4 — Continuité pédagogique
* US 2.5 — Validation Manager
* US 2.6 — Validation RH
* US 2.7 — Workflow Engine
* US 2.8 — Historique

### Epic 3 — Planning & Notifications

* US 3.1 — Calendrier d'équipe
* US 3.2 — Détection des conflits
* US 3.3 — Notifications In-App
* US 3.4 — Notifications Email

### Epic 4 — Administration & Reporting

* US 4.1 — Types de congés
* US 4.2 — Gestion des quotas
* US 4.3 — Gestion des employés
* US 4.4 — Dashboard RH
* US 4.5 — Export paie

### Epic 5 — Tests & Sécurité

* US 5.1 — Tests unitaires
* US 5.2 — Tests API
* US 5.3 — Sécurité

### Epic 6 — Docker & Documentation

* US 6.1 — Docker Backend
* US 6.2 — Docker Frontend
* US 6.3 — Docker Compose
* US 6.4 — Documentation

---

## 📦 Livrables

* [ ] Repository GitHub
* [ ] Projet Jira
* [ ] Backend Laravel
* [ ] Frontend React
* [ ] Base de données MySQL
* [ ] Docker Compose
* [ ] Image Docker Backend
* [ ] Image Docker Frontend
* [ ] Tests unitaires
* [ ] Tests API
* [ ] README.md
* [ ] Historique Git propre

---

## 📅 Planning du projet

| Jour       | Travail                               |
| ---------- | ------------------------------------- |
| **Jour 1** | Architecture + Authentification       |
| **Jour 2** | Database + Logique métier             |
| **Jour 3** | Demandes + Justificatifs + Formateurs |
| **Jour 4** | Workflow Manager / RH                 |
| **Jour 5** | Calendrier + Notifications            |
| **Jour 6** | Dashboard RH + Reporting + Tests      |
| **Jour 7** | Docker + Documentation + Démo         |

---

## 🎓 Soutenance

### Partie 1 — Explication du code

**10 minutes**

Présentation :

* Architecture
* Laravel
* React
* REST API
* Services
* Workflow
* Sanctum
* Spatie Permission
* MySQL
* Docker

### Partie 2 — Mise en situation

**10 minutes**

Scénario :

```text
Employee
   ↓
Login
   ↓
Dashboard
   ↓
Consultation du solde
   ↓
Création d'une demande
   ↓
Manager
   ↓
Validation
   ↓
RH
   ↓
Validation finale
   ↓
Déduction du solde
   ↓
Notification
   ↓
Calendrier
```

### Partie 3 — Culture Web

**10 minutes**

Sujets à maîtriser :

```text
REST API
HTTP
Authentication
Authorization
Sanctum
Middleware
CORS
SQL
ORM
MVC
API Resources
Docker
React
SPA
React Router
Git
Agile / Scrum
```

---

## 📈 Critères de performance

### 🔐 Authentification sécurisée

Les endpoints protégés doivent vérifier le token :

```http
Authorization: Bearer <token>
```

### ⚡ Navigation SPA

React Router permet de naviguer entre les pages sans rechargement complet de la page.

### 🐳 Déploiement

L'environnement complet doit être démarré avec une seule commande :

```bash
docker compose up
```

Les services principaux sont :

```text
┌─────────────┐
│   React     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Laravel   │
│     API     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    MySQL    │
└─────────────┘
```

---

## 👨‍💻 Auteur

### Ayoub Sofi

**Développeur Web Full Stack Junior**

### Stack

```text
PHP • Laravel • React • JavaScript
MySQL • Docker • Git
REST API • Tailwind CSS
```

---

## 📜 Licence

Projet réalisé dans le cadre d'un **brief pédagogique de développement web et web mobile**.

**ENAA-Leave © 2026**
