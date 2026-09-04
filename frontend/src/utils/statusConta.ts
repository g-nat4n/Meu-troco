export type StatusConta = "paga" | "pendente" | "vencida";

interface TransacaoStatus {
    paga: boolean;
    data: string;
    tipo?: "ENTRADA" | "SAIDA";
}

export function statusConta(transacao: TransacaoStatus): StatusConta {
    if (transacao.paga) {
        return "paga";
    }

    const [ano, mes, dia] = transacao.data.slice(0, 10).split("-").map(Number);
    const vencimento = new Date(ano, mes - 1, dia);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    return vencimento < hoje ? "vencida" : "pendente";
}

export function rotuloStatus(transacao: TransacaoStatus): string {
    const status = statusConta(transacao);

    if (status === "paga") {
        return transacao.tipo === "ENTRADA" ? "Recebida" : "Paga";
    }

    if (status === "vencida") {
        return "Vencida";
    }

    return "Pendente";
}

export function classeStatus(transacao: TransacaoStatus): string {
    return `status-${statusConta(transacao)}`;
}
