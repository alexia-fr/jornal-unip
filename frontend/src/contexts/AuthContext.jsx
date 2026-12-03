
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [usuario, setUsuario] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erroSessao, setErroSessao] = useState("");

    // ========================================
    // VERIFICAR SESSAO EXISTENTE
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        async function verificarSessao() {
            try {
                const resposta = await api.get(
                    "/auth/me",
                    {
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setUsuario(resposta.data.usuario);
                    setErroSessao("");
                }

            } catch (erro) {

                if (controller.signal.aborted) {
                    return;
                }

                setUsuario(null);

                if (erro.response?.status !== 401) {
                    setErroSessao(
                        "Não foi possível verificar a sessão."
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setCarregando(false);
                }

            }
        }

        verificarSessao();

        return () => controller.abort();

    }, []);

    // ========================================
    // REALIZAR LOGIN
    // ========================================

    async function login(email, senha) {

        const resposta = await api.post(
            "/auth/login",
            {
                email,
                senha
            }
        );

        setUsuario(resposta.data.usuario);
        setErroSessao("");

        return resposta.data.usuario;
    }

    // ========================================
    // REALIZAR LOGOUT
    // ========================================

    async function logout() {

        try {
            await api.post("/auth/logout", {});

        } catch (erro) {

            if (erro.response?.status !== 401) {
                throw erro;
            }

        }

        setUsuario(null);
        setErroSessao("");
    }

    // ========================================
    // TRATAR SESSAO EXPIRADA
    // ========================================

    useEffect(() => {

        const interceptor = api.interceptors.response.use(

            (resposta) => resposta,

            (erro) => {

                if (
                    erro.response?.status === 401 &&
                    erro.config?.url !== "/auth/login"
                ) {
                    setUsuario(null);
                }

                return Promise.reject(erro);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptor);
        };

    }, []);

    // ========================================
    // DADOS COMPARTILHADOS
    // ========================================

    const autenticado = Boolean(usuario);

    return (
        <AuthContext.Provider
            value={{
                usuario,
                autenticado,
                carregando,
                erroSessao,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// ========================================
// HOOK DE AUTENTICACAO
// ========================================

export function useAuth() {

    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            "useAuth deve ser utilizado dentro de AuthProvider."
        );
    }

    return contexto;
}
