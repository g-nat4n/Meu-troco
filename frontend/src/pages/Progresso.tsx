import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import AppLogo from "../components/AppLogo";
import { usePerfil } from "../context/PerfilContext";
import {
    formatarMoeda,
    gerarGraficoMensal,
    type TransacaoFinanceira,
} from "../utils/financas";
import "./Dashboard.css";
import "./Perfil.css";
import "./Progresso.css";

function Progresso() {
    const navigate = useNavigate();
    const { perfil, fotoUrl } = usePerfil();
    const [transacoes, setTransacoes] = useState<TransacaoFinanceira[]>([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const token = localStorage.getItem("token");

    useEffect(() => {
        async function carregar() {
            try {
                const response = await fetch("/api/transacoes", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    setTransacoes(await response.json());
                }
            } catch (error) {
                console.error(error);
            }
        }

        carregar();
    }, [token]);

    const dadosGrafico = gerarGraficoMensal(transacoes, 6);
    const mesAtual = dadosGrafico[dadosGrafico.length - 1];
    const mesAnterior = dadosGrafico[dadosGrafico.length - 2];
    const evolucao = (mesAtual?.saldo || 0) - (mesAnterior?.saldo || 0);
    const melhorou = evolucao > 0;

    return (
        <main className="dashboard-page">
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
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            <span className="menu-icon">☰</span>
                            Menu
                        </button>

                        {isMenuOpen && (
                            <div className="header-dropdown">
                                <button onClick={() => navigate("/dashboard")}>
                                    <span>⌂</span>
                                    Início
                                </button>
                                <button onClick={() => navigate("/progresso")}>
                                    <span>📈</span>
                                    Progresso
                                </button>
                                <button onClick={() => navigate("/chatbot")}>
                                    <span>🤖</span>
                                    Chatbot
                                </button>
                                <button onClick={() => navigate("/perfil")}>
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
                    >
                        {fotoUrl ? (
                            <img src={fotoUrl} alt="" />
                        ) : (
                            <span>
                                {(perfil?.nome || "U").trim().charAt(0).toUpperCase()}
                            </span>
                        )}
                    </button>
                </div>
            </header>

            <section className="dashboard-content">
                <div className="progresso-header">
                    <div>
                        <h1>Seu progresso</h1>
                        <p>Acompanhe se suas finanças estão melhorando mês a mês.</p>
                    </div>
                </div>

                <div className="finance-cards">
                    <div className={`finance-card ${melhorou ? "progress-up" : "progress-down"}`}>
                        <div className="finance-card-top">
                            <span>Evolução do saldo</span>
                        </div>
                        <strong>
                            {evolucao >= 0 ? "+" : ""}
                            {formatarMoeda(evolucao)}
                        </strong>
                        <small>
                            {melhorou
                                ? "Melhor que o mês anterior"
                                : evolucao === 0
                                    ? "Igual ao mês anterior"
                                    : "Pior que o mês anterior"}
                        </small>
                    </div>

                    <div className="finance-card">
                        <div className="finance-card-top">
                            <span>Saldo deste mês</span>
                        </div>
                        <strong>{formatarMoeda(mesAtual?.saldo || 0)}</strong>
                        <small>{mesAtual?.mesCompleto || "Mês atual"}</small>
                    </div>

                    <div className="finance-card">
                        <div className="finance-card-top">
                            <span>Saldo do mês passado</span>
                        </div>
                        <strong>{formatarMoeda(mesAnterior?.saldo || 0)}</strong>
                        <small>{mesAnterior?.mesCompleto || "Mês anterior"}</small>
                    </div>
                </div>

                <section className="dashboard-panel line-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Evolução mês a mês</h2>
                            <p>Se a linha do saldo sobe, suas finanças estão melhorando</p>
                        </div>
                    </div>

                    <div className="chart-content">
                        <ResponsiveContainer width="100%" height={320}>
                            <LineChart data={dadosGrafico}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1d2a34" vertical={false} />
                                <XAxis dataKey="mes" stroke="#687681" tick={{ fill: "#7d8a94", fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#687681" tick={{ fill: "#7d8a94", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `R$ ${value}`} />
                                <Tooltip
                                    formatter={(value) => formatarMoeda(Number(value || 0))}
                                    contentStyle={{
                                        background: "#101820",
                                        border: "1px solid #22303c",
                                        borderRadius: 10,
                                    }}
                                />
                                <Legend />
                                <Line type="monotone" dataKey="saldo" name="Saldo" stroke="#70c7ff" strokeWidth={3} dot={{ r: 4 }} />
                                <Line type="monotone" dataKey="entradas" name="Entradas" stroke="#7dd3a5" strokeWidth={2} />
                                <Line type="monotone" dataKey="saidas" name="Saídas" stroke="#f58b8b" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                <section className="charts-section">
                    <div className="dashboard-panel chart-panel">
                        <div className="panel-header">
                            <div>
                                <h2>Entradas x saídas</h2>
                                <p>Comparativo dos últimos 6 meses, cada um separado</p>
                            </div>
                        </div>
                        <div className="chart-content">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={dadosGrafico} barGap={10}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1d2a34" vertical={false} />
                                    <XAxis dataKey="mes" stroke="#687681" tick={{ fill: "#7d8a94", fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#687681" tick={{ fill: "#7d8a94", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `R$ ${value}`} />
                                    <Tooltip
                                        formatter={(value) => formatarMoeda(Number(value || 0))}
                                        contentStyle={{
                                            background: "#101820",
                                            border: "1px solid #22303c",
                                            borderRadius: 10,
                                        }}
                                    />
                                    <Legend />
                                    <Bar dataKey="entradas" name="Entradas" fill="#7dd3a5" radius={[5, 5, 0, 0]} maxBarSize={28} />
                                    <Bar dataKey="saidas" name="Saídas" fill="#f58b8b" radius={[5, 5, 0, 0]} maxBarSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="dashboard-panel">
                        <div className="panel-header">
                            <div>
                                <h2>Resumo mensal</h2>
                                <p>Cada mês isolado, sem misturar valores</p>
                            </div>
                        </div>
                        <div className="progresso-meses">
                            {dadosGrafico.map((mes, index) => {
                                const anterior = dadosGrafico[index - 1];
                                const diferenca = anterior ? mes.saldo - anterior.saldo : 0;

                                return (
                                    <div key={mes.chave} className="progresso-mes-card">
                                        <strong>{mes.mesCompleto}</strong>
                                        <p>
                                            Entradas: <span className="income">{formatarMoeda(mes.entradas)}</span>
                                        </p>
                                        <p>
                                            Saídas: <span className="expense">{formatarMoeda(mes.saidas)}</span>
                                        </p>
                                        <p>
                                            Saldo: <span>{formatarMoeda(mes.saldo)}</span>
                                        </p>
                                        {anterior && (
                                            <small className={diferenca >= 0 ? "income" : "expense"}>
                                                {diferenca >= 0 ? "Melhor" : "Pior"} que o mês anterior: {formatarMoeda(diferenca)}
                                            </small>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </section>
        </main>
    );
}

export default Progresso;
