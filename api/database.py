import sqlite3
from datetime import datetime
from typing import List, Dict, Optional
import json

class EmailDatabase:
    
    def __init__(self, db_path: str = "emails.db"):
        self.db_path = db_path
        self.criar_tabelas()
    
    def criar_tabelas(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS emails_analisados (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                texto TEXT NOT NULL,
                categoria_original TEXT NOT NULL,
                categoria_corrigida TEXT,
                confianca REAL,
                fonte TEXT,
                data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                usado_treino BOOLEAN DEFAULT 0,
                observacoes TEXT
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS historico_retreino (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                data_retreino TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                total_emails INTEGER,
                acuracia_anterior REAL,
                acuracia_nova REAL,
                melhoria REAL,
                observacoes TEXT
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS metricas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                data TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                total_emails INTEGER,
                total_produtivos INTEGER,
                total_improdutivos INTEGER,
                total_correcoes INTEGER,
                acuracia_atual REAL
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def inserir_email(self, texto: str, categoria: str, confianca: float, 
                      fonte: str = "api", observacoes: str = None) -> int:

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO emails_analisados 
            (texto, categoria_original, confianca, fonte, observacoes)
            VALUES (?, ?, ?, ?, ?)
        ''', (texto, categoria, confianca, fonte, observacoes))
        
        email_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return email_id
    
    def corrigir_email(self, email_id: int, categoria_corrigida: str, 
                       observacoes: str = None) -> bool:

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE emails_analisados 
            SET categoria_corrigida = ?, observacoes = ?
            WHERE id = ?
        ''', (categoria_corrigida, observacoes, email_id))
        
        sucesso = cursor.rowcount > 0
        conn.commit()
        conn.close()
        
        return sucesso
    
    def listar_emails(self, limite: int = 100, apenas_corrigidos: bool = False) -> List[Dict]:

        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        query = '''
            SELECT id, texto, categoria_original, categoria_corrigida, 
                   confianca, fonte, data_criacao, usado_treino, observacoes
            FROM emails_analisados
        '''
        
        if apenas_corrigidos:
            query += " WHERE categoria_corrigida IS NOT NULL"
        
        query += " ORDER BY data_criacao DESC LIMIT ?"
        
        cursor.execute(query, (limite,))
        rows = cursor.fetchall()
        
        emails = []
        for row in rows:
            emails.append({
                'id': row['id'],
                'texto': row['texto'],
                'categoria_original': row['categoria_original'],
                'categoria_corrigida': row['categoria_corrigida'],
                'confianca': row['confianca'],
                'fonte': row['fonte'],
                'data_criacao': row['data_criacao'],
                'usado_treino': bool(row['usado_treino']),
                'observacoes': row['observacoes']
            })
        
        conn.close()
        return emails
    
    def obter_emails_para_treino(self) -> List[tuple]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT texto, categoria_corrigida as categoria
            FROM emails_analisados
            WHERE categoria_corrigida IS NOT NULL
        ''')
        emails_corrigidos = cursor.fetchall()

        cursor.execute('''
            SELECT texto, categoria_original as categoria
            FROM emails_analisados
            WHERE categoria_corrigida IS NULL
        ''')
        emails_originais = cursor.fetchall()
        conn.close()
    
        todos_emails = emails_corrigidos + emails_originais
        return todos_emails
    
    def marcar_como_usado_treino(self, email_ids: List[int]):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        placeholders = ','.join('?' * len(email_ids))
        cursor.execute(f'''
            UPDATE emails_analisados 
            SET usado_treino = 1
            WHERE id IN ({placeholders})
        ''', email_ids)
        
        conn.commit()
        conn.close()
    
    def registrar_retreino(self, total_emails: int, acuracia_anterior: float, 
                          acuracia_nova: float, observacoes: str = None):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        melhoria = acuracia_nova - acuracia_anterior
        
        cursor.execute('''
            INSERT INTO historico_retreino 
            (total_emails, acuracia_anterior, acuracia_nova, melhoria, observacoes)
            VALUES (?, ?, ?, ?, ?)
        ''', (total_emails, acuracia_anterior, acuracia_nova, melhoria, observacoes))
        
        conn.commit()
        conn.close()
    
    def obter_estatisticas(self) -> Dict:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('SELECT COUNT(*) FROM emails_analisados')
        total_emails = cursor.fetchone()[0]
        
        cursor.execute('''
            SELECT 
                SUM(CASE WHEN COALESCE(categoria_corrigida, categoria_original) = 'Produtivo' THEN 1 ELSE 0 END) as produtivos,
                SUM(CASE WHEN COALESCE(categoria_corrigida, categoria_original) = 'Improdutivo' THEN 1 ELSE 0 END) as improdutivos
            FROM emails_analisados
        ''')
        result = cursor.fetchone()
        total_produtivos = result[0] or 0
        total_improdutivos = result[1] or 0
        
        cursor.execute('SELECT COUNT(*) FROM emails_analisados WHERE categoria_corrigida IS NOT NULL')
        total_correcoes = cursor.fetchone()[0]
        
        cursor.execute('''
            SELECT acuracia_nova, data_retreino 
            FROM historico_retreino 
            ORDER BY data_retreino DESC 
            LIMIT 1
        ''')
        ultimo_retreino = cursor.fetchone()
        
        conn.close()
        
        return {
            'total_emails': total_emails,
            'total_produtivos': total_produtivos,
            'total_improdutivos': total_improdutivos,
            'total_correcoes': total_correcoes,
            'taxa_correcao': (total_correcoes / total_emails * 100) if total_emails > 0 else 0,
            'acuracia_atual': ultimo_retreino[0] if ultimo_retreino else None,
            'data_ultimo_retreino': ultimo_retreino[1] if ultimo_retreino else None
        }

    def obter_historico_retreino(self, limite: int = 10) -> List[Dict]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM historico_retreino 
            ORDER BY data_retreino DESC 
            LIMIT ?
        ''', (limite,))
        
        rows = cursor.fetchall()
        historico = [dict(row) for row in rows]
        
        conn.close()
        return historico

db = EmailDatabase()
