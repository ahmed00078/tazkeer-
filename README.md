# Tazkeer+

Application web de gestion de rappels et de messages WhatsApp pour les écoles et les étudiants.

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+
- Python 3.11+
- PostgreSQL
- Docker (optionnel)

### Installation

#### 1. Démarrer la base de données

```bash
# Avec Docker
docker-compose up -d

# Ou configurez votre propre PostgreSQL
```

#### 2. Backend (FastAPI)

```bash
cd backend

# Créer un environnement virtuel
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows

# Installer les dépendances
pip install -r requirements.txt

# Démarrer le serveur
uvicorn app.main:app --reload
```

Le backend sera disponible sur http://localhost:8000

#### 3. Frontend (Next.js)

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

Le frontend sera disponible sur http://localhost:3000

## 📁 Structure du Projet

```
Tazkeer+/
├── backend/                  # API FastAPI
│   ├── app/
│   │   ├── api/             # Routes API
│   │   ├── core/            # Configuration
│   │   ├── models/          # Modèles SQLAlchemy
│   │   └── schemas/         # Schémas Pydantic
│   └── requirements.txt
│
├── frontend/                 # Application Next.js
│   ├── src/
│   │   ├── app/             # Pages (App Router)
│   │   ├── components/      # Composants React
│   │   ├── lib/             # Utilitaires
│   │   └── types/           # Types TypeScript
│   └── package.json
│
└── docker-compose.yml        # Services Docker
```

## ✨ Fonctionnalités

- **Tableau de bord** avec statistiques et graphiques
- **Gestion des rappels** de paiements et rendez-vous
- **Intégration WhatsApp** via QR code
- **Messages en masse** personnalisables
- **Suivi des tickets** et rendez-vous
- **Gestion des abonnements**
- **Paramètres utilisateur** avec 2FA

## 🛠 Stack Technique

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: FastAPI, SQLAlchemy, Pydantic
- **Base de données**: PostgreSQL
- **Cache**: Redis
- **WhatsApp**: whatsapp-web.js

## 📝 API Documentation

Une fois le backend démarré, accédez à :
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
# tazkeer-
