from transformers import pipeline
import joblib
import os
import torch

class ClassificadorBiTier:
    """
    Sistema de classificação em dois níveis (Bi-Tier) com suporte a GPU

    Tier 1: Hugging Face (HF) - Porteiro robusto (usa GPU se disponível)
    Tier 2: Logistic Regression (LR) - Especialista afinado (usa CPU)
    """

    def __init__(self, threshold_confianca=0.70, usar_gpu=True):
        print("🔄 Inicializando Classificador Bi-Tier...")

        self.device = 'cuda' if (usar_gpu and torch.cuda.is_available()) else 'cpu'
        device_id = 0 if self.device == 'cuda' else -1

        if self.device == 'cuda':
            print(f"✅ GPU Detectada: {torch.cuda.get_device_name(0)}")
            print(f"   Memória: {torch.cuda.get_device_properties(0).total_memory / 1e9:.2f} GB")
        else:
            print("ℹ️  Usando CPU (GPU não disponível ou desabilitada)")

        self.classifier_hf = pipeline(
            "zero-shot-classification", 
            model="facebook/bart-large-mnli",
            device=device_id  # 0 para GPU, -1 para CPU
        )

        self.model_lr = joblib.load('modelos/classificador_email.joblib')
        self.vectorizer = joblib.load('modelos/vectorizer.joblib')

        self.threshold_confianca = threshold_confianca

    def analisar_email_com_ai(self, texto_email: str) -> dict:

        labels = ["Produtivo", "Improdutivo"]
        hypothesis_template = "Este email é {}."
        result_hf = self.classifier_hf(texto_email, labels, hypothesis_template=hypothesis_template)

        categoria_hf = result_hf['labels'][0]
        confianca_hf = result_hf['scores'][0]

        if confianca_hf >= self.threshold_confianca:
            return {
                'categoria': categoria_hf,
                'resposta': self._gerar_resposta(categoria_hf),
                'tier_usado': f'Tier 1 (HF - {self.device.upper()})',
                'device': self.device
            }

        texto_vec = self.vectorizer.transform([texto_email])
        categoria_lr = self.model_lr.predict(texto_vec)[0]
        probs_lr = self.model_lr.predict_proba(texto_vec)[0]
        confianca_lr = max(probs_lr)

        concordaram = (categoria_hf == categoria_lr)

        if concordaram:

            categoria_final = categoria_hf
            tier_info = f'Tier 1 ({self.device.upper()}) + Tier 2 (CPU) - Concordam'
        else:

            categoria_final = categoria_lr
            tier_info = 'Tier 2 (LR decide - CPU)'

        return {
            'categoria': categoria_final,
            'resposta': self._gerar_resposta(categoria_final),
            'tier_usado': tier_info,
            'concordaram': concordaram,
            'device': self.device
        }

    def _gerar_resposta(self, categoria):

        if categoria == "Produtivo":
            return ("Olá,\n\nRecebemos sua solicitação e nossa equipe já está analisando. "
                   "Retornaremos em breve com uma resposta.\n\nAtenciosamente,")
        else:
            return "Olá,\n\nAgradecemos a sua mensagem.\n\nAtenciosamente,"

    def limpar_memoria_gpu(self):

        if self.device == 'cuda':
            torch.cuda.empty_cache()
            print("🧹 Cache da GPU limpo")


classificador = None

def analisar_email_com_ai(texto_email: str) -> dict:
    global classificador

    if classificador is None:
        classificador = ClassificadorBiTier(usar_gpu=True)

    return classificador.analisar_email_com_ai(texto_email)
