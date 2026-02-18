import React, { useState, useEffect } from 'react';

function Dashboard({ historico }) {
    const [stats, setStats] = useState({
        total: 0,
        produtivos: 0,
        improdutivos: 0,
        taxaProdutivo: 0,
        confiancaMedia: 0
    });

    useEffect(() => {
        if (historico && historico.length > 0) {
            const total = historico.length;
            const produtivos = historico.filter(h => h.categoria === 'Produtivo').length;
            const improdutivos = total - produtivos;
            const taxaProdutivo = (produtivos / total) * 100;
            const confiancaMedia = historico.reduce((acc, h) => acc + (h.confianca || 0), 0) / total;

            setStats({
                total,
                produtivos,
                improdutivos,
                taxaProdutivo,
                confiancaMedia
            });
        }
    }, [historico]);

    return (
        <div className="row mb-4">
            <div className="col-12">
                <h3 className="mb-3">📊 Dashboard em Tempo Real</h3>
            </div>
            
            <div className="col-md-3 mb-3">
                <div className="card text-center shadow-sm">
                    <div className="card-body">
                        <h5 className="card-title text-muted">Total Analisados</h5>
                        <h2 className="display-4 text-primary">{stats.total}</h2>
                    </div>
                </div>
            </div>

            <div className="col-md-3 mb-3">
                <div className="card text-center shadow-sm">
                    <div className="card-body">
                        <h5 className="card-title text-muted">Produtivos</h5>
                        <h2 className="display-4 text-success">{stats.produtivos}</h2>
                    </div>
                </div>
            </div>

            <div className="col-md-3 mb-3">
                <div className="card text-center shadow-sm">
                    <div className="card-body">
                        <h5 className="card-title text-muted">Improdutivos</h5>
                        <h2 className="display-4 text-warning">{stats.improdutivos}</h2>
                    </div>
                </div>
            </div>

            <div className="col-md-3 mb-3">
                <div className="card text-center shadow-sm">
                    <div className="card-body">
                        <h5 className="card-title text-muted">Taxa Produtivo</h5>
                        <h2 className="display-4 text-info">{stats.taxaProdutivo.toFixed(1)}%</h2>
                    </div>
                </div>
            </div>

            {stats.confiancaMedia > 0 && (
                <div className="col-12 mt-2">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="card-title">🎯 Confiança Média do Modelo</h5>
                            <div className="progress" style={{ height: '30px' }}>
                                <div 
                                    className={`progress-bar ${stats.confiancaMedia >= 0.8 ? 'bg-success' : stats.confiancaMedia >= 0.6 ? 'bg-info' : 'bg-warning'}`}
                                    role="progressbar" 
                                    style={{ width: `${stats.confiancaMedia * 100}%` }}
                                    aria-valuenow={stats.confiancaMedia * 100} 
                                    aria-valuemin="0" 
                                    aria-valuemax="100"
                                >
                                    <strong>{(stats.confiancaMedia * 100).toFixed(1)}%</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
