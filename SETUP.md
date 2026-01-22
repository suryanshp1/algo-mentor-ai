# 🚀 AlgoMentor AI - Setup Guide

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Ollama (for local AI) OR OpenAI API key

## Quick Start

### 1. Install Dependencies

```bash
# Already done - packages installed successfully!
# If you need to reinstall: npm install
```

### 2. Setup Environment

```bash
# Copy environment template
cp .env.example backend/.env

# Edit backend/.env and configure:
# - AI_PROVIDER=ollama (or openai)
# - OLLAMA_BASE_URL=http://localhost:11434
# - For OpenAI: add OPENAI_API_KEY=your-key
```

### 3. Install Ollama (Free AI Option)

```bash
# macOS
brew install ollama

# Or download from: https://ollama.ai

# Pull the model
ollama pull qwen2.5-coder:7b

# Start Ollama server (in separate terminal)
ollama serve
```

### 4. Initialize Database

```bash
cd backend
npm run db:setup
# This will seed the database with 10 problems and 10 patterns
```

### 5. Start Backend Server

```bash
# From backend directory
npm run dev

# Backend will start on http://localhost:8000
# You should see: "🧠 AlgoMentor AI Backend Server"
```

### 6. Start Frontend (separate terminal)

```bash
# From root directory
cd frontend
npm run dev

# Frontend will start on http://localhost:5173
```

### 7. Open Application

Visit http://localhost:5173 in your browser!

---

## Project Structure

```
algo-mentor-ai/
├── frontend/          # React app
│   ├── src/
│   │   ├── pages/       # Home, Explorer, Problem
│   │   ├── services/    # API client
│   │   ├── store/       # Zustand state
│   │   └── App.tsx
│   └── package.json
│
├── backend/           # Express API
│   ├── src/
│   │   ├── agents/      # 4 LangGraph agents
│   │   ├── routes/      # API endpoints
│   │   ├── services/    # Business logic
│   │   ├── config/      # DB, LLM config
│   │   └── index.ts
│   ├── scripts/
│   │   └── seedDb.ts    # Database seeder
│   └── package.json
│
├── data/
│   ├── neetcode-problems.json (10 problems)
│   └── patterns.json (10 patterns)
│
└── docker-compose.yml
```

---

## Testing the Application

### 1. Test Home Page

- Visit http://localhost:5173
- You should see the hero section with animations
- Click "Get Started" → goes to Explorer

### 2. Test Explorer Page

- Browse 10 curated problems
- Filter by pattern (e.g., "Arrays & Hashing")
- Filter by difficulty (Easy, Medium, Hard)
- Search for problems

### 3. Test Problem Detail Page

- Click on any problem card
- View problem description, examples, hints
- Click "Generate Solution"
- Select language (Python, JavaScript, Java, C++)
- Wait for AI to generate solution (requires Ollama running)

### 4. Test API Directly

```bash
# Check server health
curl http://localhost:8000/health

# Get all problems
curl http://localhost:8000/api/problems

# Get all patterns
curl http://localhost:8000/api/patterns

# Get specific problem
curl http://localhost:8000/api/problems/two-sum
```

---

## Troubleshooting

### Ollama not connecting

```bash
# Check if Ollama is running
curl http://localhost:11434

# If not, start Ollama
ollama serve

# Verify model is downloaded
ollama list
# Should show: qwen2.5-coder:7b
```

### Database issues

```bash
# Re-seed database
cd backend
rm data/algomentor.db  # Delete old DB
npm run db:setup       # Re-seed
```

### Port already in use

```bash
# Frontend (5173)
lsof -ti:5173 | xargs kill -9

# Backend (8000)
lsof -ti:8000 | xargs kill -9
```

---

## Using OpenAI Instead of Ollama

1. Get API key from https://platform.openai.com/api-keys

2. Update `backend/.env`:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4-turbo-preview
```

3. Restart backend server

---

## Docker Deployment (Optional)

```bash
# Build and start all services
docker-compose up

# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

---

## What's Working

✅ **Backend (100%)**

- Express API with TypeScript
- 4 LangGraph AI Agents
- Dual AI provider (Ollama + OpenAI)
- SQLite database with 10 problems
- REST API endpoints

✅ **Frontend (75%)**

- Home page with animations
- Explorer page with filters & search
- Problem detail page with AI solution generation
- Glassmorphism design system
- Responsive layout

⚠️ **Not Yet Implemented**

- Monaco Editor (code playground)
- Mermaid visualization renderer
- Chat interface UI
- Settings panel

---

## Next Steps for Full MVP

1. **Add Monaco Editor** to Playground tab
2. **Add Mermaid Renderer** for visualization tab
3. **Build Chat UI** for AI tutor
4. **Add Settings Page** for AI provider switching
5. **End-to-end testing**

---

## Performance Expectations

- **Problem List Load**: < 500ms
- **AI Solution Generation**: 5-15s (Ollama), 3-8s (OpenAI)
- **Database Queries**: < 50ms
- **Page Load**: < 1s

---

Enjoy building with AlgoMentor AI! 🧠✨
