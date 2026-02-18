import React, { useState } from 'react';

function FeedbackModal({ show, onClose, onSubmit, itemCorrigido }) {
    const [comentario, setComentario] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(comentario);
        setComentario('');
    };

    if (!show) return null;

    return (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">✅ Correção Registrada</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="alert alert-success">
                                <strong>Obrigado pelo feedback!</strong> Sua correção foi registrada e será usada para melhorar o modelo.
                            </div>
                            
                            {itemCorrigido && (
                                <div className="mb-3">
                                    <p><strong>Classificação original:</strong> <span className="badge bg-secondary">{itemCorrigido.categoriaOriginal}</span></p>
                                    <p><strong>Classificação correta:</strong> <span className="badge bg-success">{itemCorrigido.categoriaCorreta}</span></p>
                                </div>
                            )}

                            <div className="mb-3">
                                <label className="form-label">Comentário adicional (opcional):</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Por que você acha que esta classificação está incorreta? (opcional)"
                                    value={comentario}
                                    onChange={(e) => setComentario(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={onClose}>
                                Fechar
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Enviar Feedback
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default FeedbackModal;
