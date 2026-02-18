# 🤖 Sistema Completo de Classificação de Emails com IA

Sistema híbrido inteligente que combina **Hugging Face BART** (Tier 1 - Porteiro) e **Logistic Regression** (Tier 2 - Especialista) para classificar emails como Produtivos ou Improdutivos.

## ✨ Funcionalidades Implementadas

### 🎯 Core Features
- ✅ **Análise de Emails via Texto** - Digite ou cole o conteúdo do email
- ✅ **Upload de Arquivos** - Suporte para arquivos `.txt` e `.pdf`
- ✅ **Sistema Bi-Tier** - Classificação em dois níveis (HF + LR)
- ✅ **Confiança do Modelo** - Visualização da certeza da classificação
- ✅ **Suporte a GPU** - Aceleração CUDA para modelo Hugging Face

### 📊 Dashboard & Estatísticas
- ✅ **Dashboard em Tempo Real** - Métricas ao vivo
- ✅ **Total de Análises** - Contador de emails processados
- ✅ **Taxa de Produtividade** - Proporção Produtivo vs Improdutivo
- ✅ **Confiança Média** - Barra de progresso visual

### 📜 Histórico & Feedback
- ✅ **Histórico Completo** - Todas as análises realizadas
- ✅ **Sistema de Correção** - Marcar classificações erradas
- ✅ **Feedback com Comentários** - Explicar por que está errado
- ✅ **Exportação de Dados** - Download em JSON
- ✅ **Persistência Local** - Dados salvos no navegador

### 💾 Banco de Dados & Retreinamento
- ✅ **Banco de Dados SQLite** - Armazenamento permanente de emails
- ✅ **Sistema de Correção** - Interface para corrigir classificações
- ✅ **Retreinamento Automático** - Retreina modelo via API
- ✅ **Histórico de Retreinos** - Acompanhamento de melhorias
- ✅ **Estatísticas do Banco** - Dashboard de dados do treinamento
- ✅ **Gestão de Dados** - Visualização e edição de emails salvos

### 🎨 Interface & UX
- ✅ **Modo Escuro/Claro** - Toggle de tema
- ✅ **Navegação por Tabs** - Analisar, Histórico e Treinamento
- ✅ **Design Responsivo** - Funciona em mobile
- ✅ **Animações Suaves** - Transições visuais
- ✅ **Ícones Bootstrap** - Interface moderna

### 🔧 Backend Features
- ✅ **API REST FastAPI** - Endpoints completos
- ✅ **Processamento de PDFs** - Extração de texto com PyPDF2
- ✅ **Sistema de Feedback** - Armazenamento de correções
- ✅ **Estatísticas de Feedback** - Análise de correções
- ✅ **Banco de Dados Integrado** - SQLite para persistência
- ✅ **Sistema de Retreinamento** - Active Learning implementado

## 🚀 Como Executar

### 1. Backend (API)

```powershell
# Na pasta api/
cd api

# Ativar ambiente virtual (se já criou antes)
.\.venv\Scripts\Activate.ps1

# Instalar dependências (se ainda não instalou)
pip install -r requirements.txt

# Iniciar servidor
uvicorn main:app --reload
```

**Backend rodará em:** `http://localhost:8000`

### 2. Frontend (React)

```powershell
# Na pasta client/
cd client

# Instalar dependências (primeira vez)
npm install

# Iniciar desenvolvimento
npm run dev
```

**Frontend rodará em:** `http://localhost:5174`

### 3. Treinar Modelo (Jupyter Notebook)

```powershell
# Na pasta api/
cd api

# Ativar ambiente virtual
.\.venv\Scripts\Activate.ps1

# Iniciar Jupyter
jupyter notebook ml_logina.ipynb
```

Execute todas as células para treinar o modelo Logistic Regression.

## 📁 Estrutura do Projeto

```
Case AutoU/
├── api/
│   ├── main.py                    # API FastAPI com endpoints
│   ├── ml_logica.py               # Classificador Hugging Face
│   ├── ml_logica_bitier.py        # Sistema Bi-Tier (HF + LR) com GPU
│   ├── ml_logina.ipynb            # Notebook de treinamento com GPU
│   ├── database.py                # Sistema de banco de dados SQLite
│   ├── retreinamento.py           # Sistema de retreinamento automático
│   ├── requirements.txt           # Dependências Python
│   ├── emails.db                  # Banco de dados SQLite
│   ├── modelos/                   # Modelos treinados
│   │   ├── classificador_email.joblib
│   │   ├── vectorizer.joblib
│   │   └── metadata.json
│   ├── feedback_correcoes.json    # Feedbacks coletados (legado)
│   └── .venv/                     # Ambiente virtual
│
└── client/
    ├── src/
    │   ├── App.jsx                # Componente principal
    │   ├── App.css                # Estilos (com dark mode)
    │   ├── components/
    │   │   ├── Dashboard.jsx              # Dashboard de estatísticas
    │   │   ├── Historico.jsx              # Lista de análises
    │   │   ├── FeedbackModal.jsx          # Modal de correção
    │   │   ├── ThemeToggle.jsx            # Botão dark/light mode
    │   │   └── GerenciamentoTreinamento.jsx # Gestão de banco e retreino
    │   └── services/
    │       └── email_service.js   # API client
    ├── index.html                 # HTML principal
    └── package.json               # Dependências Node.js
```

## 🔌 Endpoints da API

### Análise de Email
```http
POST /api/analisar
Content-Type: multipart/form-data

Parâmetros:
- email_text: string (opcional)
- file: arquivo .txt ou .pdf (opcional)

Resposta:
{
  "categoria": "Produtivo" | "Improdutivo",
  "resposta": "Resposta automática sugerida...",
  "confianca": 0.95 (opcional)
}
```

### Enviar Feedback
```http
POST /api/feedback
Content-Type: application/json

Body:
{
  "texto_email": "Conteúdo do email...",
  "categoria_original": "Produtivo",
  "categoria_correta": "Improdutivo",
  "comentario": "Motivo da correção (opcional)",
  "timestamp": "2025-10-02T10:30:00Z"
}
```

### Estatísticas de Feedback
```http
GET /api/feedback/estatisticas

Resposta:
{
  "total_correcoes": 15,
  "total_emails_salvos": 15,
  "por_categoria": {
    "Produtivo": 8,
    "Improdutivo": 7
  }
}
```

### Listar Feedbacks
```http
GET /api/feedback/listar?limite=50
```

### Solicitar Retreinamento
```http
POST /api/retreinar

Resposta (sucesso):
{
  "status": "success",
  "message": "Modelo retreinado com sucesso!",
  "detalhes": {
    "sucesso": true,
    "total_emails": 45,
    "acuracia_anterior": 0.85,
    "acuracia_nova": 0.92,
    "melhoria": 0.07,
    "melhorou": true
  }
}
```

### Banco de Dados - Listar Emails
```http
GET /api/database/emails?limite=100&apenas_corrigidos=false

Resposta:
{
  "total": 45,
  "emails": [
    {
      "id": 1,
      "texto": "Preciso de ajuda...",
      "categoria_original": "Produtivo",
      "categoria_corrigida": null,
      "confianca": 0.85,
      "fonte": "api",
      "data_criacao": "2025-10-02T10:00:00",
      "usado_treino": false,
      "observacoes": null
    }
  ]
}
```

### Banco de Dados - Corrigir Email
```http
PUT /api/database/emails/{email_id}/corrigir
Content-Type: multipart/form-data

Parâmetros:
- categoria_corrigida: string
- observacoes: string (opcional)
```

### Banco de Dados - Estatísticas
```http
GET /api/database/estatisticas

Resposta:
{
  "total_emails": 45,
  "total_produtivos": 28,
  "total_improdutivos": 17,
  "total_correcoes": 5,
  "taxa_correcao": 11.1,
  "acuracia_atual": 0.92,
  "data_ultimo_retreino": "2025-10-02T15:30:00"
}
```

### Banco de Dados - Histórico de Retreinos
```http
GET /api/database/historico-retreino?limite=10

Resposta:
{
  "total": 3,
  "historico": [
    {
      "id": 1,
      "data_retreino": "2025-10-02T15:30:00",
      "total_emails": 45,
      "acuracia_anterior": 0.85,
      "acuracia_nova": 0.92,
      "melhoria": 0.07,
      "observacoes": "Retreino automático com 45 emails"
    }
  ]
}
```

## 🎓 Como Usar o Sistema

### 1. Analisar Email

**Opção A: Digitar Texto**
1. Clique na tab "📧 Analisar Email"
2. Selecione "📝 Digitar Texto"
3. Cole o conteúdo do email
4. Clique em "🚀 Analisar com IA"

**Opção B: Upload de Arquivo**
1. Clique na tab "📧 Analisar Email"
2. Selecione "📎 Upload de Arquivo"
3. Escolha um arquivo `.txt` ou `.pdf`
4. Clique em "🚀 Analisar com IA"

### 2. Visualizar Histórico

1. Clique na tab "📜 Histórico"
2. Veja todas as análises anteriores
3. Visualize categoria, confiança e resposta sugerida

### 3. Corrigir Classificação Errada

1. No histórico, encontre o email classificado incorretamente
2. Clique em "👍 Marcar como Produtivo" ou "👎 Marcar como Improdutivo"
3. Um modal aparecerá confirmando a correção
4. (Opcional) Adicione um comentário explicando o erro
5. Clique em "Enviar Feedback"

**O feedback é automaticamente enviado para o backend e ficará disponível para retreinamento!**

### 4. Exportar Dados

1. Na tab "📜 Histórico"
2. Clique em "📥 Exportar JSON"
3. Um arquivo `.json` será baixado com todo o histórico

### 5. Gerenciar Banco de Dados e Retreinar

1. Clique na tab "🎯 Treinamento"
2. Visualize as estatísticas do banco de dados:
   - Total de emails salvos
   - Distribuição por categoria
   - Total de correções
   - Acurácia atual do modelo

3. **Visualizar emails no banco:**
   - Todos os emails analisados são automaticamente salvos
   - Use os filtros "Todos" ou "Corrigidos" para navegar
   - Veja texto, categoria original, categoria corrigida e confiança

4. **Corrigir emails:**
   - Clique no botão ✏️ ao lado do email
   - Selecione a categoria correta
   - Adicione observações (opcional)
   - Clique em "Salvar Correção"

5. **Retreinar o modelo:**
   - Quando tiver pelo menos 30 emails no banco
   - Clique em "🎯 Retreinar Modelo Agora"
   - O sistema irá:
     - Usar todos os emails (originais + corrigidos)
     - Treinar um novo modelo Logistic Regression
     - Avaliar a performance
     - Salvar apenas se melhorou a acurácia
     - Registrar no histórico de retreinos

6. **Acompanhar evolução:**
   - Visualize o histórico de retreinamentos
   - Compare acurácia anterior vs nova
   - Veja a melhoria percentual
   - Monitore quando foi o último retreino

### 6. Retreinar o Modelo (Manual via Notebook)

1. Abra o notebook `ml_logina.ipynb`
2. Execute as células 1-10 (importações e treinamento inicial)
3. Carregue os feedbacks do arquivo `feedback_correcoes.json`
4. Use a função `retreinar_modelo_com_novos_dados()`
5. Execute a célula 10 para salvar o novo modelo

## 🌗 Modo Escuro

- Clique no botão ☀️/🌙 no canto superior direito
- A preferência é salva automaticamente
- Todos os componentes se adaptam ao tema escolhido

## 💡 Arquitetura do Sistema Bi-Tier

```
Email recebido
     ↓
┌─────────────────────────────────────┐
│   TIER 1: Hugging Face BART        │
│   (Porteiro - Zero-Shot)            │
│   Classifica: Produtivo 85%         │
└─────────────┬───────────────────────┘
              │
              ├─ Confiança > 70%? → Retorna classificação HF
              │
              └─ Confiança < 70%? → Consulta Tier 2
                                      ↓
              ┌─────────────────────────────────────┐
              │   TIER 2: Logistic Regression       │
              │   (Especialista - Afinado)          │
              │   Classifica: Produtivo 92%         │
              └─────────────┬───────────────────────┘
                            │
                            ├─ Concordam? → Retorna com confiança média
                            │
                            └─ Discordam? → LR decide (especialista prevalece)
```

## 📈 Fluxo de Melhoria Contínua (Active Learning)

```
┌─────────────────────────────────────────────────────────────┐
│                  1. ANÁLISE INICIAL                         │
│  Usuário analisa email → Sistema classifica → Salva no BD  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  2. IDENTIFICAÇÃO DE ERROS                  │
│  Usuário revisa → Identifica erro → Corrige no sistema    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  3. ACÚMULO DE DADOS                        │
│  Emails corrigidos salvos → Banco cresce → ≥30 emails      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  4. RETREINAMENTO                           │
│  Clica "Retreinar" → Sistema treina novo modelo LR         │
│  Avalia performance → Salva se melhorou                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  5. MELHORIA CONTÍNUA                       │
│  Modelo mais preciso → Menos erros → Especialização        │
│  Sistema aprende com o domínio específico do usuário       │
└─────────────────────────────────────────────────────────────┘
```

### Benefícios do Sistema de Retreinamento

1. **Automático**: Clique de um botão para retreinar
2. **Seguro**: Só salva o novo modelo se for melhor
3. **Rastreável**: Histórico completo de retreinos
4. **Transparente**: Mostra melhoria percentual
5. **Especialização**: Aprende com seus dados específicos

## 🔒 Dados & Privacidade

- **Histórico Frontend**: Armazenado localmente no navegador (`localStorage`)
- **Banco de Dados**: SQLite local (`emails.db`)
- **Feedbacks Legados**: Salvos em `feedback_correcoes.json` no servidor
- **Modelos**: Arquivos `.joblib` em `api/modelos/`
- **Nenhum dado é enviado para serviços externos** (exceto modelo HF que roda localmente)

### Estrutura do Banco de Dados

**Tabela: emails_analisados**
- `id`: ID único
- `texto`: Conteúdo do email
- `categoria_original`: Classificação inicial
- `categoria_corrigida`: Classificação corrigida (se houver)
- `confianca`: Nível de confiança (0-1)
- `fonte`: Origem (api, upload, etc)
- `data_criacao`: Timestamp
- `usado_treino`: Se foi usado em retreinamento
- `observacoes`: Notas adicionais

**Tabela: historico_retreino**
- `id`: ID único
- `data_retreino`: Quando foi retreinado
- `total_emails`: Quantos emails foram usados
- `acuracia_anterior`: Acurácia do modelo anterior
- `acuracia_nova`: Acurácia do novo modelo
- `melhoria`: Diferença percentual
- `observacoes`: Notas do retreinamento

**Tabela: metricas**
- `id`: ID único
- `data`: Timestamp
- `total_emails`: Total de emails
- `total_produtivos`: Contagem de produtivos
- `total_improdutivos`: Contagem de improdutivos
- `total_correcoes`: Quantas correções feitas
- `acuracia_atual`: Acurácia atual do modelo

## 🛠️ Tecnologias Utilizadas

### Backend
- **FastAPI** - Framework web Python
- **Hugging Face Transformers** - Modelo BART (com suporte GPU)
- **PyTorch** - Deep Learning framework (CUDA support)
- **Scikit-learn** - Logistic Regression + TF-IDF
- **PyPDF2** - Extração de texto de PDFs
- **Joblib** - Serialização de modelos
- **SQLite3** - Banco de dados embutido

### Frontend
- **React 19** - Framework JavaScript
- **Vite** - Build tool
- **Bootstrap 5** - Framework CSS
- **Bootstrap Icons** - Ícones

### ML/AI
- **facebook/bart-large-mnli** - Zero-shot classification
- **TF-IDF** - Vetorização de texto
- **Logistic Regression** - Classificação binária
- **CUDA** - Aceleração GPU (opcional)

## 🐛 Troubleshooting

### Backend não inicia
```powershell
# Verifique se o ambiente virtual está ativo
.\.venv\Scripts\Activate.ps1

# Reinstale dependências
pip install -r requirements.txt --force-reinstall
```

### Frontend mostra tela branca
```powershell
# Limpe cache e reinstale
rm -r node_modules
rm package-lock.json
npm install
npm run dev
```

### Modelo não encontrado
```powershell
# Treine o modelo primeiro
jupyter notebook ml_logina.ipynb
# Execute células 1-10
```

### Erro no banco de dados
```powershell
# O banco é criado automaticamente na primeira execução
# Se houver erro, delete o arquivo e reinicie:
rm emails.db
# O sistema recriará automaticamente
```

### Retreinamento não funciona
- Verifique se há pelo menos 30 emails no banco
- Verifique se os modelos estão na pasta `modelos/`
- Veja os logs do backend para detalhes do erro

### GPU não é detectada
```powershell
# Instale PyTorch com CUDA
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# Verifique se GPU está disponível
python -c "import torch; print(torch.cuda.is_available())"
```

### Erro de CORS
- Verifique se backend está em `http://localhost:8000`
- Verifique se frontend está em `http://localhost:5174`
- Ambos devem estar rodando simultaneamente

## 📚 Próximos Passos (Futuro)

- [x] Sistema de banco de dados SQLite
- [x] Retreinamento automático via API
- [x] Interface de gestão de treinamento
- [x] Histórico de retreinos
- [x] Suporte a GPU (CUDA)
- [ ] Dashboard de admin para monitorar modelo
- [ ] Suporte a mais idiomas
- [ ] Classificação multi-classe (urgente, normal, baixa prioridade)
- [ ] Migração para PostgreSQL
- [ ] Deploy em produção (Docker + Cloud)
- [ ] Testes automatizados (pytest + jest)
- [ ] Documentação completa da API (Swagger)
- [ ] Sistema de notificações
- [ ] Integração com email real (IMAP/SMTP)
- [ ] API rate limiting e autenticação

## 📧 Contato & Suporte

Sistema desenvolvido como parte do Case AutoU.
