# OpsPilot Local 🚀

**AI-Powered DevOps Monitoring and Troubleshooting Platform**

OpsPilot Local is an AI-powered DevOps assistant designed to help developers monitor system resources, troubleshoot infrastructure issues, and understand DevOps technologies through an AI-powered interface.

## ✨ Features

- **System Monitoring:** Monitor CPU, memory, and disk usage.
- **AI Assistant:** Ask DevOps-related questions using NVIDIA Nemotron.
- **Infrastructure Dashboard:** View system health and monitoring information.
- **DevOps Guidance:** Get help with Linux, Docker, Kubernetes, CI/CD, and infrastructure troubleshooting.
- **Markdown Responses:** View formatted explanations, commands, and code examples.

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| AI Provider | NVIDIA NIM |
| AI Model | Nemotron 3.5 Bolt E4B |
| System Monitoring | psutil |
| Icons | Lucide React |
| Version Control | Git, GitHub |
| Containerization | Docker (deployment preparation) |

## 📁 Project Structure

```text
OpsPilot/
├── backend/
│   ├── app/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── data/
├── docs/
├── .gitignore
└── README.md
```

## ⚙️ Prerequisites

- Python 3.11+
- Node.js 22+
- npm
- NVIDIA API key from NVIDIA Build

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone git@github.com:vishwa0118/OpsPilot.git
cd OpsPilot
```

### 2. Configure the backend

Create a Python virtual environment:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment file:

```bash
cp .env.example .env
```

Add your NVIDIA API key to `backend/.env`:

```env
NVIDIA_API_KEY=your_nvidia_api_key
NVIDIA_MODEL=nvidia/nemotron-3.5-bolt-e4b
```

### 3. Start the backend

From the project root:

```bash
backend/.venv/bin/python -m uvicorn app.main:app \
  --app-dir backend \
  --host 127.0.0.1 \
  --port 8000
```

Backend API:

```text
http://localhost:8000
```

API health check:

```text
http://localhost:8000/api/health
```

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

Open OpsPilot in your browser:

```text
http://localhost:5173
```

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/api/health` | Backend health check |
| GET | `/api/system` | System resource metrics |
| GET | `/api/ai/status` | AI configuration status |
| POST | `/api/ai/chat` | Send questions to AI assistant |

## 🤖 AI Integration

OpsPilot uses NVIDIA NIM to connect with the NVIDIA Nemotron 3.5 Bolt E4B model.

The AI assistant can help with:

- Linux troubleshooting
- Docker concepts and errors
- Kubernetes troubleshooting
- CI/CD pipeline issues
- Infrastructure debugging
- DevOps commands and explanations

## 🔐 Security

- Store API keys in environment variables.
- Never commit `.env` files.
- Keep credentials out of source code.
- Review commands before executing them.
- Do not expose private API keys in public repositories.

## 🗺️ Future Improvements

- Docker-based deployment
- Kubernetes cluster monitoring
- Container vulnerability scanning using Trivy
- CI/CD integration
- Infrastructure monitoring and alerting
- Cloud infrastructure integrations
- Advanced AI-powered troubleshooting

## 👨‍💻 Author

**Vishwa**

GitHub: [@vishwa0118](https://github.com/vishwa0118)

Project: [OpsPilot](https://github.com/vishwa0118/OpsPilot)

---

*OpsPilot Local — Monitor. Investigate. Troubleshoot.*