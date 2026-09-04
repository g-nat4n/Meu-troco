import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import AppLogo from "../components/AppLogo";
import PasswordField from "../components/PasswordField";
import { emailValido, mensagemErroApi } from "../utils/authErrors";
import { usePerfil } from "../context/PerfilContext";
import "./Login.css";
import "./AuthShared.css";

function Login() {

    const navigate = useNavigate();
    const { atualizarPerfil } = usePerfil();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleLogin(event: FormEvent) {

        event.preventDefault();

        setErro("");

        if (!emailValido(email)) {
            setErro("E-mail inválido");
            return;
        }

        setCarregando(true);

        try {

            const response = await api.post("/auth/login", {
                email: email.trim(),
                senha: senha
            });

            const token = response.data.token;

            localStorage.setItem("token", token);

            if (response.data.perfil) {
                atualizarPerfil(response.data.perfil);
            }

            navigate("/dashboard");

        } catch (error) {

            console.error(error);

            setErro(mensagemErroApi(error, "E-mail ou senha inválidos."));

        } finally {

            setCarregando(false);
        }
    }

    return (
        <main className="login-page">

            <section className="login-container">

                <div className="login-box">

                    <div className="login-logo">

                        <AppLogo size={48} />

                        <div className="logo-name">
                            Meu<span>Troco</span>
                        </div>

                    </div>

                    <div className="login-header">

                        <h1>
                            Bem-vindo de volta!
                        </h1>

                        <p>
                            Entre na sua conta para continuar.
                        </p>

                    </div>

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

                        <PasswordField
                            id="senha"
                            label="Senha"
                            value={senha}
                            onChange={setSenha}
                            placeholder="Digite sua senha"
                            extraLabel={
                                <Link to="/recuperar-senha">
                                    Esqueceu a senha?
                                </Link>
                            }
                        />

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

                    <div className="register-text">

                        <span>
                            Ainda não possui uma conta?
                        </span>

                        <Link to="/registro">
                            Criar minha conta
                        </Link>

                    </div>

                    <p className="security-text">
                        🔒 Seus dados estão protegidos
                    </p>

                </div>

            </section>

        </main>
    );
}

export default Login;
