import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({ children }) {

    const {
        usuario,
        autenticado,
        carregando
    } = useAuth();

    if (carregando) {
        return (
            <main className="main-content">
                <p>Verificando sessão...</p>
            </main>
        );
    }

    if (!autenticado) {
        return <Navigate to="/login" replace />;
    }

    const perfisPermitidos = [
        "ADMINISTRADOR",
        "EDITOR"
    ];

    if (!perfisPermitidos.includes(usuario.perfil)) {
        return (
            <main className="main-content">
                <h2>Acesso não autorizado</h2>
                <p>Você não possui permissão para acessar esta página.</p>
            </main>
        );
    }

    return children;
}