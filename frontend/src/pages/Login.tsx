import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleLogin(event: FormEvent) {

        event.preventDefault();

        setErro("");
        setCarregando(true);

        try {

            const response = await api.post("/api/auth/login", {
                email: email,
                senha: senha
            });

            const token = response.data.token;

            localStorage.setItem("token", token);

            navigate("/dashboard");

        } catch (error) {

            console.error(error);

            setErro("E-mail ou senha inválidos.");

        } finally {

            setCarregando(false);
        }
    }

    return (
        <main className="login-page">

            <section className="login-container">

                <div className="login-box">

                    {/* LOGO */}

                    <div className="login-logo">

                        <div className="logo-icon">
                            $
                        </div>

                        <div className="logo-name">
                            Meu<span>Troco</span>
                        </div>

                    </div>


                    {/* CABEÇALHO */}

                    <div className="login-header">

                        <h1>
                            Bem-vindo de volta!
                        </h1>

                        <p>
                            Entre na sua conta para continuar.
                        </p>

                    </div>


                    {/* FORMULÁRIO */}

                    <form onSubmit={handleLogin}>

                        <div className="input-group">

                            <label htmlFor="email">
                                E-mail
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="seu@email.com"
                                required
                            />

                        </div>


                        <div className="input-group">

                            <div className="password-label">

                                <label htmlFor="senha">
                                    Senha
                                </label>

                                <a href="#">
                                    Esqueceu a senha?
                                </a>

                            </div>

                            <input
                                id="senha"
                                type="password"
                                value={senha}
                                onChange={(event) =>
                                    setSenha(event.target.value)
                                }
                                placeholder="Digite sua senha"
                                required
                            />

                        </div>


                        {erro && (
                            <div className="login-error">
                                {erro}
                            </div>
                        )}


                        <button
                            className="login-button"
                            type="submit"
                            disabled={carregando}
                        >

                            {carregando
                                ? "Entrando..."
                                : "Entrar"
                            }

                            {!carregando && (
                                <span>→</span>
                            )}

                        </button>

                    </form>


                    {/* REGISTRO */}

                    <div className="register-text">

                        <span>
                            Ainda não possui uma conta?
                        </span>

                        <Link to="/registro">
                            Criar minha conta
                        </Link>

                    </div>


                    {/* SEGURANÇA */}

                    <p className="security-text">
                        🔒 Seus dados estão protegidos
                    </p>

                </div>

            </section>

        </main>
    );
}

export default Login;