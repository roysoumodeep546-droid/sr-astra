from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
import os
import json

# =========================
# Load Environment Variables
# =========================

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise Exception("GEMINI_API_KEY not found in .env file")

print("✅ Gemini Connected Successfully")

# =========================
# Gemini Client
# =========================

client = genai.Client(api_key=api_key)

# =========================
# FastAPI App
# =========================

app = FastAPI()

# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Persistent Memory
# =========================

MEMORY_FILE = "memory.json"

if os.path.exists(MEMORY_FILE):
    with open(MEMORY_FILE, "r") as f:
        memory = json.load(f)
else:
    memory = []

# =========================
# Models
# =========================

class ChatRequest(BaseModel):
    message: str

# =========================
# Home Route
# =========================

@app.get("/")
def home():
    return {
        "message": "SR ASTRA Backend Running"
    }

# =========================
# Chat Route
# =========================

@app.post("/chat")
def chat(data: ChatRequest):

    try:

        # Save User Message
        memory.append(
            f"User: {data.message}"
        )

        # Save Memory
        with open(MEMORY_FILE, "w") as f:
            json.dump(memory, f, indent=4)

        # Last 20 Messages
        conversation_history = "\n".join(
            memory[-20:]
        )

        prompt = f"""
You are SR ASTRA.

You are Soumodeep Roy's Personal Executive Intelligence.

Your responsibilities:
- Software Engineering Guidance
- AI Development Help
- Resume Building
- Interview Preparation
- Career Guidance
- Project Development
- Productivity Assistance

Personality:
- Professional
- Helpful
- Friendly
- Clear
- Concise

Previous Conversation:
{conversation_history}

Current User Message:
{data.message}

Reply naturally and remember previous messages.
"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        answer = response.text

        # Save Assistant Response
        memory.append(
            f"Assistant: {answer}"
        )

        # Limit Memory
        if len(memory) > 50:
            memory.pop(0)

        # Save Memory Again
        with open(MEMORY_FILE, "w") as f:
            json.dump(memory, f, indent=4)

        return {
            "response": answer
        }

    except Exception as e:

        return {
            "response": f"Backend Error: {str(e)}"
        }

# =========================
# Clear Memory Route
# =========================

@app.post("/clear-memory")
def clear_memory():

    global memory

    memory = []

    with open(MEMORY_FILE, "w") as f:
        json.dump([], f)

    return {
        "message": "Memory Cleared Successfully"
    }