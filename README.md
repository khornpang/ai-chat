# MPWT AI Chat

A full-stack AI chat application built with **NestJS** (backend) and **Next.js** (frontend), powered by [Ollama](https://ollama.com/) for local LLM inference.

## Architecture

```
mpwt-ai-chat/
├── backend/          # NestJS + Prisma + PostgreSQL
├── frontend/         # Next.js 16 + Tailwind CSS v4 + shadcn/ui
└── .env.example      # Environment variable reference
```

| Layer    | Stack                                            |
| -------- | ------------------------------------------------ |
| Frontend | Next.js 16, React 19, Tailwind CSS v4, shadcn/ui |
| Backend  | NestJS 11, Prisma 7, PostgreSQL                  |
| AI       | Ollama (local LLM – default: llama3.1)           |
| Runtime  | Node.js ≥ 20, pnpm                               |

---

## Prerequisites

- **Node.js** ≥ 20
- **pnpm** – Install via `npm install -g pnpm`
- **PostgreSQL** – Running instance (local or remote)
- **Ollama** – [Install Ollama](https://ollama.com/download), then pull a model:
  ```bash
  ollama pull llama3.1
  ```

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd mpwt-ai-chat
```

### 2. Environment Variables

Copy the example env file and configure:

```bash
cp .env.example .env
```

**.env.example** reference:

```env
# Backend
DATABASE_URL="postgresql://user:password@localhost:5432/mpwt_ai_chat"
OLLAMA_BASE_URL="http://localhost:11434"
PORT=3001

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Then set up each service's env file:

**Backend** (`backend/.env`):

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mpwt_ai_chat"
OLLAMA_BASE_URL="http://localhost:11434"
PORT=3001
```

**Frontend** (`frontend/.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

### 3. Backend Setup

```bash
cd backend

# Install dependencies
pnpm install

# Generate Prisma client & run migrations
pnpm prisma generate
pnpm prisma migrate dev

# Start development server (port 3001)
pnpm dev
```

The backend API will be available at **http://localhost:3001**.

---

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
pnpm install

# Start development server (port 3000)
pnpm dev
```

The frontend will be available at **http://localhost:3000**.

---

## Database Schema

The app uses two main models:

| Model          | Description                          |
| -------------- | ------------------------------------ |
| `Conversation` | Chat sessions with title and model   |
| `Message`      | Individual messages (user/assistant) |

To inspect the database visually:

```bash
cd backend
pnpm prisma studio
```

---

## Available Scripts

### Backend (`backend/`)

| Command                   | Description                   |
| ------------------------- | ----------------------------- |
| `pnpm dev`                | Start dev server (watch mode) |
| `pnpm build`              | Build for production          |
| `pnpm start:prod`         | Run production build          |
| `pnpm prisma migrate dev` | Run database migrations       |
| `pnpm prisma studio`      | Open Prisma Studio            |
| `pnpm test`               | Run unit tests                |
| `pnpm lint`               | Lint source files             |

### Frontend (`frontend/`)

| Command      | Description          |
| ------------ | -------------------- |
| `pnpm dev`   | Start dev server     |
| `pnpm build` | Build for production |
| `pnpm start` | Run production build |
| `pnpm lint`  | Lint source files    |

---

## Quick Start (Both Services)

Open two terminal windows/tabs:

```bash
# Terminal 1 – Backend
cd backend && pnpm install && pnpm prisma migrate dev && pnpm dev

# Terminal 2 – Frontend
cd frontend && pnpm install && pnpm dev
```

Then open **http://localhost:3000/chat** in your browser.

---

## Troubleshooting

| Issue                        | Solution                                             |
| ---------------------------- | ---------------------------------------------------- |
| Ollama connection refused    | Ensure Ollama is running: `ollama serve`             |
| Database connection failed   | Check `DATABASE_URL` and that PostgreSQL is running  |
| Prisma migration errors      | Try `pnpm prisma migrate reset` (⚠️ resets all data) |
| Frontend can't reach backend | Verify `NEXT_PUBLIC_API_URL` matches backend port    |
| Model not found              | Pull the model first: `ollama pull llama3.1`         |
