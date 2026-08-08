
import "./Dashboard.css";

function Dashboard() {

    function handleLogout() {

        localStorage.removeItem("token");

        window.location.href = "/";
    }

    return (
        <main className="dashboard-page">

            {/* =====================================
                HEADER
            ===================================== */}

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

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Sair
                    </button>

                </div>

            </header>


            {/* =====================================
                CONTEÚDO
            ===================================== */}

            <section className="dashboard-content">

                {/* SAUDAÇÃO */}

                <div className="dashboard-welcome">

                    <div>

                        <span className="dashboard-overline">
                            VISÃO GERAL
                        </span>

                        <h1>
                            Olá, seja bem-vindo! 👋
                        </h1>

                        <p>
                            Acompanhe suas finanças de forma simples.
                        </p>

                    </div>

                </div>


                {/* =====================================
                    CARDS FINANCEIROS
                ===================================== */}

                <div className="finance-cards">

                    {/* SALDO */}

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
                            R$ 0,00
                        </strong>

                        <small>
                            Saldo disponível
                        </small>

                    </div>


                    {/* RECEITAS */}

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
                            R$ 0,00
                        </strong>

                        <small>
                            Entradas deste mês
                        </small>

                    </div>


                    {/* DESPESAS */}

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
                            R$ 0,00
                        </strong>

                        <small>
                            Saídas deste mês
                        </small>

                    </div>

                </div>


                {/* =====================================
                    ÁREA PRINCIPAL
                ===================================== */}

                <div className="dashboard-grid">

                    {/* MOVIMENTAÇÕES */}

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

                            <button className="panel-action">
                                + Adicionar
                            </button>

                        </div>


                        {/* ESTADO VAZIO */}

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

                            <button className="empty-button">
                                Adicionar movimentação
                            </button>

                        </div>

                    </section>


                    {/* RESUMO */}

                    <section className="dashboard-panel summary-panel">

                        <div className="panel-header">

                            <div>
                                <h2>
                                    Resumo
                                </h2>

                                <p>
                                    Este mês
                                </p>
                            </div>

                        </div>


                        <div className="summary-item">

                            <div className="summary-label">

                                <span className="summary-dot income-dot">
                                </span>

                                <span>
                                    Receitas
                                </span>

                            </div>

                            <strong>
                                R$ 0,00
                            </strong>

                        </div>


                        <div className="summary-item">

                            <div className="summary-label">

                                <span className="summary-dot expense-dot">
                                </span>

                                <span>
                                    Despesas
                                </span>

                            </div>

                            <strong>
                                R$ 0,00
                            </strong>

                        </div>


                        <div className="summary-total">

                            <span>
                                Resultado
                            </span>

                            <strong>
                                R$ 0,00
                            </strong>

                        </div>

                    </section>

                </div>

            </section>

        </main>
    );
}

export default Dashboard;

