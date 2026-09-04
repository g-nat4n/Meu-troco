import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import type { ReactNode } from "react";
import api from "../services/api";

export interface Perfil {
    nome: string;
    email: string;
    fotoPerfil: string | null;
    wallpaper: string | null;
    fotoUrl?: string | null;
    wallpaperUrl?: string | null;
}

interface PerfilContextValue {
    perfil: Perfil | null;
    fotoUrl: string | null;
    wallpaperUrl: string | null;
    carregando: boolean;
    recarregar: () => Promise<void>;
    atualizarPerfil: (perfil: Perfil) => void;
}

const STORAGE_KEY = "perfil";

const PerfilContext = createContext<PerfilContextValue | undefined>(undefined);

function lerCache(): Perfil | null {
    try {
        const salvo = localStorage.getItem(STORAGE_KEY);
        return salvo ? JSON.parse(salvo) as Perfil : null;
    } catch {
        return null;
    }
}

export function PerfilProvider({ children }: { children: ReactNode }) {
    const [perfil, setPerfil] = useState<Perfil | null>(() => lerCache());
    const [carregando, setCarregando] = useState(false);

    const atualizarPerfil = useCallback((proximo: Perfil) => {
        setPerfil(proximo);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(proximo));
    }, []);

    const recarregar = useCallback(async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setPerfil(null);
            localStorage.removeItem(STORAGE_KEY);
            return;
        }

        setCarregando(true);

        try {
            const response = await api.get<Perfil>("/auth/me");
            atualizarPerfil(response.data);
        } catch {
            if (!lerCache()) {
                setPerfil(null);
            }
        } finally {
            setCarregando(false);
        }
    }, [atualizarPerfil]);

    useEffect(() => {
        recarregar();
    }, [recarregar]);

    const value = useMemo(
        () => ({
            perfil,
            fotoUrl: perfil?.fotoUrl ?? null,
            wallpaperUrl: perfil?.wallpaperUrl ?? null,
            carregando,
            recarregar,
            atualizarPerfil,
        }),
        [perfil, carregando, recarregar, atualizarPerfil]
    );

    return (
        <PerfilContext.Provider value={value}>
            {children}
        </PerfilContext.Provider>
    );
}

export function usePerfil() {
    const context = useContext(PerfilContext);

    if (!context) {
        throw new Error("usePerfil deve ser usado dentro de PerfilProvider");
    }

    return context;
}
