from google import genai
import os

chave_api = os.getenv("GEMINI_API_KEY")

if not chave_api:
    raise RuntimeError("GEMINI_API_KEY não foi configurada.")

client = genai.Client(api_key=chave_api)


def enviar_mensagem(mensagem, lista_mensagens=None):

    if lista_mensagens is None:
        lista_mensagens = []

    lista_mensagens.append({
        "role": "user",
        "content": mensagem
    })

    historico = ""

    for msg in lista_mensagens:
        if msg["role"] == "user":
            historico += f"Usuário: {msg['content']}\n"
        else:
            historico += f"Chatbot: {msg['content']}\n"

    resposta = client.interactions.create(
        model="gemini-3.5-flash",
        input=historico
    )

    return {
        "role": "assistant",
        "content": resposta.output_text
    }


lista_mensagens = []

while True:

    texto = input("Escreva aqui sua mensagem: ")

    if texto.lower() == "sair":
        break

    resposta = enviar_mensagem(texto, lista_mensagens)

    lista_mensagens.append(resposta)

    print("Chatbot:", resposta["content"])