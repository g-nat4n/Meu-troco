import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import AppLogo from "../components/AppLogo";
import { emailValido, mensagemErroApi } from "../utils/authErrors";
import "./Login.css";
import "./AuthShared.css";

function RecuperarSenha() {

    const [email, setEmail] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleRecuperar(event: FormEvent) {

        event.preventDefault();

        setErro("");
        setSucesso("");

        if (!emailValido(email)) {
            setErro("E-mail inválido");
            return;
        }

        setCarregando(true);

        try {

            await api.post("/auth/recuperar-senha", {
                email: email.trim()
            });

            setSucesso("Enviamos um e-mail com o link para redefinir sua senha.");

        } catch (error) {

            console.error(error);

            setErro(mensagemErroApi(error, "Não foi possível enviar o e-mail de recuperação."));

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
                            Recuperar senha
                        </h1>

                        <p>
                            Informe seu e-mail para receber o link de recuperação.
                        </p>

                    </div>

                    <form onSubmit={handleRecuperar}>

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

                        {erro && (
                            <div className="login-error">
                                {erro}
                            </div>
                        )}

                        {sucesso && (
                            <div className="registro-success">
                                {sucesso}
                            </div>
                        )}

                        <button
                            className="login-button"
                            type="submit"
                            disabled={carregando}
                        >

                            {carregando
                                ? "Enviando..."
                                : "Enviar e-mail"
                            }

                            {!carregando && (
                                <span>→</span>
                            )}

                        </button>

                    </form>

                    <div className="register-text">

                        <Link to="/">
                            Voltar para o login
                        </Link>

                    </div>

                </div>

            </section>

        </main>
    );
}

export default RecuperarSenha;
