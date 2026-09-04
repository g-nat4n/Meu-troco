import { statusConta } from "./statusConta";

export interface TransacaoFinanceira {
    id?: number;
    descricao: string;
    valor: number;
    tipo: "ENTRADA" | "SAIDA";
    categoria: string;
    data: string;
    paga: boolean;
}

export interface GraficoMensal {
    mes: string;
    mesCompleto: string;
    chave: string;
    entradas: number;
    saidas: number;
    saidasPagas: number;
    vencidas: number;
    saldo: number;
}

const NOMES_CURTOS = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];

const NOMES_COMPLETOS = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export function chaveMes(data: string) {
    return data.slice(0, 7);
}

export function rotuloMes(chave: string) {
    const [ano, mes] = chave.split("-").map(Number);
    const texto = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
    });

    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function somarTipo(
    lista: TransacaoFinanceira[],
    tipo: "ENTRADA" | "SAIDA"
) {
    return lista
        .filter((item) => item.tipo === tipo)
        .reduce((acc, item) => acc + Number(item.valor), 0);
}

export function gerarGraficoMensal(
    transacoes: TransacaoFinanceira[],
    quantidade = 6
): GraficoMensal[] {
    const hoje = new Date();
    const meses: GraficoMensal[] = [];

    for (let i = quantidade - 1; i >= 0; i--) {
        const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
        const ano = data.getFullYear();
        const mes = data.getMonth();
        const chave = `${ano}-${String(mes + 1).padStart(2, "0")}`;

        let entradas = 0;
        let saidas = 0;
        let saidasPagas = 0;
        let vencidasMes = 0;

        transacoes.forEach((transacao) => {
            if (chaveMes(transacao.data) !== chave) {
                return;
            }

            const valor = Number(transacao.valor);

            if (transacao.tipo === "ENTRADA") {
                entradas += valor;
            }

            if (transacao.tipo === "SAIDA") {
                saidas += valor;
                if (transacao.paga) {
                    saidasPagas += valor;
                }
            }

            if (statusConta(transacao) === "vencida") {
                vencidasMes += valor;
            }
        });

        meses.push({
            mes: `${NOMES_CURTOS[mes]}/${String(ano).slice(2)}`,
            mesCompleto: `${NOMES_COMPLETOS[mes]} de ${ano}`,
            chave,
            entradas,
            saidas,
            saidasPagas,
            vencidas: vencidasMes,
            saldo: entradas - saidas,
        });
    }

    return meses;
}

export function formatarMoeda(valor: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(valor || 0);
}
