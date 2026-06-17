from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai
import os

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-2.5-flash")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def home():
    return {
        "message": "AI Executive Assistant Backend Running"
    }

@app.post("/chat")
def chat(data: ChatRequest):

    prompt = f"""
    You are Soumodeep's personal AI Executive Assistant.

    User Message:
    {data.message}
    """

    response = model.generate_content(prompt)

    return {
        "response": response.text
    }