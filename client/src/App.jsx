import React, { useState, useEffect } from 'react';
import { analisarEmail, enviarFeedback } from './services/email_service'; 
import Dashboard from './components/Dashboard';
import Historico from './components/Historico';
import FeedbackModal from './components/FeedbackModal';
import ThemeToggle from './components/ThemeToggle';
import GerenciamentoTreinamento from './components/GerenciamentoTreinamento';
import './App.css';

function App() {
    const [emailContent, setEmailContent] = useState('');
    const [analysisResult, setAnalysisResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [inputMode, setInputMode] = useState('text');
    const [historico, setHistorico] = useState([]);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [itemCorrigido, setItemCorrigido] = useState(null);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [activeTab, setActiveTab] = useState('analisar');

    useEffect(() => {
        const historicoSalvo = localStorage.getItem('historico_emails');
        if (historicoSalvo) {
            setHistorico(JSON.parse(historicoSalvo));
        }

        const darkModeSalvo = localStorage.getItem('dark_mode');
        if (darkModeSalvo === 'true') {
            setIsDarkMode(true);
            document.body.classList.add('dark-mode');
        }
    }, []);

    useEffect(() => {
        if (historico.length > 0) {
            localStorage.setItem('historico_emails', JSON.stringify(historico));
        }
    }, [historico]);

    // Toggle dark mode
    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('dark_mode', !isDarkMode);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Valida se tem arquivo ou texto
        if (inputMode === 'file' && !selectedFile) {
            setError("Por favor, selecione um arquivo .txt ou .pdf");
            return;
        }
        
        if (inputMode === 'text') {
            const cleanContent = emailContent.trim();
            if (!cleanContent) {
                setError("Por favor, cole o conteúdo do email.");
                return;
            }
        }

        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            let result;
            const textoEmail = inputMode === 'text' ? emailContent.trim() : null;
            const arquivo = inputMode === 'file' ? selectedFile : null;

            if (inputMode === 'file') {
                result = await analisarEmail(null, selectedFile);
            } else {
                result = await analisarEmail(emailContent.trim(), null);
            }
            
            setAnalysisResult(result);

            // Adicionar ao histórico
            const novoItem = {
                timestamp: new Date().toISOString(),
                texto: textoEmail,
                arquivo: arquivo ? arquivo.name : null,
                categoria: result.categoria,
                resposta: result.resposta,
                confianca: result.confianca || null,
                corrigido: false
            };
            setHistorico([...historico, novoItem]);
            
        } catch (err) {
            setError(err.message || "Erro desconhecido. Verifique se o backend está rodando.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Valida o tipo de arquivo
            if (!file.name.endsWith('.txt') && !file.name.endsWith('.pdf')) {
                setError("Por favor, selecione apenas arquivos .txt ou .pdf");
                setSelectedFile(null);
                e.target.value = '';
                return;
            }
            setSelectedFile(file);
            setError(null);
        }
    };

    const handleModeChange = (mode) => {
        setInputMode(mode);
        setError(null);
        setSelectedFile(null);
        setEmailContent('');
    };

    const handleCorrigir = (index, categoriaCorreta) => {
        const novoHistorico = [...historico];
        const item = novoHistorico[index];
        
        if (item.categoria !== categoriaCorreta) {
            item.corrigido = true;
            item.categoriaCorreta = categoriaCorreta;
            item.categoriaOriginal = item.categoria;
            
            setHistorico(novoHistorico);
            setItemCorrigido({
                categoriaOriginal: item.categoriaOriginal,
                categoriaCorreta: categoriaCorreta
            });
            setShowFeedbackModal(true);
        }
    };

    const handleExportarHistorico = () => {
        const dataStr = JSON.stringify(historico, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `historico_emails_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleFeedbackSubmit = async (comentario) => {
        try {
            // Envia feedback para o backend
            const feedbackData = {
                texto_email: historico[historico.findIndex(h => h.categoriaOriginal === itemCorrigido.categoriaOriginal)].texto || "Arquivo",
                categoria_original: itemCorrigido.categoriaOriginal,
                categoria_correta: itemCorrigido.categoriaCorreta,
                comentario: comentario,
                timestamp: new Date().toISOString()
            };

            await enviarFeedback(feedbackData);
            console.log('Feedback enviado com sucesso!');
        } catch (error) {
            console.error('Erro ao enviar feedback:', error);
        } finally {
            setShowFeedbackModal(false);
            setItemCorrigido(null);
        }
    };

    const handleLimparHistorico = () => {
        if (window.confirm('Tem certeza que deseja limpar todo o histórico?')) {
            setHistorico([]);
            localStorage.removeItem('historico_emails');
        }
    };

    const getCategoryClass = (categoria) => {
        if (!categoria) return 'bg-secondary';
        const lowerCaseCat = categoria.toLowerCase();
        if (lowerCaseCat === 'produtivo') return 'bg-success'; // Cor verde para Produtivo
        if (lowerCaseCat === 'improdutivo') return 'bg-warning text-dark'; // Cor amarela para Improdutivo
        return 'bg-secondary'; 
    };

    return (
        <div className={`container-fluid ${isDarkMode ? 'dark-mode' : ''}`}>
            <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
            
            <div className="row mt-5">
                <div className="col-12">
                    <h1 className="mb-4 text-center">🤖 Analisador de Email com IA - Sistema Bi-Tier</h1>
                    <p className="text-center text-muted mb-4">
                        Sistema híbrido: Hugging Face (Porteiro) + Logistic Regression (Especialista)
                    </p>
                </div>
            </div>

            {/* Dashboard de Estatísticas */}
            {historico.length > 0 && <Dashboard historico={historico} />}

            {/* Tabs de Navegação */}
            <div className="row">
                <div className="col-12">
                    <ul className="nav nav-tabs mb-4">
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'analisar' ? 'active' : ''}`}
                                onClick={() => setActiveTab('analisar')}
                            >
                                📧 Analisar Email
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'historico' ? 'active' : ''}`}
                                onClick={() => setActiveTab('historico')}
                            >
                                📜 Histórico ({historico.length})
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'treinamento' ? 'active' : ''}`}
                                onClick={() => setActiveTab('treinamento')}
                            >
                                🎯 Treinamento
                            </button>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Conteúdo das Tabs */}
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    {activeTab === 'treinamento' ? (
                        <GerenciamentoTreinamento />
                    ) : activeTab === 'analisar' ? (
                        <div className="card shadow-lg mb-4">
                            <div className="card-body p-4">
                                {/* Seletor de modo de entrada */}
                                <div className="btn-group w-100 mb-4" role="group">
                                    <button
                                        type="button"
                                        className={`btn ${inputMode === 'text' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => handleModeChange('text')}
                                    >
                                        📝 Digitar Texto
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn ${inputMode === 'file' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => handleModeChange('file')}
                                    >
                                        📎 Upload de Arquivo
                                    </button>
                                </div>
                                
                                <form onSubmit={handleSubmit}>
                                    {inputMode === 'text' ? (
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Digite ou cole o texto do email:</label>
                                            <textarea
                                                className="form-control"
                                                rows="10"
                                                placeholder="Cole o texto completo do email aqui..."
                                                value={emailContent}
                                                onChange={(e) => setEmailContent(e.target.value)}
                                                disabled={isLoading}
                                            />
                                        </div>
                                    ) : (
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Selecione um arquivo (.txt ou .pdf):</label>
                                            <input
                                                type="file"
                                                className="form-control"
                                                accept=".txt,.pdf"
                                                onChange={handleFileChange}
                                                disabled={isLoading}
                                            />
                                            {selectedFile && (
                                                <div className="mt-2 text-success">
                                                    <small>✓ Arquivo selecionado: {selectedFile.name}</small>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    
                                    <div className="d-grid gap-2">
                                        <button 
                                            type="submit" 
                                            className="btn btn-primary btn-lg"
                                            disabled={isLoading}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Analisando com Sistema Bi-Tier...
                                                </>
                                            ) : '🚀 Analisar com IA'}
                                        </button>
                                    </div>
                                </form>

                                {error && 
                                    <div className="alert alert-danger mt-4" role="alert">
                                        <strong>❌ ERRO:</strong> {error}
                                    </div>
                                }

                                {analysisResult && (
                                    <div className="card mt-4 shadow border-success">
                                        <div className="card-header bg-success text-white">
                                            <h3 className="h5 mb-0">✅ Resultado da Análise</h3>
                                        </div>
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <p className="lead">
                                                        <strong>Classificação:</strong> 
                                                        <span className={`badge ${getCategoryClass(analysisResult.categoria)} ms-2 fs-5`}>
                                                            {analysisResult.categoria}
                                                        </span>
                                                    </p>
                                                </div>
                                                {analysisResult.confianca && (
                                                    <div className="col-md-6">
                                                        <p className="lead">
                                                            <strong>Confiança:</strong>
                                                            <span className="badge bg-info ms-2 fs-5">
                                                                {(analysisResult.confianca * 100).toFixed(1)}%
                                                            </span>
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            <hr />
                                            
                                            <h4 className="card-title">💬 Resposta Sugerida pela IA:</h4>
                                            <div className="p-3 border rounded bg-light">
                                                <pre className="mb-0" style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                                                    {analysisResult.resposta}
                                                </pre>
                                            </div>

                                            <div className="mt-3 text-muted small">
                                                <strong>ℹ️ Sobre o modelo:</strong> Este resultado foi gerado pelo sistema Bi-Tier, 
                                                combinando Hugging Face (porteiro robusto) e Logistic Regression (especialista afinado).
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div className="mb-3 d-flex justify-content-end gap-2">
                                <button 
                                    className="btn btn-outline-danger"
                                    onClick={handleLimparHistorico}
                                    disabled={historico.length === 0}
                                >
                                    🗑️ Limpar Histórico
                                </button>
                            </div>
                            <Historico 
                                historico={historico} 
                                onCorrigir={handleCorrigir}
                                onExportar={handleExportarHistorico}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Feedback */}
            <FeedbackModal
                show={showFeedbackModal}
                onClose={() => setShowFeedbackModal(false)}
                onSubmit={handleFeedbackSubmit}
                itemCorrigido={itemCorrigido}
            />

            {/* Footer */}
            <footer className="mt-5 py-4 text-center text-muted border-top">
                <p className="mb-1">
                    <strong>Sistema Inteligente de Classificação de Emails</strong>
                </p>
                <p className="small">
                    Powered by Hugging Face BART + Logistic Regression | 
                    Total de análises: {historico.length} | 
                    Correções: {historico.filter(h => h.corrigido).length}
                </p>
            </footer>
        </div>
    );
}

export default App;