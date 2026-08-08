import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import "./Dashboard.css";

// Interface para tipar a transação
interface Transacao {
    id?: number;
    descricao: string;
    valor: number;
    tipo: "ENTRADA" | "SAIDA";
    categoria: string;
    data: string;
}

function Dashboard() {
    const [transacoes, setTransacoes] = useState<Transacao[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const [formData, setFormData] = useState({
        descricao: "",
        valor: "",
        tipo: "ENTRADA",
        categoria: "",
        data: new Date().toISOString().split("T")[0]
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
                    "Authorization": `Bearer ${token}`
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

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmitTransacao = async (e: FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:8080/api/transacoes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    valor: parseFloat(formData.valor)
                })
            });

            if (response.ok) {
                setIsModalOpen(false);
                setFormData({
                    descricao: "",
                    valor: "",
                    tipo: "ENTRADA",
                    categoria: "",
                    data: new Date().toISOString().split("T")[0]
                });
                carregarTransacoes();
            } else {
                alert("Erro ao cadastrar movimentação.");
            }
        } catch (error) {
            console.error("Erro no envio:", error);
        }
    };

    // Cálculos sem erros de tipagem
    const receitas = transacoes
        .filter((t) => t.tipo === "ENTRADA")
        .reduce((acc, t) => acc + Number(t.valor), 0);

    const despesas = transacoes
        .filter((t) => t.tipo === "SAIDA")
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
                        <small>Entradas do período</small>
                    </div>

                    <div className="finance-card">
                        <div className="finance-card-top">
                            <span>Despesas</span>
                            <div className="finance-icon expense-icon">↓</div>
                        </div>
                        <strong>{formatCurrency(despesas)}</strong>
                        <small>Saídas do período</small>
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
                            <button className="panel-action" onClick={() => setIsModalOpen(true)}>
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
                                <button className="empty-button" onClick={() => setIsModalOpen(true)}>
                                    Adicionar movimentação
                                </button>
                            </div>
                        ) : (
                            <div className="transactions-list">
                                {transacoes.map((t, idx) => (
                                    <div key={t.id || idx} className="transaction-item">
                                        <div className="transaction-info">
                                            <strong>{t.descricao}</strong>
                                            <small>{t.categoria} • {new Date(t.data).toLocaleDateString("pt-BR")}</small>
                                        </div>
                                        <div className={`transaction-amount ${t.tipo === "ENTRADA" ? "income" : "expense"}`}>
                                            {t.tipo === "ENTRADA" ? "+" : "-"} {formatCurrency(t.valor)}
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
                                <span>Despesas</span>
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

            {/* MODAL */}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Nova Movimentação</h2>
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
                                <select name="tipo" value={formData.tipo} onChange={handleInputChange}>
                                    <option value="ENTRADA">Entrada</option>
                                    <option value="SAIDA">Saida</option>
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

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-save">
                                    Salvar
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