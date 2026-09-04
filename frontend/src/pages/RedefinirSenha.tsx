import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import AppLogo from "../components/AppLogo";
import PasswordField from "../components/PasswordField";
import { mensagemErroApi } from "../utils/authErrors";
import "./Login.css";
import "./AuthShared.css";

function RedefinirSenha() {

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") ?? "";

    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleRedefinir(event: FormEvent) {

        event.preventDefault();

        setErro("");
        setSucesso("");

        if (!token) {
            setErro("Link de recuperação inválido.");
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

            await api.post("/auth/redefinir-senha", {
                token,
                senha
            });

            setSucesso("Senha redefinida com sucesso!");

            setTimeout(() => {
                navigate("/");
            }, 1500);

        } catch (error) {

            console.error(error);

            setErro(mensagemErroApi(error, "Não foi possível redefinir a senha."));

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
                            Nova senha
                        </h1>

                        <p>
                            Escolha uma nova senha para a sua conta.
                        </p>

                    </div>

                    <form onSubmit={handleRedefinir}>

                        <PasswordField
                            id="senha"
                            label="Nova senha"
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
                                ? "Salvando..."
                                : "Redefinir senha"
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

export default RedefinirSenha;
