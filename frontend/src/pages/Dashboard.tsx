import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import AppLogo from "../components/AppLogo";
import { usePerfil } from "../context/PerfilContext";
import { classeStatus, rotuloStatus, statusConta } from "../utils/statusConta";

import { chaveMes, rotuloMes } from "../utils/financas";

import "./Dashboard.css";
import "./Perfil.css";

interface Transacao {
  id?: number;
  descricao: string;
  valor: number;
  tipo: "ENTRADA" | "SAIDA";
  categoria: string;
  data: string;
  paga: boolean;
}

/* =====================================================
   COMPONENTE
===================================================== */

function Dashboard() {
  const navigate = useNavigate();
  const { perfil, fotoUrl } = usePerfil();
   const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const hoje = new Date();
  const mesAtual = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
  const [mesFiltro, setMesFiltro] = useState(mesAtual);

  const [formData, setFormData] = useState({
    descricao: "",
    valor: "",
    tipo: "ENTRADA" as "ENTRADA" | "SAIDA",
    categoria: "",
    data: new Date().toISOString().split("T")[0],
    paga: false,
  });

  const token = localStorage.getItem("token");

  /* =====================================================
     CARREGAR TRANSAÇÕES
  ===================================================== */

  useEffect(() => {
    carregarTransacoes();
  }, []);

  const carregarTransacoes = async () => {
    try {
      const response = await fetch(
        "/api/transacoes",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data: Transacao[] = await response.json();

        setTransacoes(data);
      } else if (
        response.status === 401 ||
        response.status === 403
      ) {
        handleLogout();
      }
    } catch (error) {
      console.error(
        "Erro ao buscar transações:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     LOGOUT
  ===================================================== */

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("perfil");

    window.location.href = "/";
  }

  /* =====================================================
     MODAL
  ===================================================== */

  const handleOpenModal = (
    transacao?: Transacao
  ) => {
    if (transacao && transacao.id) {
      setEditingId(transacao.id);

      setFormData({
        descricao: transacao.descricao,
        valor: String(transacao.valor),
        tipo: transacao.tipo,
        categoria: transacao.categoria || "",
        data: transacao.data.split("T")[0],
        paga: transacao.paga,
      });
    } else {
      setEditingId(null);

      setFormData({
        descricao: "",
        valor: "",
        tipo: "ENTRADA",
        categoria: "",
        data: new Date()
          .toISOString()
          .split("T")[0],
        paga: false,
      });
    }

    setIsModalOpen(true);
  };

  /* =====================================================
     INPUTS
  ===================================================== */

  const handleInputChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const {
      name,
      value,
      type,
    } = e.target;

    if (type === "checkbox") {
      const { checked } =
        e.target as HTMLInputElement;

      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,

        ...(name === "tipo" &&
        value === "ENTRADA"
          ? { paga: true }
          : {}),
      }));
    }
  };

  /* =====================================================
     SALVAR / EDITAR
  ===================================================== */

  const handleSubmitTransacao = async (
    e: FormEvent
  ) => {
    e.preventDefault();

    const payload = {
      ...formData,
      valor: parseFloat(formData.valor),
      paga: formData.paga,
    };

    const isEditing =
      editingId !== null;

    const url = isEditing
      ? `/api/transacoes/${editingId}`
      : "/api/transacoes";

    const method = isEditing
      ? "PUT"
      : "POST";

    try {
      const response = await fetch(url, {
        method,

        headers: {
          "Content-Type":
            "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setIsModalOpen(false);

        carregarTransacoes();
      } else {
        alert(
          `Erro ao ${
            isEditing
              ? "atualizar"
              : "cadastrar"
          } movimentação.`
        );
      }
    } catch (error) {
      console.error(
        "Erro no envio:",
        error
      );
    }
  };

  /* =====================================================
     MARCAR COMO PAGA
  ===================================================== */

  const toggleStatusPaga = async (
    transacao: Transacao
  ) => {
    if (!transacao.id) {
      return;
    }

    const novoStatus =
      !transacao.paga;

    try {
      const response = await fetch(
        `/api/transacoes/${transacao.id}/paga?status=${novoStatus}`,
        {
          method: "PATCH",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setTransacoes((prev) =>
          prev.map((t) =>
            t.id === transacao.id
              ? {
                  ...t,
                  paga: novoStatus,
                }
              : t
          )
        );
      } else {
        alert(
          "Erro ao atualizar status da transação."
        );
      }
    } catch (error) {
      console.error(
        "Erro ao alterar status:",
        error
      );
    }
  };

  /* =====================================================
     EXCLUIR
  ===================================================== */

  const handleExcluirTransacao = async (
    id?: number
  ) => {
    if (!id) return;

    if (
      confirm(
        "Tem certeza que deseja excluir esta transação?"
      )
    ) {
      try {
        const response = await fetch(
          `/api/transacoes/${id}`,
          {
            method: "DELETE",

            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          setTransacoes((prev) =>
            prev.filter(
              (t) => t.id !== id
            )
          );
        } else {
          alert(
            "Erro ao excluir transação."
          );
        }
      } catch (error) {
        console.error(
          "Erro ao excluir transação:",
          error
        );
      }
    }
  };

  const mesesDisponiveis = Array.from(
    new Set([
      mesAtual,
      ...transacoes.map((t) => chaveMes(t.data)),
      ...Array.from({ length: 11 }, (_, i) => {
        const data = new Date(hoje.getFullYear(), hoje.getMonth() - (i + 1), 1);
        return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
      }),
    ])
  ).sort((a, b) => b.localeCompare(a));

  const transacoesDoMes = transacoes
    .filter((t) => chaveMes(t.data) === mesFiltro)
    .sort((a, b) => b.data.localeCompare(a.data));

  /* =====================================================
     RECEITAS
  ===================================================== */

  const receitas = transacoesDoMes
    .filter(
      (t) =>
        t.tipo === "ENTRADA" &&
        t.valor &&
        t.paga
    )
    .reduce(
      (acc, t) =>
        acc + Number(t.valor),
      0
    );

  /* =====================================================
     DESPESAS PAGAS
  ===================================================== */

  const despesas = transacoesDoMes
    .filter(
      (t) =>
        t.tipo === "SAIDA" &&
        t.valor &&
        t.paga
    )
    .reduce(
      (acc, t) =>
        acc + Number(t.valor),
      0
    );

  const vencidas = transacoesDoMes
    .filter(
      (t) =>
        t.valor &&
        statusConta(t) === "vencida"
    )
    .reduce(
      (acc, t) =>
        acc + Number(t.valor),
      0
    );

  /* =====================================================
     SALDO
  ===================================================== */

  const saldo =
    receitas - despesas;

  const formatCurrency = (
    val: number
  ) => {
    return new Intl.NumberFormat(
      "pt-BR",
      {
        style: "currency",
        currency: "BRL",
      }
    ).format(val || 0);
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <main className="dashboard-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="dashboard-header">

        <div className="dashboard-brand">

          <AppLogo size={38} />

          <div className="dashboard-brand-name">
            Meu<span>Troco</span>
          </div>

        </div>

<div className="dashboard-header-actions">

  <div className="header-menu">

    <button
      className="header-menu-button"
      onClick={() =>
        setIsMenuOpen(!isMenuOpen)
      }
    >
      <span className="menu-icon">☰</span>
      Menu
      <span className="menu-arrow">
        {isMenuOpen ? "▲" : "▼"}
      </span>
    </button>

    {isMenuOpen && (
      <div className="header-dropdown">

        <button
          onClick={() => {
            setIsMenuOpen(false);
            window.location.href = "/dashboard";
          }}
        >
          <span>⌂</span>
          Início
        </button>

        <button
          onClick={() => {
            setIsMenuOpen(false);
            navigate("/progresso");
          }}
        >
          <span>📈</span>
          Progresso
        </button>

        <button
          onClick={() => {
            setIsMenuOpen(false);
            window.location.href = "/chatbot";
          }}
        >
          <span>🤖</span>
          Chatbot
        </button>

        <button
          onClick={() => {
            setIsMenuOpen(false);
            navigate("/perfil");
          }}
        >
          <span>👤</span>
          Perfil
        </button>

      </div>
    )}

  </div>

  <button
    className="header-profile"
    type="button"
    onClick={() => navigate("/perfil")}
    aria-label="Abrir perfil"
  >
    {fotoUrl ? (
      <img src={fotoUrl} alt="" />
    ) : (
      <span>{(perfil?.nome || "U").trim().charAt(0).toUpperCase()}</span>
    )}
  </button>

  <button
    className="logout-button"
    onClick={handleLogout}
  >
    Sair
  </button>

</div>

      </header>

      {/* =================================================
          CONTEÚDO
      ================================================= */}

      <section className="dashboard-content">

        {/* =================================================
            BOAS VINDAS
        ================================================= */}

        {perfil && (
          <div className="dashboard-welcome">
            <button
              type="button"
              className="dashboard-user-chip"
              onClick={() => navigate("/perfil")}
            >
              <span className="header-profile">
                {fotoUrl ? (
                  <img src={fotoUrl} alt="" />
                ) : (
                  <span>
                    {perfil.nome.trim().charAt(0).toUpperCase()}
                  </span>
                )}
              </span>
              <span>
                <strong>{perfil.nome}</strong>
                <small>{perfil.email}</small>
              </span>
            </button>
          </div>
        )}

        {/* =================================================
            CARDS
        ================================================= */}

        <div className="finance-cards">

          <div className="finance-card balance-card">

            <div className="finance-card-top">

              <span>
                Saldo atual
              </span>

              <div className="finance-icon">
                $
              </div>

            </div>

            <strong>
              {formatCurrency(saldo)}
            </strong>

            <small>
              Saldo de {rotuloMes(mesFiltro)}
            </small>

          </div>

          <div className="finance-card">

            <div className="finance-card-top">

              <span>
                Receitas
              </span>

              <div className="finance-icon income-icon">
                ↑
              </div>

            </div>

            <strong>
              {formatCurrency(
                receitas
              )}
            </strong>

            <small>
              Entradas recebidas
            </small>

          </div>

          <div className="finance-card">

            <div className="finance-card-top">

              <span>
                Despesas
              </span>

              <div className="finance-icon expense-icon">
                ↓
              </div>

            </div>

            <strong>
              {formatCurrency(
                despesas
              )}
            </strong>

            <small>
              Saídas pagas
            </small>

          </div>

          <div className="finance-card overdue-card">

            <div className="finance-card-top">

              <span>
                Vencidas
              </span>

              <div className="finance-icon overdue-icon">
                !
              </div>

            </div>

            <strong>
              {formatCurrency(
                vencidas
              )}
            </strong>

            <small>
              Contas após o vencimento
            </small>

          </div>

        </div>


        {/* =================================================
            ÁREA PRINCIPAL
        ================================================= */}

        <div className="dashboard-grid">

          {/* =================================================
              MOVIMENTAÇÕES
          ================================================= */}

          <section className="dashboard-panel movements-panel">

            <div className="panel-header movements-header">

              <div>

                <h2>
                  Movimentações
                </h2>

                <p>
                  Entradas e saídas de {rotuloMes(mesFiltro)}
                </p>

              </div>

              <div className="month-filter-actions">
                <label className="month-filter">
                  <span>Mês</span>
                  <select
                    value={mesFiltro}
                    onChange={(event) => setMesFiltro(event.target.value)}
                  >
                    {mesesDisponiveis.map((mes) => (
                      <option key={mes} value={mes}>
                        {rotuloMes(mes)}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  className="add-movement-button"
                  onClick={() =>
                    handleOpenModal()
                  }
                >
                  + Adicionar
                </button>
              </div>

            </div>

            {loading ? (

              <div className="empty-state">

                <p>
                  Carregando...
                </p>

              </div>

            ) : transacoesDoMes.length ===
              0 ? (

              <div className="empty-state">

                <div className="empty-icon">
                  $
                </div>

                <h3>
                  Nenhuma movimentação
                </h3>

                <p>
                  Não há lançamentos em {rotuloMes(mesFiltro)}.
                </p>

                <button
                  className="empty-button"
                  onClick={() =>
                    handleOpenModal()
                  }
                >
                  Adicionar movimentação
                </button>

              </div>

            ) : (

              <div className="transactions-list">

                {transacoesDoMes.map(
                  (t, idx) => (

                    <div
                      key={
                        t.id || idx
                      }
                      className={`transaction-item ${
                        t.tipo === "ENTRADA"
                          ? "transaction-income"
                          : "transaction-expense"
                      }`}
                    >

                      <div
                        className={`transaction-icon ${
                          t.tipo === "ENTRADA"
                            ? "income"
                            : "expense"
                        }`}
                      >
                        {t.tipo === "ENTRADA" ? "↑" : "↓"}
                      </div>

                      <div className="transaction-info">

                        <div className="transaction-title-row">

                          <strong>
                            {t.descricao}
                          </strong>

                          <label className="checkbox-paid-container">

                              <input
                                type="checkbox"
                                checked={
                                  t.paga
                                }
                                onChange={() =>
                                  toggleStatusPaga(
                                    t
                                  )
                                }
                              />

                              <span
                                className={`status-badge ${classeStatus(t)}`}
                              >
                                {rotuloStatus(t)}
                              </span>

                            </label>

                        </div>

                        <small>

                          <span>{t.categoria || "Sem categoria"}</span>
                          <span>
                            {t.data.slice(0, 10).split("-").reverse().join("/")}
                          </span>

                        </small>

                      </div>

                      <div className="transaction-right">

                        <div
                          className={`transaction-amount ${
                            t.tipo ===
                            "ENTRADA"
                              ? "income"
                              : "expense"
                          }`}
                        >
                          {t.tipo ===
                          "ENTRADA"
                            ? "+"
                            : "-"}{" "}
                          {formatCurrency(
                            t.valor
                          )}
                        </div>

                        <div className="action-buttons">

                          <button
                            type="button"
                            className="icon-btn edit-btn"
                            onClick={() =>
                              handleOpenModal(
                                t
                              )
                            }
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

                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />

                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />

                            </svg>

                          </button>

                          <button
                            type="button"
                            className="icon-btn delete-btn"
                            onClick={() =>
                              handleExcluirTransacao(
                                t.id
                              )
                            }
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

                              <polyline points="3 6 5 6 21 6" />

                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />

                            </svg>

                          </button>

                        </div>

                      </div>

                    </div>

                  )
                )}

              </div>

            )}

          </section>

          {/* =================================================
              RESUMO
          ================================================= */}

          <section className="dashboard-panel summary-panel">

            <div className="panel-header">

              <div>

                <h2>
                  Resumo
                </h2>

                <p>
                  {rotuloMes(mesFiltro)}
                </p>

              </div>

            </div>

            <div className="summary-item">

              <div className="summary-label">

                <span className="summary-dot income-dot"></span>

                <span>
                  Receitas
                </span>

              </div>

              <strong>
                {formatCurrency(
                  receitas
                )}
              </strong>

            </div>

            <div className="summary-item">

              <div className="summary-label">

                <span className="summary-dot expense-dot"></span>

                <span>
                  Despesas pagas
                </span>

              </div>

              <strong>
                {formatCurrency(
                  despesas
                )}
              </strong>

            </div>

            <div className="summary-item">

              <div className="summary-label">

                <span className="summary-dot overdue-dot"></span>

                <span>
                  Vencidas
                </span>

              </div>

              <strong>
                {formatCurrency(
                  vencidas
                )}
              </strong>

            </div>

            <div className="summary-total">

              <span>
                Resultado
              </span>

              <strong>
                {formatCurrency(
                  saldo
                )}
              </strong>

            </div>

          </section>

        </div>

      </section>

      {/* =====================================================
          MODAL
      ===================================================== */}

      {isModalOpen && (

        <div className="modal-overlay">

          <div className="modal-content">

            <h2>
              {editingId
                ? "Editar Movimentação"
                : "Nova Movimentação"}
            </h2>

            <form
              onSubmit={
                handleSubmitTransacao
              }
            >

              <div className="form-group">

                <label>
                  Descrição
                </label>

                <input
                  type="text"
                  name="descricao"
                  required
                  value={
                    formData.descricao
                  }
                  onChange={
                    handleInputChange
                  }
                />

              </div>

              <div className="form-group">

                <label>
                  Valor (R$)
                </label>

                <input
                  type="number"
                  step="0.01"
                  name="valor"
                  required
                  value={
                    formData.valor
                  }
                  onChange={
                    handleInputChange
                  }
                />

              </div>

              <div className="form-group">

                <label>
                  Tipo
                </label>

                <select
                  name="tipo"
                  value={
                    formData.tipo
                  }
                  onChange={
                    handleInputChange
                  }
                >

                  <option value="ENTRADA">
                    Entrada
                  </option>

                  <option value="SAIDA">
                    Saída
                  </option>

                </select>

              </div>

              <div className="form-group">

                <label>
                  Categoria
                </label>

                <input
                  type="text"
                  name="categoria"
                  placeholder="Ex: Alimentação, Salário..."
                  value={
                    formData.categoria
                  }
                  onChange={
                    handleInputChange
                  }
                />

              </div>

              <div className="form-group">

                <label>
                  Data de vencimento
                </label>

                <input
                  type="date"
                  name="data"
                  required
                  value={
                    formData.data
                  }
                  onChange={
                    handleInputChange
                  }
                />

              </div>

              <div className="form-group checkbox-group">

                  <label className="checkbox-label">

                    <input
                      type="checkbox"
                      name="paga"
                      checked={
                        formData.paga
                      }
                      onChange={
                        handleInputChange
                      }
                    />

                    <span>
                      {formData.tipo === "ENTRADA"
                        ? "Já foi recebida?"
                        : "Já foi paga?"}
                    </span>

                  </label>

                </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() =>
                    setIsModalOpen(
                      false
                    )
                  }
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="btn-save"
                >
                  {editingId
                    ? "Atualizar"
                    : "Salvar"}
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
