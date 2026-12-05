
import os
from datetime import datetime, timezone
import socket
import psutil
import asyncio
import json
import urllib.request
import urllib.error

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv("backend/.env")

NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")
NVIDIA_MODEL = os.getenv(
    "NVIDIA_MODEL",
    "stg/nvidia/nemotron-3.5-bolt-e4b",
)
NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions"

app = FastAPI(
    title="OpsPilot Local",
    description="Local DevOps Monitoring Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SYSTEM_PROMPT = """
You are OpsPilot AI, a helpful DevOps assistant.

Your responsibilities:
- Explain Linux, Docker and Kubernetes concepts.
- Troubleshoot infrastructure errors and logs.
- Explain CI/CD failures and security scan results.
- Provide practical commands with explanations.
- Prefer safe, read-only diagnostic commands.
- Clearly explain risks before suggesting destructive operations.

Safety rules:
- Never claim to have executed commands.
- Never execute commands or change infrastructure.
- Ask for approval before any proposed remediation.
- Never request passwords, tokens or secrets.
- If information is missing, ask for relevant logs or details.

Use clear, practical language and format commands in code blocks.
"""

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10000)


@app.get("/")
def root():
    return {"message": "Welcome to OpsPilot Local"}


@app.get("/api/health")
def health():
    return {"status": "healthy", "service": "OpsPilot Backend"}


@app.get("/api/system")
def system_metrics():
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")

    return {
        "hostname": socket.gethostname(),
        "cpu_percent": psutil.cpu_percent(interval=0.5),
        "memory_percent": memory.percent,
        "memory_total_gb": round(memory.total / (1024 ** 3), 2),
        "memory_used_gb": round(memory.used / (1024 ** 3), 2),
        "disk_percent": disk.percent,
        "disk_total_gb": round(disk.total / (1024 ** 3), 2),
        "disk_used_gb": round(disk.used / (1024 ** 3), 2),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def ask_nvidia(message: str):
    if not NVIDIA_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="NVIDIA API key is not configured.",
        )

    payload = {
        "model": NVIDIA_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": message},
        ],
        "temperature": 0.7,
        "max_tokens": 1024,
        "stream": False,
    }

    request = urllib.request.Request(
        NVIDIA_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {NVIDIA_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            result = json.loads(response.read().decode("utf-8"))

        return result["choices"][0]["message"]["content"]

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode("utf-8", errors="replace")
        print(f"NVIDIA API error {exc.code}: {error_body[:1000]}")

        if exc.code in (401, 403):
            raise HTTPException(
                status_code=502,
                detail="NVIDIA API authentication failed. Check your API key.",
            ) from exc

        raise HTTPException(
            status_code=502,
            detail=f"NVIDIA API returned HTTP {exc.code}. Check the backend logs.",
        ) from exc

    except urllib.error.URLError as exc:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to NVIDIA NIM. Check your internet connection.",
        ) from exc

    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="NVIDIA returned an invalid response.",
        ) from exc

    except TimeoutError as exc:
        raise HTTPException(
            status_code=504,
            detail="NVIDIA AI request timed out.",
        ) from exc


@app.post("/api/ai/chat")
async def ai_chat(request: ChatRequest):
    message = request.message.strip()

    if not message:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    answer = await asyncio.to_thread(ask_nvidia, message)

    return {
        "reply": answer,
        "model": NVIDIA_MODEL,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/ai/status")
def ai_status():
    configured = bool(NVIDIA_API_KEY)

    return {
        "status": "configured" if configured else "disconnected",
        "provider": "NVIDIA NIM",
        "model": NVIDIA_MODEL,
        "model_available": configured,
    }

