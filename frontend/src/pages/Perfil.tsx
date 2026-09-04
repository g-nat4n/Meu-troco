import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AppLogo from "../components/AppLogo";
import PasswordField from "../components/PasswordField";
import { usePerfil } from "../context/PerfilContext";
import { emailValido, mensagemErroApi } from "../utils/authErrors";
import "./Login.css";
import "./Dashboard.css";
import "./AuthShared.css";
import "./Perfil.css";

function Perfil() {
    const navigate = useNavigate();
    const { perfil, fotoUrl, wallpaperUrl, atualizarPerfil } = usePerfil();

    const [editando, setEditando] = useState(false);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);
    const [enviandoFoto, setEnviandoFoto] = useState(false);
    const [enviandoWallpaper, setEnviandoWallpaper] = useState(false);

    useEffect(() => {
        if (!perfil) {
            return;
        }

        setNome(perfil.nome);
        setEmail(perfil.email);
    }, [perfil]);

    function aplicarPerfil(proximo: typeof perfil) {
        if (!proximo) {
            return;
        }

        atualizarPerfil(proximo);
        setNome(proximo.nome);
        setEmail(proximo.email);
    }

    function cancelarEdicao() {
        setEditando(false);
        setErro("");
        setSucesso("");
        setSenhaAtual("");
        setNovaSenha("");
        setConfirmarSenha("");

        if (perfil) {
            setNome(perfil.nome);
            setEmail(perfil.email);
        }
    }

    async function handleSalvar(event: FormEvent) {
        event.preventDefault();
        setErro("");
        setSucesso("");

        if (!emailValido(email)) {
            setErro("E-mail inválido");
            return;
        }

        if (novaSenha) {
            if (novaSenha.length < 6) {
                setErro("A senha deve ter no mínimo 6 caracteres");
                return;
            }

            if (novaSenha !== confirmarSenha) {
                setErro("As senhas não coincidem");
                return;
            }

            if (!senhaAtual) {
                setErro("Informe a senha atual para definir uma nova senha.");
                return;
            }
        }

        setCarregando(true);

        try {
            const response = await api.put("/auth/perfil", {
                nome: nome.trim(),
                email: email.trim(),
                senhaAtual: senhaAtual || null,
                novaSenha: novaSenha || null,
            });

            if (response.data.token) {
                localStorage.setItem("token", response.data.token);
            }

            aplicarPerfil(response.data);
            setSenhaAtual("");
            setNovaSenha("");
            setConfirmarSenha("");
            setEditando(false);
            setSucesso("Perfil atualizado com sucesso.");
        } catch (error) {
            setErro(mensagemErroApi(error, "Não foi possível atualizar o perfil."));
        } finally {
            setCarregando(false);
        }
    }

    async function enviarArquivo(
        endpoint: string,
        arquivo: File,
        setEnviando: (valor: boolean) => void
    ) {
        const token = localStorage.getItem("token");
        setErro("");
        setSucesso("");
        setEnviando(true);

        const formData = new FormData();
        formData.append("arquivo", arquivo);

        try {
            const response = await fetch(`/api${endpoint}`, {
                method: "POST",
                headers: token
                    ? { Authorization: `Bearer ${token}` }
                    : undefined,
                body: formData,
            });

            if (!response.ok) {
                throw new Error("upload");
            }

            aplicarPerfil(await response.json());
            setSucesso("Imagem atualizada.");
        } catch (error) {
            setErro(mensagemErroApi(error, "Não foi possível enviar a imagem."));
        } finally {
            setEnviando(false);
        }
    }

    function handleFoto(event: ChangeEvent<HTMLInputElement>) {
        const arquivo = event.target.files?.[0];
        event.target.value = "";

        if (arquivo) {
            enviarArquivo("/auth/foto", arquivo, setEnviandoFoto);
        }
    }

    function handleWallpaper(event: ChangeEvent<HTMLInputElement>) {
        const arquivo = event.target.files?.[0];
        event.target.value = "";

        if (arquivo) {
            enviarArquivo("/auth/wallpaper", arquivo, setEnviandoWallpaper);
        }
    }

    async function restaurarVideo() {
        setErro("");
        setSucesso("");
        setEnviandoWallpaper(true);

        try {
            const response = await api.delete("/auth/wallpaper");
            aplicarPerfil(response.data);
            setSucesso("Fundo padrão restaurado.");
        } catch (error) {
            setErro(mensagemErroApi(error, "Não foi possível restaurar o fundo."));
        } finally {
            setEnviandoWallpaper(false);
        }
    }

    const iniciais = (perfil?.nome || "U").trim().charAt(0).toUpperCase();

    return (
        <main className="perfil-page">
            <header className="dashboard-header">
                <div className="dashboard-brand">
                    <AppLogo size={38} />
                    <div className="dashboard-brand-name">
                        Meu<span>Troco</span>
                    </div>
                </div>

                <button
                    className="logout-button"
                    type="button"
                    onClick={() => navigate("/dashboard")}
                >
                    Voltar
                </button>
            </header>

            <section className="perfil-content">
                <div className="perfil-card">
                    <div className="perfil-header">
                        <div>
                            <h1>Meu perfil</h1>
                            <p>Seus dados ficam aqui. Só edite se quiser alterar algo.</p>
                        </div>

                        {!editando && (
                            <button
                                type="button"
                                className="perfil-edit-button"
                                onClick={() => {
                                    setErro("");
                                    setSucesso("");
                                    setEditando(true);
                                }}
                            >
                                Editar
                            </button>
                        )}
                    </div>

                    <div className="perfil-media">
                        <div className="perfil-foto">
                            {fotoUrl ? (
                                <img src={fotoUrl} alt="Foto de perfil" />
                            ) : (
                                <span>{iniciais}</span>
                            )}
                        </div>

                        <div>
                            <strong>{perfil?.nome || "Carregando..."}</strong>
                            <p>{perfil?.email || ""}</p>
                            {editando && (
                                <label className="perfil-link-upload">
                                    {enviandoFoto ? "Enviando foto..." : "Trocar foto de perfil"}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFoto}
                                        hidden
                                    />
                                </label>
                            )}
                        </div>
                    </div>

                    {!editando ? (
                        <div className="perfil-dados">
                            <div className="perfil-dado">
                                <span>Nome</span>
                                <strong>{perfil?.nome || "-"}</strong>
                            </div>
                            <div className="perfil-dado">
                                <span>E-mail</span>
                                <strong>{perfil?.email || "-"}</strong>
                            </div>
                            <div className="perfil-dado">
                                <span>Fundo</span>
                                <strong>{wallpaperUrl ? "Wallpaper personalizado" : "Vídeo padrão"}</strong>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSalvar}>
                            <div className="input-group">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    id="nome"
                                    type="text"
                                    value={nome}
                                    onChange={(event) => setNome(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="email">E-mail</label>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                />
                            </div>

                            <PasswordField
                                id="senha-atual"
                                label="Senha atual"
                                value={senhaAtual}
                                onChange={setSenhaAtual}
                                placeholder="Necessária só para trocar a senha"
                                required={false}
                            />

                            <PasswordField
                                id="nova-senha"
                                label="Nova senha"
                                value={novaSenha}
                                onChange={setNovaSenha}
                                placeholder="Mínimo 6 caracteres"
                                required={false}
                            />

                            <PasswordField
                                id="confirmar-senha"
                                label="Confirmar nova senha"
                                value={confirmarSenha}
                                onChange={setConfirmarSenha}
                                placeholder="Repita a nova senha"
                                required={false}
                            />

                            <div className="perfil-wallpaper">
                                <div>
                                    <strong>Wallpaper de fundo</strong>
                                    <p>Troque o vídeo padrão por uma imagem sua, ou volte ao vídeo.</p>
                                </div>

                                <div
                                    className="perfil-wallpaper-preview"
                                    style={wallpaperUrl ? { backgroundImage: `url("${wallpaperUrl}")` } : undefined}
                                >
                                    {!wallpaperUrl && <span>Vídeo padrão</span>}
                                </div>

                                <div className="perfil-wallpaper-actions">
                                    <label className="perfil-upload-button">
                                        {enviandoWallpaper ? "Enviando..." : "Enviar wallpaper"}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleWallpaper}
                                            hidden
                                            disabled={enviandoWallpaper}
                                        />
                                    </label>

                                    {wallpaperUrl && (
                                        <button
                                            type="button"
                                            className="perfil-reset-button"
                                            onClick={restaurarVideo}
                                            disabled={enviandoWallpaper}
                                        >
                                            Usar vídeo padrão
                                        </button>
                                    )}
                                </div>
                            </div>

                            {erro && <div className="login-error">{erro}</div>}
                            {sucesso && <div className="registro-success">{sucesso}</div>}

                            <div className="perfil-form-actions">
                                <button className="login-button" type="submit" disabled={carregando}>
                                    {carregando ? "Salvando..." : "Salvar alterações"}
                                </button>
                                <button
                                    className="perfil-reset-button"
                                    type="button"
                                    onClick={cancelarEdicao}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    )}

                    {!editando && sucesso && (
                        <div className="registro-success">{sucesso}</div>
                    )}
                    {!editando && erro && (
                        <div className="login-error">{erro}</div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Perfil;
