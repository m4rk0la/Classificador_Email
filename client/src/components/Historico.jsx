import React from 'react';

function Historico({ historico, onCorrigir, onExportar }) {
    if (!historico || historico.length === 0) {
        return (
            <div className="alert alert-info">
                <i className="bi bi-info-circle"></i> Nenhum email analisado ainda. Faça sua primeira análise acima!
            </div>
        );
    }

    const getCategoryBadgeClass = (categoria) => {
        return categoria === 'Produtivo' ? 'bg-success' : 'bg-warning text-dark';
    };

    const getConfiancaBadgeClass = (confianca) => {
        if (!confianca) return 'bg-secondary';
        if (confianca >= 0.8) return 'bg-success';
        if (confianca >= 0.6) return 'bg-info';
        return 'bg-warning';
    };

    return (
        <div className="card shadow">
            <div className="card-header bg-light d-flex justify-content-between align-items-center">
                <h3 className="h5 mb-0">📜 Histórico de Análises</h3>
                <button 
                    className="btn btn-sm btn-outline-primary"
                    onClick={onExportar}
                    title="Exportar histórico"
                >
                    <i className="bi bi-download"></i> Exportar JSON
                </button>
            </div>
            <div className="card-body" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <div className="list-group">
                    {historico.slice().reverse().map((item, index) => (
                        <div key={index} className="list-group-item list-group-item-action">
                            <div className="d-flex w-100 justify-content-between align-items-start">
                                <div className="flex-grow-1">
                                    <p className="mb-1">
                                        <strong>Email:</strong> {item.texto ? item.texto.substring(0, 100) + '...' : (item.arquivo || 'N/A')}
                                    </p>
                                    <small className="text-muted">
                                        {new Date(item.timestamp).toLocaleString('pt-BR')}
                                    </small>
                                </div>
                                <div className="text-end">
                                    <span className={`badge ${getCategoryBadgeClass(item.categoria)} mb-2`}>
                                        {item.categoria}
                                    </span>
                                    {item.confianca && (
                                        <div>
                                            <span className={`badge ${getConfiancaBadgeClass(item.confianca)}`}>
                                                Confiança: {(item.confianca * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {item.resposta && (
                                <div className="mt-2">
                                    <small className="text-muted">
                                        <strong>Resposta sugerida:</strong>
                                        <div className="p-2 bg-light rounded mt-1" style={{ fontSize: '0.85em' }}>
                                            {item.resposta.substring(0, 150)}...
                                        </div>
                                    </small>
                                </div>
                            )}

                            {item.corrigido && (
                                <div className="mt-2">
                                    <span className="badge bg-info">
                                        ✓ Corrigido para: {item.categoriaCorreta}
                                    </span>
                                </div>
                            )}

                            {!item.corrigido && (
                                <div className="mt-2">
                                    <button
                                        className="btn btn-sm btn-outline-warning me-2"
                                        onClick={() => onCorrigir(index, 'Produtivo')}
                                        disabled={item.categoria === 'Produtivo'}
                                    >
                                        👍 Marcar como Produtivo
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => onCorrigir(index, 'Improdutivo')}
                                        disabled={item.categoria === 'Improdutivo'}
                                    >
                                        👎 Marcar como Improdutivo
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Historico;
