
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Registro.css";

function Registro() {

    const navigate = useNavigate();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleRegistro(event: FormEvent) {

        event.preventDefault();

        setErro("");
        setSucesso("");
        setCarregando(true);

        try {

            await api.post("/api/auth/registro", {
                nome,
                email,
                senha
            });

            setSucesso("Conta criada com sucesso!");

            setTimeout(() => {
                navigate("/");
            }, 1500);

        } catch (error) {

            console.error(error);

            setErro("Não foi possível criar a conta.");

        } finally {

            setCarregando(false);
        }
    }

    return (
        <main className="registro-page">

            <section className="registro-container">

                <div className="registro-box">

                    {/* LOGO */}

                    <div className="registro-logo">

                        <div className="logo-icon">
                            $
                        </div>

                        <div className="logo-name">
                            Meu<span>Troco</span>
                        </div>

                    </div>


                    {/* CABEÇALHO */}

                    <div className="registro-header">

                        <h1>
                            Crie sua conta
                        </h1>

                        <p>
                            Comece a organizar suas finanças.
                        </p>

                    </div>


                    {/* FORMULÁRIO */}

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


                        <div className="input-group">

                            <label htmlFor="senha">
                                Senha
                            </label>

                            <input
                                id="senha"
                                type="password"
                                value={senha}
                                onChange={(event) =>
                                    setSenha(event.target.value)
                                }
                                placeholder="Mínimo 6 caracteres"
                                minLength={6}
                                required
                            />

                        </div>


                        {/* ERRO */}

                        {erro && (
                            <div className="registro-error">
                                {erro}
                            </div>
                        )}


                        {/* SUCESSO */}

                        {sucesso && (
                            <div className="registro-success">
                                {sucesso}
                            </div>
                        )}


                        {/* BOTÃO */}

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


                    {/* LOGIN */}

                    <div className="login-text">

                        <span>
                            Já possui uma conta?
                        </span>

                        <Link to="/">
                            Fazer login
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

export default Registro;
