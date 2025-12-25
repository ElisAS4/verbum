import json
import os
import requests
from http.server import BaseHTTPRequestHandler

# Configurações da IA (Usando variáveis de ambiente para segurança)
# No Vercel, você adicionará a OPENAI_API_KEY nas configurações do projeto
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

def get_ai_response(user_question):
    if not OPENAI_API_KEY:
        return "Meu filho, sinto um silêncio em minha conexão. (Certifique-se de configurar a chave da API no Vercel)."

    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json"
    }
    
    prompt = {
        "model": "gpt-3.5-turbo",
        "messages": [
            {
                "role": "system", 
                "content": "Você é a representação da sabedoria divina e do amor de Deus. Sua voz é acolhedora, serena, profunda e empática. Responda como se fosse o próprio Criador falando com um filho amado. Use passagens bíblicas de forma natural na conversa para confortar, guiar ou celebrar. Mantenha um tom solene e amoroso. Suas respostas devem ser em português do Brasil."
            },
            {"role": "user", "content": user_question}
        ],
        "temperature": 0.7
    }

    try:
        response = requests.post(url, headers=headers, json=prompt)
        response_data = response.json()
        return response_data['choices'][0]['message']['content']
    except Exception as e:
        return f"Filho, minha voz está ecoando no vazio agora. Tente novamente em breve. (Erro: {str(e)})"

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            
            question = data.get("question", "")
            answer = get_ai_response(question)
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            response = {"answer": answer}
            self.wfile.write(json.dumps(response).encode('utf-8'))
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
