# 🧠 AlgoMentor AI

> **AI-powered DSA Tutor, Visualizer & Coding Playground with zero deployment cost.**
> 
> *Master Data Structures & Algorithms through AI-guided reasoning and visualization, not memorization.*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![React](https://img.shields.io/badge/react-18.2.0-blue)](https://reactjs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/suryanshp1/algo-mentor-ai/graphs/commit-activity)

![AlgoMentor AI Homepage](assets/homepage.png)

---

## 📖 Table of Contents

- [Vision](#-vision)
- [Features](#-features)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [AI Configuration](#-ai-provider-configuration)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Vision

AlgoMentor AI is built to democratize high-quality DSA education. Instead of relying on static solutions or expensive courses, we use **Local LLMs (Ollama)** or OpenAI to provide:
1.  **Personalized Explanations**: Like a real tutor sitting next to you.
2.  **Visual Learning**: Dynamic diagrams for every step.
3.  **Pattern Recognition**: Focus on `Sliding Window`, `Two Pointers`, etc., rather than just "solving problems".

---

## ✨ Features

- 🤖 **AI Tutor**: Local LLM (Ollama) or OpenAI with LangGraph orchestration.
- 📊 **Pattern-Based Learning**: 30+ curated problems from NeetCode 150.
- 🎨 **Algorithm Visualization**: Step-by-step Mermaid diagrams generated on the fly.
- 💻 **Code Playground**: Multi-language editor (Python, JS, Java, C++) with instant feedback.
- 💬 **Chat Interface**: Context-aware doubt solving for specific lines of code.
- 🎭 **Premium UI**: Glassmorphism design with Framer Motion animations.
- 💰 **Zero Cost**: Designed to run 100% locally or on free tiers.

---

## 🏗️ Architecture

A specialized RAG (Retrieval-Augmented Generation) pipeline tailored for coding interviews.

```mermaid
graph TD
    User[User] --> Frontend[React + Vite Frontend]
    Frontend --> Backend[Node.js + Express Backend]
    Backend --> DB[(SQLite Database)]
    Backend --> Agent[LangGraph Agent]
    Agent --> LLM[Ollama / OpenAI]
    
    subgraph "AI Logic"
        Agent --> Planner[Solution Planner]
        Agent --> Coder[Code Generator]
        Agent --> Visualizer[Mermaid Renderer]
    end
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: >= 18.0.0
- **Docker** (Optional, for containerized run)
- **Ollama**: Required for free local AI (install from [ollama.ai](https://ollama.ai))

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/suryanshp1/algo-mentor-ai.git
    cd algo-mentor-ai
    ```

2.  **Install dependencies**
    ```bash
    # Install backend deps
    cd backend && npm install
    
    # Install frontend deps
    cd ../frontend && npm install
    ```

3.  **Setup Environment**
    ```bash
    # In /backend directory
    cp .env.example .env
    ```

4.  **Start the App**
    
    *Option A: Development Mode (Recommended)*
    ```bash
    # Terminal 1: Backend
    cd backend
    npm run dev
    
    # Terminal 2: Frontend
    cd frontend
    npm run dev
    ```

    *Option B: Docker Compose*
    ```bash
    docker-compose up
    ```

5.  **Access the App**
    Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```bash
algo-mentor-ai/
├── .github/               # Issue templates, PR templates, workflows
├── frontend/              # React, Tailwind, Framer Motion
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route pages
│   │   └── services/      # API integration
│   └── ...
├── backend/               # Express, LangGraph, SQLite
│   ├── src/
│   │   ├── agents/        # AI Agent logic (LangGraph)
│   │   ├── routes/        # API Routes
│   │   └── config/        # DB & Env config
│   └── ...
├── data/                  # Seed data (Patterns, Problems)
└── ...
```

---

## 🤖 AI Provider Configuration

You can switch between **Local (Free)** and **Cloud (Paid)** AI providers.

### 🏠 Local: Ollama (Default)
1.  Install Ollama.
2.  Pull the coding model:
    ```bash
    ollama pull qwen2.5-coder:7b
    ```
3.  Ensure Ollama is running (`ollama serve`).

### ☁️ Cloud: OpenAI
1.  Get your API key from OpenAI.
2.  Update `backend/.env`:
    ```env
    AI_PROVIDER=openai
    OPENAI_API_KEY=sk-your-key-here
    ```

---

## �️ Roadmap

- [x] MVP with 30 key problems
- [x] Basic AI Chat & Visualization
- [ ] **Community Solutions**: Share and vote on solutions
- [ ] **Mock Interviews**: Voice-enabled AI interviewer
- [ ] **IDE Plugin**: VS Code extension
- [ ] **Mobile App**: React Native port

See [Feature Requests](https://github.com/suryanshp1/algo-mentor-ai/issues) for more.

---

## � Contributing

We love contributions! whether it's fixing bugs, adding new problems, or improving documentation.

1.  Read our [Contributing Guidelines](CONTRIBUTING.md).
2.  Check out [Good First Issues](https://github.com/suryanshp1/algo-mentor-ai/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
3.  Submit a Pull Request using our [Template](.github/PULL_REQUEST_TEMPLATE.md).

Please note that this project is released with a [Contributor Code of Conduct](CODE_OF_CONDUCT.md). By participating in this project you agree to abide by its terms.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **NeetCode**: For the industry-standard problem roadmap.
- **LangChain/LangGraph**: For the AI orchestration framework.
- **Ollama**: For enabling powerful local AI.

---

<div align="center">
  <b>Built with ❤️ by the Open Source Community</b>
</div>
