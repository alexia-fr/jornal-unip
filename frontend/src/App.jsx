
import { useEffect, useState } from "react";

import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Editor from "./pages/Editor";
import Login from "./pages/Login";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import FeaturedNews from "./components/FeaturedNews";
import NewsGrid from "./components/NewsGrid";
import NewsDetail from "./pages/NewsDetail";
import Events from "./pages/Events";

import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";

import api from "./services/api";

function Home() {

    const [noticias, setNoticias] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        async function carregarNoticias() {

            try {

                const resposta = await api.get(
                    "/noticias/publicadas",
                    {
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setNoticias(resposta.data);
                }

            } catch (error) {

                if (!controller.signal.aborted) {
                    setErro(
                        "Não foi possível carregar as notícias."
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setCarregando(false);
                }

            }
        }

        carregarNoticias();

        return () => controller.abort();

    }, []);

    if (carregando) {
        return (
            <main className="main-content">
                <p>Carregando notícias...</p>
            </main>
        );
    }

    if (erro) {
        return (
            <main className="main-content">
                <p>{erro}</p>
            </main>
        );
    }

    if (noticias.length === 0) {
        return (
            <main className="main-content">
                <h2>Nenhuma notícia publicada</h2>
                <p>Em breve teremos novas publicações.</p>
            </main>
        );
    }

    const noticiaPrincipal = noticias[0];
    const outrasNoticias = noticias.slice(1);

    return (
        <main className="main-content">

            <section className="featured-section">

                <h2 className="section-title">
                    Destaque
                </h2>

                <FeaturedNews noticia={noticiaPrincipal} />

            </section>

            {outrasNoticias.length > 0 && (

                <section className="latest-section">

                    <h2 className="section-title">
                        Outras notícias
                    </h2>

                    <NewsGrid noticias={outrasNoticias} />

                </section>

            )}

        </main>
    );
}

function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Header />
                <Navigation />

                <Routes>

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/noticia/:id"
                        element={<NewsDetail />}
                    />

                    <Route
                        path="/eventos"
                        element={<Events />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/editor"
                        element={
                            <ProtectedRoute>
                                <Editor />
                            </ProtectedRoute>
                        }
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;

