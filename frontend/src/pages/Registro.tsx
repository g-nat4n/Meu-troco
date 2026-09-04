import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import AppLogo from "../components/AppLogo";
import PasswordField from "../components/PasswordField";
import { emailValido, mensagemErroApi } from "../utils/authErrors";
import "./Registro.css";
import "./AuthShared.css";

function Registro() {

    const navigate = useNavigate();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleRegistro(event: FormEvent) {

        event.preventDefault();

        setErro("");
        setSucesso("");

        if (!emailValido(email)) {
            setErro("E-mail inválido");
            return;
        }

        if (senha.length < 6) {
            setErro("A senha deve ter no mínimo 6 caracteres");
            return;
        }

        if (senha !== confirmarSenha) {
            setErro("As senhas não coincidem");
            return;
        }

        setCarregando(true);

        try {

            await api.post("/auth/registro", {
                nome: nome.trim(),
                email: email.trim(),
                senha
            });

            setSucesso("Conta criada com sucesso!");

            setTimeout(() => {
                navigate("/");
            }, 1500);

        } catch (error) {

            console.error(error);

            setErro(mensagemErroApi(error, "Não foi possível criar a conta."));

        } finally {

            setCarregando(false);
        }
    }

    return (
        <main className="registro-page">

            <section className="registro-container">

                <div className="registro-box">

                    <div className="registro-logo">

                        <AppLogo size={48} />

                        <div className="logo-name">
                            Meu<span>Troco</span>
                        </div>

                    </div>

                    <div className="registro-header">

                        <h1>
                            Crie sua conta
                        </h1>

                        <p>
                            Comece a organizar suas finanças.
                        </p>

                    </div>

                    <form onSubmit={handleRegistro}>

                        <div className="input-group">

                            <label htmlFor="nome">
                                Nome
                            </label>

                            <input
                                id="nome"
                                type="text"
                                value={nome}
                                onChange={(event) =>
                                    setNome(event.target.value)
                                }
                                placeholder="Seu nome"
                                required
                            />

                        </div>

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
                            placeholder="Mínimo 6 caracteres"
                            minLength={6}
                        />

                        <PasswordField
                            id="confirmar-senha"
                            label="Confirmar senha"
                            value={confirmarSenha}
                            onChange={setConfirmarSenha}
                            placeholder="Repita a senha"
                            minLength={6}
                        />

                        {erro && (
                            <div className="registro-error">
                                {erro}
                            </div>
                        )}

                        {sucesso && (
                            <div className="registro-success">
                                {sucesso}
                            </div>
                        )}

                        <button
                            className="registro-button"
                            type="submit"
                            disabled={carregando}
                        >

                            {carregando
                                ? "Criando..."
                                : "Criar conta"
                            }

                            {!carregando && (
                                <span>→</span>
                            )}

                        </button>

                    </form>

                    <div className="login-text">

                        <span>
                            Já possui uma conta?
                        </span>

                        <Link to="/">
                            Fazer login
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

export default Registro;
