# amaget — E-commerce Platform

amaget is a full-stack e-commerce platform designed for selling and managing consumer electronics and gadgets. It provides a shopping experience for customers and management tools for handling products, inventory, orders, and payments.

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- NestJS
- Node.js
- TypeScript
- PostgreSQL
- `pg` (PostgreSQL connection pool)
- JWT authentication

### Infrastructure & DevOps
- Docker
- Docker Compose
- Docker Hub
- GitHub Actions

### Payment Integration
- Paystack

## Project Structure

```text
am aget/
│
├── amaget-frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env
│   ├── package.json
│   └── ...
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── docker-compose.yml
└── README.md
```

## Features

- Product browsing and management
- Shopping cart management
- Customer authentication
- Order creation and management
- Paystack payment integration
- PostgreSQL database
- Inventory management
- Containerized frontend, backend, and database services

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate into the project:

```bash
cd New-amaget
```

### 2. Configure Environment Variables

Create or configure the environment files required by the application.

**Backend: `backend/.env`**

Configure your database connection and application credentials, including:

```env
PORT=8080

DB_HOST=database
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
```

Add the other required backend variables for authentication, Google OAuth, Resend, Paystack, and application URLs.

**Frontend: `frontend/.env`**

Configure the public frontend variables:

```env
NEXT_PUBLIC_BASEURL=your_backend_api_url
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

Never commit real credentials, API keys, tokens, or production secrets to Git.

### 3. Run with Docker Compose

From the project root, run:

```bash
docker compose \
  --env-file ./backend/.env \
  --env-file ./frontend/.env \
  up --build -d
```

This builds and starts the application services:

| Service | Description | Port |
|---|---|---|
| Frontend | Next.js application | 3000 |
| Backend | NestJS API | 8080 |
| Database | PostgreSQL | 5432 internally |

### 4. Access the Application

- Frontend: http://localhost:3000
- Backend: http://localhost:8080
- PostgreSQL: localhost:5433 (if the local database port mapping is enabled)

## Docker Commands

Start services:

```bash
docker compose up -d
```

Rebuild and start services:

```bash
docker compose up --build -d
```

Stop services:

```bash
docker compose down
```

View running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

View backend logs:

```bash
docker compose logs -f backend
```

View frontend logs:

```bash
docker compose logs -f frontend
```

**Note:** Running `docker compose down` preserves named database volumes. Avoid `docker compose down -v` unless you intentionally want to delete the database volume and its data.

## CI/CD Pipeline

Amaget uses GitHub Actions to automate Docker image building and publishing.

The pipeline is triggered when code is pushed to the `main` branch.

### Pipeline Workflow

1. Developer pushes code to GitHub.
2. GitHub Actions checks out the repository.
3. Docker Buildx is configured.
4. GitHub Actions authenticates with Docker Hub.
5. The backend Docker image is built and pushed.
6. The frontend Docker image is built and pushed.

### Docker Hub Images

The pipeline publishes:

```text
<DOCKERHUB_USERNAME>/amaget-backend:latest
<DOCKERHUB_USERNAME>/amaget-frontend:latest
```

### GitHub Repository Secrets

Configure the following repository secrets under:

**Settings → Secrets and variables → Actions**

| Secret | Description |
|---|---|
| `DOCKERHUB_USERNAME` | Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |

The frontend build variables should also be configured as GitHub Actions repository variables.

## Database

Amaget uses PostgreSQL for persistent application data.

The database runs in its own Docker container and uses a named Docker volume to persist data between container restarts.

The backend connects to PostgreSQL through the Docker Compose service hostname:

```text
database:5432
```

## Development

For local development, you can run the frontend and backend independently using their respective development scripts.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

**Backend**

```bash
cd backend
npm install
npm run start:dev
```

Ensure your environment variables and PostgreSQL database are configured before starting the applications.

## Deployment

The intended production deployment workflow is:

```text
Developer
   |
   v
GitHub Repository
   |
   v
GitHub Actions
   |
   v
Docker Build & Push
   |
   v
Docker Hub
   |
   v
VPS Deployment
```

GitHub Actions builds and publishes the application images. The production VPS pulls the published images and runs the application containers using Docker Compose.

---

**Project:** Amaget

**Architecture:** Full-stack, containerized application

**Repository:** Amaget E-commerce Platform