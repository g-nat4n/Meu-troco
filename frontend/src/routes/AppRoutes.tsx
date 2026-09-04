import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Login from "../pages/Login";
import Registro from "../pages/Registro";
import RecuperarSenha from "../pages/RecuperarSenha";
import RedefinirSenha from "../pages/RedefinirSenha";
import Dashboard from "../pages/Dashboard";
import ChatBot from "../pages/ChatBot";
import Perfil from "../pages/Perfil";
import Progresso from "../pages/Progresso";
import ProtectedRoute from "./ProtectedRoute";
import { PerfilProvider } from "../context/PerfilContext";
import AppBackground from "../components/AppBackground";

function AppRoutes() {

    return (
        <BrowserRouter>
            <PerfilProvider>
                <AppBackground />

                <Routes>

                    <Route
                        path="/"
                        element={<Login />}
                    />

                    <Route
                        path="/registro"
                        element={<Registro />}
                    />

                    <Route
                        path="/recuperar-senha"
                        element={<RecuperarSenha />}
                    />

                    <Route
                        path="/redefinir-senha"
                        element={<RedefinirSenha />}
                    />

                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/chatbot"
                            element={<ChatBot />}
                        />

                        <Route
                            path="/perfil"
                            element={<Perfil />}
                        />

                        <Route
                            path="/progresso"
                            element={<Progresso />}
                        />

                    </Route>

                </Routes>
            </PerfilProvider>
        </BrowserRouter>
    );
}

export default AppRoutes;
