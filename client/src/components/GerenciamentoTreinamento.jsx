import React, { useState, useEffect } from 'react';

const GerenciamentoTreinamento = () => {
  const [emails, setEmails] = useState([]);
  const [estatisticas, setEstatisticas] = useState(null);
  const [historicoRetreino, setHistoricoRetreino] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtro, setFiltro] = useState('todos'); // todos, corrigidos, nao_corrigidos
  const [emailSelecionado, setEmailSelecionado] = useState(null);
  const [categoriaCorrecao, setCategoriaCorrecao] = useState('');
  const [observacoes, setObservacoes] = useState('');

  // Carregar dados ao montar componente
  useEffect(() => {
    carregarDados();
  }, [filtro]);

  const carregarDados = async () => {
    setLoading(true);
    try {
      // Carregar emails
      const apenasCorrigidos = filtro === 'corrigidos';
      const responseEmails = await fetch(
        `http://localhost:8000/api/database/emails?limite=100&apenas_corrigidos=${apenasCorrigidos}`
      );
      const dataEmails = await responseEmails.json();
      setEmails(dataEmails.emails || []);

      // Carregar estatísticas
      const responseStats = await fetch('http://localhost:8000/api/database/estatisticas');
      const dataStats = await responseStats.json();
      setEstatisticas(dataStats);

      // Carregar histórico de retreino
      const responseHistorico = await fetch('http://localhost:8000/api/database/historico-retreino?limite=5');
      const dataHistorico = await responseHistorico.json();
      setHistoricoRetreino(dataHistorico.historico || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const corrigirEmail = async (emailId) => {
    if (!categoriaCorrecao) {
      alert('Selecione a categoria correta!');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('categoria_corrigida', categoriaCorrecao);
      if (observacoes) {
        formData.append('observacoes', observacoes);
      }

      const response = await fetch(
        `http://localhost:8000/api/database/emails/${emailId}/corrigir`,
        {
          method: 'PUT',
          body: formData,
        }
      );

      if (response.ok) {
        alert('✅ Email corrigido com sucesso!');
        setEmailSelecionado(null);
        setCategoriaCorrecao('');
        setObservacoes('');
        carregarDados();
      }
    } catch (error) {
      console.error('Erro ao corrigir email:', error);
      alert('❌ Erro ao corrigir email');
    }
  };

  const retreinarModelo = async () => {
    if (!confirm('Tem certeza que deseja retreinar o modelo? Isso pode levar alguns minutos.')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/retreinar', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.status === 'success') {
        alert(`✅ ${data.message}\n\nMelhoria: ${(data.detalhes.melhoria * 100).toFixed(2)}%`);
        carregarDados();
      } else {
        alert(`⚠️ ${data.message}`);
      }
    } catch (error) {
      console.error('Erro ao retreinar:', error);
      alert('❌ Erro ao retreinar modelo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      {/* Estatísticas */}
      {estatisticas && (
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">📊 Total de Emails</h5>
                <h2>{estatisticas.total_emails}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">✅ Produtivos</h5>
                <h2 className="text-success">{estatisticas.total_produtivos}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">❌ Improdutivos</h5>
                <h2 className="text-warning">{estatisticas.total_improdutivos}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">✏️ Correções</h5>
                <h2 className="text-info">{estatisticas.total_correcoes}</h2>
                <small>{estatisticas.taxa_correcao.toFixed(1)}%</small>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Botão de Retreinar */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">🎯 Retreinamento do Modelo</h5>
              <p className="card-text">
                {estatisticas && estatisticas.total_emails >= 30
                  ? `Você tem ${estatisticas.total_emails} emails disponíveis para treino. Recomenda-se retreinar quando houver correções ou novos dados.`
                  : `Você tem apenas ${estatisticas?.total_emails || 0} emails. Mínimo de 30 emails necessários para retreinar.`}
              </p>
              {estatisticas && estatisticas.acuracia_atual && (
                <p className="text-muted">
                  Acurácia atual: <strong>{(estatisticas.acuracia_atual * 100).toFixed(2)}%</strong>
                  {estatisticas.data_ultimo_retreino && (
                    <> | Último retreino: {new Date(estatisticas.data_ultimo_retreino).toLocaleString()}</>
                  )}
                </p>
              )}
              <button
                className="btn btn-primary btn-lg"
                onClick={retreinarModelo}
                disabled={loading || (estatisticas && estatisticas.total_emails < 30)}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Retreinando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-arrow-repeat me-2"></i>
                    Retreinar Modelo Agora
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Histórico de Retreino */}
      {historicoRetreino.length > 0 && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">📜 Histórico de Retreinamentos</h5>
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Emails</th>
                        <th>Acurácia Anterior</th>
                        <th>Acurácia Nova</th>
                        <th>Melhoria</th>
                      </tr>
                    </thead>
                    <tbody>
                      {historicoRetreino.map((h) => (
                        <tr key={h.id}>
                          <td>{new Date(h.data_retreino).toLocaleString()}</td>
                          <td>{h.total_emails}</td>
                          <td>{(h.acuracia_anterior * 100).toFixed(2)}%</td>
                          <td>{(h.acuracia_nova * 100).toFixed(2)}%</td>
                          <td>
                            <span className={h.melhoria >= 0 ? 'text-success' : 'text-danger'}>
                              {h.melhoria >= 0 ? '+' : ''}
                              {(h.melhoria * 100).toFixed(2)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="row mb-3">
        <div className="col-12">
          <div className="btn-group" role="group">
            <button
              className={`btn ${filtro === 'todos' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFiltro('todos')}
            >
              Todos ({estatisticas?.total_emails || 0})
            </button>
            <button
              className={`btn ${filtro === 'corrigidos' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFiltro('corrigidos')}
            >
              Corrigidos ({estatisticas?.total_correcoes || 0})
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Emails */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">📧 Emails no Banco de Dados</h5>
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Carregando...</span>
                  </div>
                </div>
              ) : emails.length === 0 ? (
                <p className="text-center text-muted py-4">Nenhum email encontrado</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th style={{ width: '5%' }}>ID</th>
                        <th style={{ width: '40%' }}>Texto</th>
                        <th style={{ width: '12%' }}>Categoria Original</th>
                        <th style={{ width: '12%' }}>Categoria Corrigida</th>
                        <th style={{ width: '13%' }}>Data</th>
                        <th style={{ width: '8%' }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emails.map((email) => (
                        <tr key={email.id}>
                          <td>{email.id}</td>
                          <td>
                            <small>{email.texto.substring(0, 100)}...</small>
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                email.categoria_original === 'Produtivo'
                                  ? 'bg-success'
                                  : 'bg-warning'
                              }`}
                            >
                              {email.categoria_original}
                            </span>
                          </td>
                          <td>
                            {email.categoria_corrigida ? (
                              <span
                                className={`badge ${
                                  email.categoria_corrigida === 'Produtivo'
                                    ? 'bg-success'
                                    : 'bg-warning'
                                }`}
                              >
                                {email.categoria_corrigida}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td>
                            <small>{new Date(email.data_criacao).toLocaleString()}</small>
                          </td>
                          <td>
                            {!email.categoria_corrigida && (
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => {
                                  setEmailSelecionado(email);
                                  setCategoriaCorrecao('');
                                  setObservacoes('');
                                }}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Correção */}
      {emailSelecionado && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setEmailSelecionado(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">✏️ Corrigir Classificação</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEmailSelecionado(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-bold">Texto do Email:</label>
                  <p className="border p-2 rounded bg-light">
                    <small>{emailSelecionado.texto}</small>
                  </p>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Categoria Original:</label>
                  <p>
                    <span
                      className={`badge ${
                        emailSelecionado.categoria_original === 'Produtivo'
                          ? 'bg-success'
                          : 'bg-warning'
                      }`}
                    >
                      {emailSelecionado.categoria_original}
                    </span>
                  </p>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Categoria Correta:</label>
                  <select
                    className="form-select"
                    value={categoriaCorrecao}
                    onChange={(e) => setCategoriaCorrecao(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    <option value="Produtivo">Produtivo</option>
                    <option value="Improdutivo">Improdutivo</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Observações (opcional):</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Ex: Email claramente solicita informação..."
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEmailSelecionado(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => corrigirEmail(emailSelecionado.id)}
                  disabled={!categoriaCorrecao}
                >
                  Salvar Correção
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GerenciamentoTreinamento;
