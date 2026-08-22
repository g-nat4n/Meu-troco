import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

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

interface GraficoMensal {
  mes: string;
  mesCompleto: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

interface CategoriaGrafico {
  nome: string;
  valor: number;
}

/* =====================================================
   CORES DOS GRÁFICOS
===================================================== */

const CORES_PIZZA = [
  "#70c7ff",
  "#7dd3a5",
  "#f58b8b",
  "#f5c68b",
  "#b8a7ff",
  "#70e0d0",
  "#ff9f9f",
  "#8fa8ff",
];

/* =====================================================
   COMPONENTE
===================================================== */

function Dashboard() {
   const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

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
        "http://localhost:8080/api/transacoes",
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
      paga:
        formData.tipo === "ENTRADA"
          ? true
          : formData.paga,
    };

    const isEditing =
      editingId !== null;

    const url = isEditing
      ? `http://localhost:8080/api/transacoes/${editingId}`
      : "http://localhost:8080/api/transacoes";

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
    if (
      !transacao.id ||
      transacao.tipo === "ENTRADA"
    ) {
      return;
    }

    const novoStatus =
      !transacao.paga;

    try {
      const response = await fetch(
        `http://localhost:8080/api/transacoes/${transacao.id}/paga`,
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            paga: novoStatus,
          }),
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
          `http://localhost:8080/api/transacoes/${id}`,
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

  /* =====================================================
     RECEITAS
  ===================================================== */

  const receitas = transacoes
    .filter(
      (t) =>
        t.tipo === "ENTRADA" &&
        t.valor
    )
    .reduce(
      (acc, t) =>
        acc + Number(t.valor),
      0
    );

  /* =====================================================
     DESPESAS PAGAS
  ===================================================== */

  const despesas = transacoes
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

  /* =====================================================
     SALDO
  ===================================================== */

  const saldo =
    receitas - despesas;

  /* =====================================================
     GRÁFICO DOS ÚLTIMOS 6 MESES
  ===================================================== */

  const gerarGraficoMensal =
    (): GraficoMensal[] => {
      const hoje = new Date();

      const meses: GraficoMensal[] =
        [];

      const nomesMeses = [
        "Jan",
        "Fev",
        "Mar",
        "Abr",
        "Mai",
        "Jun",
        "Jul",
        "Ago",
        "Set",
        "Out",
        "Nov",
        "Dez",
      ];

      const nomesMesesCompletos = [
        "Janeiro",
        "Fevereiro",
        "Março",
        "Abril",
        "Maio",
        "Junho",
        "Julho",
        "Agosto",
        "Setembro",
        "Outubro",
        "Novembro",
        "Dezembro",
      ];

      for (
        let i = 5;
        i >= 0;
        i--
      ) {
        const data = new Date(
          hoje.getFullYear(),
          hoje.getMonth() - i,
          1
        );

        const ano =
          data.getFullYear();

        const mes =
          data.getMonth();

        let entradas = 0;
        let saidas = 0;

        transacoes.forEach(
          (transacao) => {
            if (!transacao.data)
              return;

            const dataTransacao =
              new Date(
                transacao.data
              );

            const mesmoMes =
              dataTransacao.getFullYear() ===
                ano &&
              dataTransacao.getMonth() ===
                mes;

            if (!mesmoMes)
              return;

            if (
              transacao.tipo ===
              "ENTRADA"
            ) {
              entradas += Number(
                transacao.valor
              );
            }

            if (
              transacao.tipo ===
                "SAIDA" &&
              transacao.paga === true
            ) {
              saidas += Number(
                transacao.valor
              );
            }
          }
        );

        meses.push({
          mes: nomesMeses[mes],

          mesCompleto:
            nomesMesesCompletos[
              mes
            ],

          entradas,

          saidas,

          saldo:
            entradas - saidas,
        });
      }

      return meses;
    };

  const dadosGrafico =
    gerarGraficoMensal();

  /* =====================================================
     GRÁFICO DE CATEGORIAS
  ===================================================== */

  const gerarGraficoCategorias =
    (): CategoriaGrafico[] => {
      const categorias: Record<
        string,
        number
      > = {};

      transacoes
        .filter(
          (t) =>
            t.tipo === "SAIDA" &&
            t.paga === true
        )
        .forEach((t) => {
          const categoria =
            t.categoria?.trim() ||
            "Outros";

          if (!categorias[categoria]) {
            categorias[categoria] = 0;
          }

          categorias[categoria] +=
            Number(t.valor);
        });

      return Object.entries(
        categorias
      )
        .map(
          ([nome, valor]) => ({
            nome,
            valor,
          })
        )
        .sort(
          (a, b) =>
            b.valor - a.valor
        )
        .slice(0, 8);
    };

  const dadosCategorias =
    gerarGraficoCategorias();

  /* =====================================================
     FORMATAÇÃO DE MOEDA
  ===================================================== */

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
     PORCENTAGEM DA PIZZA
  ===================================================== */

  const renderCustomizedLabel =
    ({
      cx,
      cy,
      midAngle,
      innerRadius,
      outerRadius,
      percent,
    }: any) => {
      if (percent < 0.05) {
        return null;
      }

      const RADIAN =
        Math.PI / 180;

      const radius =
        innerRadius +
        (outerRadius -
          innerRadius) *
          0.65;

      const x =
        cx +
        radius *
          Math.cos(
            -midAngle * RADIAN
          );

      const y =
        cy +
        radius *
          Math.sin(
            -midAngle * RADIAN
          );

      return (
        <text
          x={x}
          y={y}
          fill="#ffffff"
          textAnchor={
            x > cx
              ? "start"
              : "end"
          }
          dominantBaseline="central"
          fontSize={11}
          fontWeight={700}
        >
          {`${Math.round(
            percent * 100
          )}%`}
        </text>
      );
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

          <div className="dashboard-logo">
            $
          </div>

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
            window.location.href = "/chatbot";
          }}
        >
          <span>🤖</span>
          Chatbot
        </button>

        <button
          onClick={() => {
            setIsMenuOpen(false);
            alert("Teste 1");
          }}
        >
          <span>🧪</span>
          Teste 1
        </button>

        <button
          onClick={() => {
            setIsMenuOpen(false);
            alert("Teste 2");
          }}
        >
          <span>🧪</span>
          Teste 2
        </button>

      </div>
    )}

  </div>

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

        <div className="dashboard-welcome">

          <div>

            <span className="dashboard-overline">
              VISÃO GERAL
            </span>

            <h1>
              Olá, seja bem-vindo! 👋
            </h1>

            <p>
              Acompanhe suas finanças
              de forma simples.
            </p>

          </div>

        </div>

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
              Saldo disponível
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
              Entradas totais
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

        </div>

        {/* =================================================
            GRÁFICOS
        ================================================= */}

        <section className="charts-section">

          {/* =================================================
              GRÁFICO DE BARRAS
          ================================================= */}

          <div className="dashboard-panel chart-panel">

            <div className="panel-header">

              <div>

                <h2>
                  Entradas x Saídas
                </h2>

                <p>
                  Comparativo dos últimos
                  6 meses
                </p>

              </div>

            </div>

            <div className="chart-content">

              <div className="chart-top-info">

                <div className="chart-info-item">
                  <span className="chart-dot chart-income"></span>

                  <span>
                    Entradas
                  </span>
                </div>

                <div className="chart-info-item">
                  <span className="chart-dot chart-expense"></span>

                  <span>
                    Saídas pagas
                  </span>
                </div>

              </div>

              <ResponsiveContainer
                width="100%"
                height={300}
              >

                <BarChart
                  data={
                    dadosGrafico
                  }

                  margin={{
                    top: 15,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}

                  barGap={12}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1d2a34"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="mes"
                    stroke="#687681"
                    tick={{
                      fill: "#7d8a94",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#687681"
                    tick={{
                      fill: "#7d8a94",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(
                      value
                    ) =>
                      `R$ ${value}`
                    }
                  />

                  {/* IMPORTANTE:
                      NÃO existe Tooltip aqui.
                      Assim não aparecem números
                      flutuando no mouse.
                  */}

                  <Bar
                    dataKey="entradas"
                    name="Entradas"
                    fill="#7dd3a5"
                    radius={[
                      5,
                      5,
                      0,
                      0,
                    ]}
                    maxBarSize={32}
                  />

                  <Bar
                    dataKey="saidas"
                    name="Saídas"
                    fill="#f58b8b"
                    radius={[
                      5,
                      5,
                      0,
                      0,
                    ]}
                    maxBarSize={32}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* =================================================
              GRÁFICO DE PIZZA
          ================================================= */}

          <div className="dashboard-panel pie-panel">

            <div className="panel-header">

              <div>

                <h2>
                  Despesas por categoria
                </h2>

                <p>
                  Distribuição das despesas
                  pagas
                </p>

              </div>

            </div>

            {dadosCategorias.length ===
            0 ? (

              <div className="chart-empty">

                <div className="chart-empty-icon">
                  $
                </div>

                <p>
                  Ainda não existem
                  despesas pagas.
                </p>

              </div>

            ) : (

              <div className="pie-chart-wrapper">

                <ResponsiveContainer
                  width="100%"
                  height={280}
                >

                  <PieChart>

                    <Pie
                      data={
                        dadosCategorias
                      }
                      dataKey="valor"
                      nameKey="nome"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={3}
                      labelLine={false}
                      label={
                        renderCustomizedLabel
                      }
                    >

                      {dadosCategorias.map(
                        (
                          _entry,
                          index
                        ) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              CORES_PIZZA[
                                index %
                                  CORES_PIZZA.length
                              ]
                            }
                          />
                        )
                      )}

                    </Pie>

                  </PieChart>

                </ResponsiveContainer>

                <div className="pie-legend">

                  {dadosCategorias.map(
                    (
                      categoria,
                      index
                    ) => (

                      <div
                        className="pie-legend-item"
                        key={
                          categoria.nome
                        }
                      >

                        <div className="pie-legend-name">

                          <span
                            className="pie-color"
                            style={{
                              background:
                                CORES_PIZZA[
                                  index %
                                    CORES_PIZZA.length
                                ],
                            }}
                          />

                          <span>
                            {
                              categoria.nome
                            }
                          </span>

                        </div>

                        <strong>
                          {formatCurrency(
                            categoria.valor
                          )}
                        </strong>

                      </div>

                    )
                  )}

                </div>

              </div>

            )}

          </div>

        </section>

        {/* =================================================
            GRÁFICO DE LINHAS
        ================================================= */}

        <section className="dashboard-panel line-panel">

          <div className="panel-header">

            <div>

              <h2>
                Evolução financeira
              </h2>

              <p>
                Acompanhamento das entradas
                e saídas ao longo dos meses
              </p>

            </div>

          </div>

          <div className="line-chart-content">

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <LineChart
                data={dadosGrafico}
                margin={{
                  top: 15,
                  right: 20,
                  left: 0,
                  bottom: 5,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1d2a34"
                  vertical={false}
                />

                <XAxis
                  dataKey="mes"
                  stroke="#687681"
                  tick={{
                    fill: "#7d8a94",
                    fontSize: 12,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  stroke="#687681"
                  tick={{
                    fill: "#7d8a94",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(
                    value
                  ) =>
                    `R$ ${value}`
                  }
                />

                <Legend
                  verticalAlign="top"
                  align="right"
                  height={35}
                />

                <Line
                  type="monotone"
                  dataKey="entradas"
                  name="Entradas"
                  stroke="#7dd3a5"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                  }}
                  activeDot={false}
                />

               <Line
  type="monotone"
  dataKey="entradas"
  name="Entradas"
  stroke="#7dd3a5"
  strokeWidth={3}
  dot={{
    r: 4,
  }}
  activeDot={false}
/>

<Line
  type="monotone"
  dataKey="saidas"
  name="Saídas"
  stroke="#f58b8b"
  strokeWidth={3}
  dot={{
    r: 4,
  }}
  activeDot={false}
/>

<Line
  type="monotone"
  dataKey="saldo"
  name="Saldo do mês"
  stroke="#70c7ff"
  strokeWidth={3}
  dot={{
    r: 4,
  }}
  activeDot={false}
/>

              </LineChart>

            </ResponsiveContainer>

          </div>

        </section>

        {/* =================================================
            ÁREA PRINCIPAL
        ================================================= */}

        <div className="dashboard-grid">

          {/* =================================================
              MOVIMENTAÇÕES
          ================================================= */}

          <section className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h2>
                  Movimentações recentes
                </h2>

                <p>
                  Seus últimos lançamentos
                </p>

              </div>

              <button
                className="panel-action"
                onClick={() =>
                  handleOpenModal()
                }
              >
                + Adicionar
              </button>

            </div>

            {loading ? (

              <div className="empty-state">

                <p>
                  Carregando...
                </p>

              </div>

            ) : transacoes.length ===
              0 ? (

              <div className="empty-state">

                <div className="empty-icon">
                  $
                </div>

                <h3>
                  Nenhuma movimentação
                </h3>

                <p>
                  Suas receitas e despesas
                  aparecerão aqui.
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

                {transacoes.map(
                  (t, idx) => (

                    <div
                      key={
                        t.id || idx
                      }
                      className="transaction-item"
                    >

                      <div className="transaction-info">

                        <div className="transaction-title-row">

                          <strong>
                            {t.descricao}
                          </strong>

                          {t.tipo ===
                          "ENTRADA" ? (

                            <span className="status-badge status-paga">
                              Recebido
                            </span>

                          ) : (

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
                                className={`status-badge ${
                                  t.paga
                                    ? "status-paga"
                                    : "status-pendente"
                                }`}
                              >
                                {t.paga
                                  ? "Pago"
                                  : "Pendente"}
                              </span>

                            </label>

                          )}

                        </div>

                        <small>

                          {t.categoria ||
                            "Sem categoria"}

                          {" • "}

                          {new Date(
                            t.data
                          ).toLocaleDateString(
                            "pt-BR"
                          )}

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
                  Visão geral das suas
                  movimentações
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
                  Data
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

              {formData.tipo ===
                "SAIDA" && (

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
                      Já foi pago?
                    </span>

                  </label>

                </div>

              )}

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