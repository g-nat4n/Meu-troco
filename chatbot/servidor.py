from fastapi import FastAPI
from pydantic import BaseModel
from google import genai
import os

app = FastAPI()


# =====================================
# GEMINI
# =====================================

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError(
        "GEMINI_API_KEY não foi configurada."
    )

client = genai.Client(
    api_key=api_key
)

model_name = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")


# =====================================
# REQUEST
# =====================================

class ChatbotRequest(BaseModel):
    mensagem: str


# =====================================
# CHATBOT
# =====================================

@app.post("/chatbot")
def chatbot(request: ChatbotRequest):

    print("Mensagem recebida:", request.mensagem)

    resposta = client.models.generate_content(
        model=model_name,
        contents=request.mensagem
    )

    print("Resposta Gemini:", resposta.text)

    return {
        "resposta": resposta.text
    }