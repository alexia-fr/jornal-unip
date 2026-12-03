
import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

export default function Login() {

    const {
        login,
        autenticado,
        carregando,
        erroSessao
    } = useAuth();

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState("");

    async function handleSubmit(event) {

        event.preventDefault();

        if (enviando) {
            return;
        }

        setErro("");

        if (!email.trim() || !senha) {
            setErro("Informe o e-mail e a senha.");
            return;
        }

        setEnviando(true);

        try {

            await login(
                email.trim(),
                senha
            );

            setSenha("");

            navigate("/editor", {
                replace: true
            });

        } catch (error) {

            const status = error.response?.status;

            if (status === 401) {

                setErro("E-mail ou senha inválidos.");

            } else if (status === 429) {

                setErro(
                    "Muitas tentativas de login. Tente novamente mais tarde."
                );

            } else if (status === 400) {

                setErro("Verifique as credenciais informadas.");

            } else {

                setErro(
                    "Não foi possível realizar o login. Tente novamente."
                );

            }

            setSenha("");

        } finally {

            setEnviando(false);

        }
    }

    if (carregando) {
        return (
            <main className="main-content">
                <p>Verificando sessão...</p>
            </main>
        );
    }

    if (autenticado) {
        return <Navigate to="/editor" replace />;
    }

    return (
        <main className="login-page">

            <section className="login-card">

                <div className="login-heading">

                    <span
                        className="login-icon"
                        aria-hidden="true"
                    >
                        🔒
                    </span>

                    <h1>Painel Editorial</h1>

                    <p>
                        Entre com suas credenciais para
                        acessar o painel.
                    </p>

                </div>

                <form
                    className="login-form"
                    onSubmit={handleSubmit}
                >

                    {(erro || erroSessao) && (
                        <div
                            className="login-error"
                            role="alert"
                        >
                            {erro || erroSessao}
                        </div>
                    )}

                    <div className="login-field">

                        <label htmlFor="email">
                            E-mail
                        </label>

                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Digite seu e-mail"
                            autoComplete="username"
                            maxLength={254}
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            disabled={enviando}
                            required
                        />

                    </div>

                    <div className="login-field">

                        <label htmlFor="senha">
                            Senha
                        </label>

                        <div className="login-password">

                            <input
                                id="senha"
                                name="senha"
                                type={
                                    mostrarSenha
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Digite sua senha"
                                autoComplete="current-password"
                                maxLength={128}
                                value={senha}
                                onChange={(event) =>
                                    setSenha(event.target.value)
                                }
                                disabled={enviando}
                                required
                            />

                            <button
                                type="button"
                                className="login-toggle-password"
                                aria-controls="senha"
                                aria-pressed={mostrarSenha}
                                disabled={enviando}
                                onClick={() =>
                                    setMostrarSenha(
                                        (valor) => !valor
                                    )
                                }
                            >
                                {mostrarSenha
                                    ? "Ocultar"
                                    : "Mostrar"}
                            </button>

                        </div>

                    </div>

                    <button
                        type="submit"
                        className="login-submit"
                        disabled={enviando}
                    >
                        {enviando
                            ? "Entrando..."
                            : "Entrar"}
                    </button>

                </form>

                <Link
                    to="/"
                    className="login-back"
                >
                    Voltar ao jornal
                </Link>

                <footer className="login-footer">
                    Acesso exclusivo para administradores
                    e editores.
                </footer>

            </section>

        </main>
    );
}
