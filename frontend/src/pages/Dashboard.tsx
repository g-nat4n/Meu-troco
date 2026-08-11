import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import "./Dashboard.css";

interface Transacao {
  id?: number;
  descricao: string;
  valor: number;
  tipo: "ENTRADA" | "SAIDA";
  categoria: string;
  data: string;
  paga: boolean;
}

function Dashboard() {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    descricao: "",
    valor: "",
    tipo: "ENTRADA" as "ENTRADA" | "SAIDA",
    categoria: "",
    data: new Date().toISOString().split("T")[0],
    paga: false
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    carregarTransacoes();
  }, []);

  const carregarTransacoes = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/transacoes", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data: Transacao[] = await response.json();
        setTransacoes(data);
      } else if (response.status === 401 || response.status === 403) {
        handleLogout();
      }
    } catch (error) {
      console.error("Erro ao buscar transações:", error);
    } finally {
      setLoading(false);
    }
  };

  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/";
  }

  const handleOpenModal = (transacao?: Transacao) => {
    if (transacao && transacao.id) {
      setEditingId(transacao.id);
      setFormData({
        descricao: transacao.descricao,
        valor: String(transacao.valor),
        tipo: transacao.tipo,
        categoria: transacao.categoria || "",
        data: transacao.data.split("T")[0],
        paga: transacao.paga
      });
    } else {
      setEditingId(null);
      setFormData({
        descricao: "",
        valor: "",
        tipo: "ENTRADA",
        categoria: "",
        data: new Date().toISOString().split("T")[0],
        paga: false
      });
    }
    setIsModalOpen(true);
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        ...(name === "tipo" && value === "ENTRADA" ? { paga: true } : {})
      }));
    }
  };

  const handleSubmitTransacao = async (e: FormEvent) => {
    e.preventDefault();

    const payload = {
      ...formData,
      valor: parseFloat(formData.valor),
      paga: formData.tipo === "ENTRADA" ? true : formData.paga
    };

    const isEditing = editingId !== null;
    const url = isEditing
      ? `http://localhost:8080/api/transacoes/${editingId}`
      : "http://localhost:8080/api/transacoes";
    const method = isEditing ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setIsModalOpen(false);
        carregarTransacoes();
      } else {
        alert(`Erro ao ${isEditing ? "atualizar" : "cadastrar"} movimentação.`);
      }
    } catch (error) {
      console.error("Erro no envio:", error);
    }
  };

  // Alternar o status de paga/pendente
  const toggleStatusPaga = async (transacao: Transacao) => {
    if (!transacao.id || transacao.tipo === "ENTRADA") return;

    const novoStatus = !transacao.paga;

    try {
      const response = await fetch(
        `http://localhost:8080/api/transacoes/${transacao.id}/paga`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ paga: novoStatus })
        }
      );

      if (response.ok) {
        setTransacoes((prev) =>
          prev.map((t) =>
            t.id === transacao.id ? { ...t, paga: novoStatus } : t
          )
        );
      } else {
        alert("Erro ao atualizar status da transação.");
      }
    } catch (error) {
      console.error("Erro ao alterar status:", error);
    }
  };

  // Excluir transação
  const handleExcluirTransacao = async (id?: number) => {
    if (!id) return;

    if (confirm("Tem certeza que deseja excluir esta transação?")) {
      try {
        const response = await fetch(
          `http://localhost:8080/api/transacoes/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.ok) {
          setTransacoes((prev) => prev.filter((t) => t.id !== id));
        } else {
          alert("Erro ao excluir transação.");
        }
      } catch (error) {
        console.error("Erro ao excluir transação:", error);
      }
    }
  };

  // Receitas (Todas as entradas)
  const receitas = transacoes
    .filter((t) => t.tipo === "ENTRADA" && t.valor)
    .reduce((acc, t) => acc + Number(t.valor), 0);

  // Despesas (Apenas Saídas MARCADAS COMO PAGAS descontam do saldo)
  const despesas = transacoes
    .filter((t) => t.tipo === "SAIDA" && t.valor && t.paga)
    .reduce((acc, t) => acc + Number(t.valor), 0);

  const saldo = receitas - despesas;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(val || 0);
  };

  return (
    <main className="dashboard-page">
      {/* HEADER */}
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <div className="dashboard-logo">$</div>
          <div className="dashboard-brand-name">
            Meu<span>Troco</span>
          </div>
        </div>

        <div className="dashboard-header-actions">
          <button className="logout-button" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </header>

      {/* CONTEÚDO */}
      <section className="dashboard-content">
        <div className="dashboard-welcome">
          <div>
            <span className="dashboard-overline">VISÃO GERAL</span>
            <h1>Olá, seja bem-vindo! 👋</h1>
            <p>Acompanhe suas finanças de forma simples.</p>
          </div>
        </div>

        {/* CARDS FINANCEIROS */}
        <div className="finance-cards">
          <div className="finance-card balance-card">
            <div className="finance-card-top">
              <span>Saldo atual</span>
              <div className="finance-icon">$</div>
            </div>
            <strong>{formatCurrency(saldo)}</strong>
            <small>Saldo disponível</small>
          </div>

          <div className="finance-card">
            <div className="finance-card-top">
              <span>Receitas</span>
              <div className="finance-icon income-icon">↑</div>
            </div>
            <strong>{formatCurrency(receitas)}</strong>
            <small>Entradas totais</small>
          </div>

          <div className="finance-card">
            <div className="finance-card-top">
              <span>Despesas</span>
              <div className="finance-icon expense-icon">↓</div>
            </div>
            <strong>{formatCurrency(despesas)}</strong>
            <small>Saídas pagas</small>
          </div>
        </div>

        {/* ÁREA PRINCIPAL */}
        <div className="dashboard-grid">
          {/* MOVIMENTAÇÕES */}
          <section className="dashboard-panel">
            <div className="panel-header">
              <div>
                <h2>Movimentações recentes</h2>
                <p>Seus últimos lançamentos</p>
              </div>
              <button
                className="panel-action"
                onClick={() => handleOpenModal()}
              >
                + Adicionar
              </button>
            </div>

            {loading ? (
              <div className="empty-state">
                <p>Carregando...</p>
              </div>
            ) : transacoes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">$</div>
                <h3>Nenhuma movimentação</h3>
                <p>Suas receitas e despesas aparecerão aqui.</p>
                <button
                  className="empty-button"
                  onClick={() => handleOpenModal()}
                >
                  Adicionar movimentação
                </button>
              </div>
            ) : (
              <div className="transactions-list">
                {transacoes.map((t, idx) => (
                  <div key={t.id || idx} className="transaction-item">
                    <div className="transaction-info">
                      <div className="transaction-title-row">
                        <strong>{t.descricao}</strong>

                        {/* Se for ENTRADA: 'Recebido' fixo */}
                        {t.tipo === "ENTRADA" ? (
                          <span className="status-badge status-paga">
                            Recebido
                          </span>
                        ) : (
                          /* Se for SAÍDA: Checkbox interativo para marcar como Pago e descontar do saldo */
                          <label className="checkbox-paid-container">
                            <input
                              type="checkbox"
                              checked={t.paga}
                              onChange={() => toggleStatusPaga(t)}
                            />
                            <span
                              className={`status-badge ${
                                t.paga ? "status-paga" : "status-pendente"
                              }`}
                            >
                              {t.paga ? "Pago" : "Pendente"}
                            </span>
                          </label>
                        )}
                      </div>
                      <small>
                        {t.categoria} •{" "}
                        {new Date(t.data).toLocaleDateString("pt-BR")}
                      </small>
                    </div>

                    <div className="transaction-right">
                      <div
                        className={`transaction-amount ${
                          t.tipo === "ENTRADA" ? "income" : "expense"
                        }`}
                      >
                        {t.tipo === "ENTRADA" ? "+" : "-"} {formatCurrency(t.valor)}
                      </div>

                      {/* BOTÕES DE AÇÃO (EDITAR E EXCLUIR) */}
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="icon-btn edit-btn"
                          onClick={() => handleOpenModal(t)}
                          title="Editar transação"
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>

                        <button
                          type="button"
                          className="icon-btn delete-btn"
                          onClick={() => handleExcluirTransacao(t.id)}
                          title="Excluir transação"
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* RESUMO */}
          <section className="dashboard-panel summary-panel">
            <div className="panel-header">
              <div>
                <h2>Resumo</h2>
                <p>Geral</p>
              </div>
            </div>

            <div className="summary-item">
              <div className="summary-label">
                <span className="summary-dot income-dot"></span>
                <span>Receitas</span>
              </div>
              <strong>{formatCurrency(receitas)}</strong>
            </div>

            <div className="summary-item">
              <div className="summary-label">
                <span className="summary-dot expense-dot"></span>
                <span>Despesas Pagas</span>
              </div>
              <strong>{formatCurrency(despesas)}</strong>
            </div>

            <div className="summary-total">
              <span>Resultado</span>
              <strong>{formatCurrency(saldo)}</strong>
            </div>
          </section>
        </div>
      </section>

      {/* MODAL (CRIAÇÃO / EDIÇÃO) */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{editingId ? "Editar Movimentação" : "Nova Movimentação"}</h2>
            <form onSubmit={handleSubmitTransacao}>
              <div className="form-group">
                <label>Descrição</label>
                <input
                  type="text"
                  name="descricao"
                  required
                  value={formData.descricao}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  name="valor"
                  required
                  value={formData.valor}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Tipo</label>
                <select
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleInputChange}
                >
                  <option value="ENTRADA">Entrada</option>
                  <option value="SAIDA">Saída</option>
                </select>
              </div>

              <div className="form-group">
                <label>Categoria</label>
                <input
                  type="text"
                  name="categoria"
                  placeholder="Ex: Alimentação, Salário..."
                  value={formData.categoria}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Data</label>
                <input
                  type="date"
                  name="data"
                  required
                  value={formData.data}
                  onChange={handleInputChange}
                />
              </div>

              {formData.tipo === "SAIDA" && (
                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="paga"
                      checked={formData.paga}
                      onChange={handleInputChange}
                    />
                    <span>Já foi pago?</span>
                  </label>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-save">
                  {editingId ? "Atualizar" : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default Dashboard;