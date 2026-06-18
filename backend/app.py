from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

# Load API Key
api_key = os.getenv("GEMINI_API_KEY")
print("API KEY:", api_key)

# Gemini Client
client = genai.Client(api_key=api_key)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SR ASTRA Memory
memory = []


class ChatRequest(BaseModel):
    message: str


@app.get("/")
def home():
    return {
        "message": "SR ASTRA Backend Running"
    }


@app.post("/chat")
def chat(data: ChatRequest):

    try:
        memory.append(f"User: {data.message}")

        conversation_history = "\n".join(memory[-10:])

        prompt = f"""
You are SR ASTRA,
Soumodeep Roy's Personal Executive Intelligence.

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

        memory.append(f"Assistant: {answer}")

        return {
            "response": answer
        }

    except Exception as e:
        return {
            "error": str(e)
        }