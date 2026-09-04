import axios from "axios";

export function emailValido(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function mensagemErroApi(error: unknown, fallback: string): string {
    if (!axios.isAxiosError(error)) {
        return fallback;
    }

    const data = error.response?.data as {
        erro?: string;
        erros?: Record<string, string>;
    } | undefined;

    if (data?.erro) {
        return data.erro;
    }

    if (data?.erros?.email) {
        return data.erros.email;
    }

    if (data?.erros) {
        return Object.values(data.erros).join(" ");
    }

    return fallback;
}
