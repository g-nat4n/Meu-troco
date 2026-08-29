import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import "./Chatbot.css";
import api from "../services/api";

interface Mensagem {
    id: number;
    texto: string;
    remetente: "usuario" | "bot";
    horario: string;
}

function Chatbot() {

    const [mensagem, setMensagem] = useState("");
    const [carregando, setCarregando] = useState(false);

    const [mensagens, setMensagens] = useState<Mensagem[]>([
        {
            id: 1,
            texto:
                "Olá! 👋 Sou o assistente do MeuTroco. Posso ajudar você a entender seus gastos, organizar suas finanças e tirar dúvidas financeiras.",
            remetente: "bot",
            horario: obterHorario(),
        },
    ]);

    const mensagensEndRef = useRef<HTMLDivElement | null>(null);


    /* =====================================
       HORÁRIO
    ===================================== */

    function obterHorario() {

        return new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
        });

    }


    /* =====================================
       ROLAR PARA A ÚLTIMA MENSAGEM
    ===================================== */

    useEffect(() => {

        mensagensEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });

    }, [mensagens, carregando]);


    /* =====================================
       ENVIAR MENSAGEM
    ===================================== */

    const enviarMensagem = async () => {

        if (!mensagem.trim() || carregando) {
            return;
        }

        const mensagemEnviada = mensagem.trim();


        /* -----------------------------
           MENSAGEM DO USUÁRIO
        ----------------------------- */

        const novaMensagem: Mensagem = {

            id: Date.now(),

            texto: mensagemEnviada,

            remetente: "usuario",

            horario: obterHorario(),

        };


        setMensagens((prev) => [
            ...prev,
            novaMensagem,
        ]);


        setMensagem("");

        setCarregando(true);


        /* -----------------------------
           ENVIA PARA O BACKEND
        ----------------------------- */

        try {

            const response = await api.post(
                "/api/chatbot",
                {
                    mensagem: mensagemEnviada,
                }
            );


            /* -----------------------------
               RESPOSTA DO CHATBOT
            ----------------------------- */

            const respostaTexto =
                response.data?.resposta ||
                response.data?.message ||
                response.data?.texto ||
                "Não consegui entender sua pergunta.";


            const resposta: Mensagem = {

                id: Date.now() + 1,

                texto: respostaTexto,

                remetente: "bot",

                horario: obterHorario(),

            };


            setMensagens((prev) => [
                ...prev,
                resposta,
            ]);

        } catch (error: any) {

            console.error(
                "ERRO COMPLETO:",
                error
            );


            console.error(
                "Status:",
                error.response?.status
            );


            console.error(
                "Resposta do servidor:",
                error.response?.data
            );


            const respostaErro: Mensagem = {

                id: Date.now() + 1,

                texto:
                    `Erro ${
                        error.response?.status ||
                        "desconhecido"
                    }: ${
                        error.response?.data?.message ||
                        "Não foi possível comunicar com o servidor."
                    }`,

                remetente: "bot",

                horario: obterHorario(),

            };


            setMensagens((prev) => [
                ...prev,
                respostaErro,
            ]);

        } finally {

            setCarregando(false);

        }

    };


    /* =====================================
       ENTER
    ===================================== */

    const handleKeyDown = (
        e: KeyboardEvent<HTMLInputElement>
    ) => {

        if (e.key === "Enter") {

            e.preventDefault();

            enviarMensagem();

        }

    };


    /* =====================================
       VOLTAR
    ===================================== */

    const voltarDashboard = () => {

        window.location.href = "/dashboard";

    };


    /* =====================================
       RENDER
    ===================================== */

    return (

        <main className="chatbot-page">


            {/* =====================================
                HEADER
            ===================================== */}

            <header className="chatbot-header">

                <div className="chatbot-brand">

                    <div className="chatbot-logo">
                        $
                    </div>


                    <div className="chatbot-brand-name">

                        Meu<span>Troco</span>

                    </div>

                </div>


                <button
                    className="chatbot-back-button"
                    onClick={voltarDashboard}
                >
                    ← Voltar
                </button>

            </header>


            {/* =====================================
                CONTEÚDO
            ===================================== */}

            <section className="chatbot-container">


                {/* =====================================
                    TÍTULO
                ===================================== */}

                <div className="chatbot-title">

                    <div className="chatbot-avatar">
                        🤖
                    </div>


                    <div>

                        <span>
                            ASSISTENTE FINANCEIRO
                        </span>


                        <h1>
                            MeuTroco Chatbot
                        </h1>


                        <p>
                            Tire dúvidas e organize
                            melhor suas finanças.
                        </p>

                    </div>

                </div>


                {/* =====================================
                    CHAT
                ===================================== */}

                <div className="chatbot-box">


                    {/* STATUS */}

                    <div className="chatbot-status">

                        <div className="status-indicator"></div>

                        <span>
                            Assistente online
                        </span>

                    </div>


                    {/* =====================================
                        MENSAGENS
                    ===================================== */}

                    <div className="chatbot-messages">

                        {mensagens.map((msg) => (

                            <div
                                key={msg.id}
                                className={`chat-message ${
                                    msg.remetente === "usuario"
                                        ? "user-message"
                                        : "bot-message"
                                }`}
                            >


                                {/* AVATAR BOT */}

                                {msg.remetente === "bot" && (

                                    <div className="message-avatar">
                                        🤖
                                    </div>

                                )}


                                {/* CONTEÚDO */}

                                <div className="message-content">

                                    <div className="message-bubble">

                                        {msg.texto}

                                    </div>


                                    <span className="message-time">

                                        {msg.horario}

                                    </span>

                                </div>

                            </div>

                        ))}


                        {/* =====================================
                            DIGITANDO
                        ===================================== */}

                        {carregando && (

                            <div className="chat-message bot-message">

                                <div className="message-avatar">
                                    🤖
                                </div>


                                <div className="message-bubble typing">

                                    <span></span>
                                    <span></span>
                                    <span></span>

                                </div>

                            </div>

                        )}


                        <div ref={mensagensEndRef} />

                    </div>


                    {/* =====================================
                        INPUT
                    ===================================== */}

                    <div className="chatbot-input-area">


                        <input
                            type="text"
                            placeholder="Digite sua mensagem..."
                            value={mensagem}
                            onChange={(e) =>
                                setMensagem(e.target.value)
                            }
                            onKeyDown={handleKeyDown}
                            disabled={carregando}
                        />


                        <button
                            onClick={enviarMensagem}
                            disabled={
                                !mensagem.trim() ||
                                carregando
                            }
                            title="Enviar mensagem"
                        >
                            ➤
                        </button>

                    </div>

                </div>

            </section>

        </main>

    );

}


export default Chatbot;