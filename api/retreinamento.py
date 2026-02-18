import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib
import json
from datetime import datetime
from database import db

class SistemaRetreinamento:
    
    def __init__(self):
        self.model_path = 'modelos/classificador_email.joblib'
        self.vectorizer_path = 'modelos/vectorizer.joblib'
        self.metadata_path = 'modelos/metadata.json'
    
    def carregar_acuracia_atual(self) -> float:
        try:
            with open(self.metadata_path, 'r', encoding='utf-8') as f:
                metadata = json.load(f)
                return metadata.get('acuracia_teste', 0.0)
        except:
            return 0.0
    
    def retreinar_modelo(self, min_emails: int = 30) -> dict:

        print("🔄 Iniciando retreinamento do modelo...")
        
        emails_treino = db.obter_emails_para_treino()
        
        if len(emails_treino) < min_emails:
            return {
                'sucesso': False,
                'erro': f'Mínimo de {min_emails} emails necessários. Atual: {len(emails_treino)}',
                'total_emails': len(emails_treino)
            }
        
        textos = [email[0] for email in emails_treino]
        categorias = [email[1] for email in emails_treino]
        
        df = pd.DataFrame({
            'texto': textos,
            'categoria': categorias
        })
        
        distribuicao = df['categoria'].value_counts()
        for cat, count in distribuicao.items():
            print(f"   {cat}: {count} ({count/len(df)*100:.1f}%)")
        
        if len(distribuicao) < 2:
            return {
                'sucesso': False,
                'erro': 'Necessário ter emails de ambas as categorias (Produtivo e Improdutivo)',
                'total_emails': len(emails_treino)
            }
        
        X = df['texto']
        y = df['categoria']
        
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, 
            test_size=0.2, 
            random_state=42,
            stratify=y
        )
        
        vectorizer = TfidfVectorizer(
            max_features=1000,
            ngram_range=(1, 2),
            min_df=1,
            lowercase=True,
            strip_accents='unicode'
        )
        
        X_train_vec = vectorizer.fit_transform(X_train)
        X_test_vec = vectorizer.transform(X_test)
        
        model = LogisticRegression(
            max_iter=1000,
            random_state=42,
            C=1.0
        )
        
        model.fit(X_train_vec, y_train)
        
        y_pred = model.predict(X_test_vec)
        
        acuracia_treino = model.score(X_train_vec, y_train)
        acuracia_teste = accuracy_score(y_test, y_pred)
        
        print(f"✅ Acurácia Treino: {acuracia_treino:.2%}")
        print(f"✅ Acurácia Teste: {acuracia_teste:.2%}")
        
        acuracia_anterior = self.carregar_acuracia_atual()
        
        if acuracia_teste >= acuracia_anterior or acuracia_anterior == 0.0:
            print("💾 Salvando novo modelo...")
            
            joblib.dump(model, self.model_path)
            joblib.dump(vectorizer, self.vectorizer_path)
            
            metadata = {
                'data_treinamento': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'acuracia_treino': float(acuracia_treino),
                'acuracia_teste': float(acuracia_teste),
                'total_exemplos': len(df),
                'exemplos_treino': len(X_train),
                'exemplos_teste': len(X_test),
                'distribuicao': distribuicao.to_dict()
            }
            
            with open(self.metadata_path, 'w', encoding='utf-8') as f:
                json.dump(metadata, f, indent=2, ensure_ascii=False)
            
            db.registrar_retreino(
                total_emails=len(df),
                acuracia_anterior=acuracia_anterior,
                acuracia_nova=acuracia_teste,
                observacoes=f"Retreino automático com {len(df)} emails"
            )
            
            
            return {
                'sucesso': True,
                'total_emails': len(df),
                'acuracia_anterior': acuracia_anterior,
                'acuracia_nova': acuracia_teste,
                'melhoria': acuracia_teste - acuracia_anterior,
                'melhorou': acuracia_teste > acuracia_anterior,
                'distribuicao': distribuicao.to_dict(),
                'report': classification_report(y_test, y_pred, output_dict=True)
            }
        else:
            return {
                'sucesso': False,
                'erro': 'Novo modelo não melhorou a acurácia',
                'total_emails': len(df),
                'acuracia_anterior': acuracia_anterior,
                'acuracia_nova': acuracia_teste,
                'melhoria': acuracia_teste - acuracia_anterior
            }
        
sistema_retreinamento = SistemaRetreinamento()
