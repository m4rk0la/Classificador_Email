from fastapi import FastAPI, Form, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from ml_logica_bitier import analisar_email_com_ai
from typing import Optional, List
import PyPDF2
from io import BytesIO
import json
from datetime import datetime
import os
from database import db
from retreinamento import sistema_retreinamento

load_dotenv()

app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class email_analitc_text(BaseModel):
    categoria: str
    resposta: str

class email_text(BaseModel):
    email_text: str

class FeedbackCorrecao(BaseModel):
    texto_email: str
    categoria_original: str
    categoria_correta: str
    comentario: Optional[str] = None
    timestamp: str

class EstatisticasResponse(BaseModel):
    total_correcoes: int
    total_emails_salvos: int
    por_categoria: dict

# -----------------------------------------------------------
# Funções auxiliares para processar arquivos
# -----------------------------------------------------------

def extrair_texto_pdf(arquivo: bytes) -> str:
    try:
        pdf_file = BytesIO(arquivo)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        texto = ""
        for page in pdf_reader.pages:
            texto += page.extract_text() + "\n"
        return texto.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Erro ao processar PDF: {str(e)}")

def extrair_texto_txt(arquivo: bytes) -> str:
    try:
        return arquivo.decode('utf-8')
    except UnicodeDecodeError:
        try:
            return arquivo.decode('latin-1')
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Erro ao processar TXT: {str(e)}")

# -----------------------------------------------------------
# Endpoint da API
# -----------------------------------------------------------

@app.post("/api/analisar", response_model=email_analitc_text)
async def analisar_email(
    email_text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    texto_para_analisar = ""

    if file:
        print(f"Arquivo recebido: {file.filename}")
        
        if not file.filename.endswith(('.txt', '.pdf')):
            raise HTTPException(
                status_code=400, 
                detail="Formato de arquivo não suportado. Use apenas .txt ou .pdf"
            )
        
        conteudo = await file.read()
        
        if file.filename.endswith('.pdf'):
            texto_para_analisar = extrair_texto_pdf(conteudo)
        elif file.filename.endswith('.txt'):
            texto_para_analisar = extrair_texto_txt(conteudo)

    elif email_text:
        texto_para_analisar = email_text
    
    else:
        raise HTTPException(
            status_code=400, 
            detail="Você precisa fornecer um texto ou fazer upload de um arquivo .txt ou .pdf"
        )
    
    if not texto_para_analisar.strip():
        raise HTTPException(
            status_code=400, 
            detail="O conteúdo do email está vazio."
        )
    
    print(f"Texto extraído (primeiros 200 caracteres): {texto_para_analisar[:200]}...")

    resultado = analisar_email_com_ai(texto_para_analisar)
 
    try:
        confianca = resultado.get('confianca', 0.5) 
        db.inserir_email(
            texto=texto_para_analisar,
            categoria=resultado['categoria'],
            confianca=confianca,
            fonte='api',
            observacoes=f"Fonte: {'arquivo ' + file.filename if file else 'texto direto'}"
        )
    except Exception as e:
        print(f"Erro ao salvar no banco: {e}")

    
    return resultado

# health check
@app.get("/")
def health_check():
    return {"status": "ok", "service": "AutoU Email Analyzer API"}

# -----------------------------------------------------------
# Endpoints de Feedback e Retreinamento
# -----------------------------------------------------------

FEEDBACK_FILE = "feedback_correcoes.json"

def carregar_feedback():
    if os.path.exists(FEEDBACK_FILE):
        with open(FEEDBACK_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

def salvar_feedback(feedbacks):
    with open(FEEDBACK_FILE, 'w', encoding='utf-8') as f:
        json.dump(feedbacks, f, indent=2, ensure_ascii=False)

@app.post("/api/feedback")
async def registrar_feedback(feedback: FeedbackCorrecao):

    try:
        feedbacks = carregar_feedback()
        
        feedback_dict = {
            "texto_email": feedback.texto_email,
            "categoria_original": feedback.categoria_original,
            "categoria_correta": feedback.categoria_correta,
            "comentario": feedback.comentario,
            "timestamp": feedback.timestamp
        }
        
        feedbacks.append(feedback_dict)
        salvar_feedback(feedbacks)
        
        return {
            "status": "success",
            "message": "Feedback registrado com sucesso!",
            "total_feedbacks": len(feedbacks)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao salvar feedback: {str(e)}")

@app.get("/api/feedback/estatisticas", response_model=EstatisticasResponse)
async def obter_estatisticas_feedback():

    try:
        feedbacks = carregar_feedback()
        
        total_correcoes = len(feedbacks)
        por_categoria = {}
        
        for fb in feedbacks:
            categoria = fb.get('categoria_correta', 'Desconhecida')
            por_categoria[categoria] = por_categoria.get(categoria, 0) + 1
        
        return {
            "total_correcoes": total_correcoes,
            "total_emails_salvos": total_correcoes,
            "por_categoria": por_categoria
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao obter estatísticas: {str(e)}")

@app.get("/api/feedback/listar")
async def listar_feedback(limite: int = 50):

    try:
        feedbacks = carregar_feedback()
        return {
            "total": len(feedbacks),
            "feedbacks": feedbacks[-limite:][::-1]  
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao listar feedbacks: {str(e)}")

@app.post("/api/retreinar")
async def retreinar_modelo():

    try:
        resultado = sistema_retreinamento.retreinar_modelo(min_emails=30)
        
        if resultado['sucesso']:
            return {
                "status": "success",
                "message": "Modelo retreinado com sucesso!",
                "detalhes": resultado
            }
        else:
            return {
                "status": "error",
                "message": resultado.get('erro', 'Erro ao retreinar modelo'),
                "detalhes": resultado
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao retreinar: {str(e)}")

# ============================================================
# NOVOS ENDPOINTS - BANCO DE DADOS
# ============================================================

@app.get("/api/database/emails")
async def listar_emails_database(limite: int = 100, apenas_corrigidos: bool = False):

    try:
        emails = db.listar_emails(limite=limite, apenas_corrigidos=apenas_corrigidos)
        return {
            "total": len(emails),
            "emails": emails
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao listar emails: {str(e)}")

@app.post("/api/database/emails")
async def salvar_email_database(
    texto: str = Form(...),
    categoria: str = Form(...),
    confianca: float = Form(...),
    fonte: str = Form("api"),
    observacoes: Optional[str] = Form(None)
):
    try:
        email_id = db.inserir_email(
            texto=texto,
            categoria=categoria,
            confianca=confianca,
            fonte=fonte,
            observacoes=observacoes
        )
        return {
            "status": "success",
            "message": "Email salvo com sucesso!",
            "email_id": email_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao salvar email: {str(e)}")

@app.put("/api/database/emails/{email_id}/corrigir")
async def corrigir_email_database(
    email_id: int,
    categoria_corrigida: str = Form(...),
    observacoes: Optional[str] = Form(None)
):

    try:
        sucesso = db.corrigir_email(email_id, categoria_corrigida, observacoes)
        
        if sucesso:
            return {
                "status": "success",
                "message": "Email corrigido com sucesso!"
            }
        else:
            raise HTTPException(status_code=404, detail="Email não encontrado")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao corrigir email: {str(e)}")

@app.get("/api/database/estatisticas")
async def obter_estatisticas_database():

    try:
        stats = db.obter_estatisticas()
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao obter estatísticas: {str(e)}")

@app.get("/api/database/historico-retreino")
async def obter_historico_retreino(limite: int = 10):

    try:
        historico = db.obter_historico_retreino(limite=limite)
        return {
            "total": len(historico),
            "historico": historico
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao obter histórico: {str(e)}")