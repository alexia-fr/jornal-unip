

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import api from "../services/api";

function NewsDetail() {
    const { id } = useParams();

    const [noticia, setNoticia] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function carregarNoticia() {
            setCarregando(true);
            setErro("");
            setNoticia(null);

            try {
                const resposta = await api.get(
                    `/noticias/publicadas/${id}`,
                    { signal: controller.signal }
                );

                setNoticia(resposta.data);

            } catch (error) {
                if (controller.signal.aborted) return;

                if (error.response?.status === 404) {
                    setErro("Notícia não encontrada.");
                } else if (error.response?.status === 400) {
                    setErro("Identificador de notícia inválido.");
                } else {
                    setErro("Não foi possível carregar a notícia.");
                }

                console.error(error);

            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarNoticia();

        return () => controller.abort();

    }, [id]);

    if (carregando) {
        return (
            <main className="main-content">
                <p>Carregando notícia...</p>
            </main>
        );
    }

    if (erro || !noticia) {
        return (
            <main className="main-content">
                <h2>{erro || "Notícia não encontrada."}</h2>

                <Link to="/">
                    Voltar ao início
                </Link>
            </main>
        );
    }

    return (
        <main className="news-detail">
            <Link to="/" className="back-link">
                ← Voltar para notícias
            </Link>

            <article>
                <span className="news-category">
                    {noticia.categoria}
                </span>

                <h1>{noticia.titulo}</h1>

                <p className="news-summary">
                    {noticia.resumo}
                </p>

                <img
                    src={noticia.imagem || "/noticia-padrao.svg"}
                    alt={noticia.titulo}
                    onError={(event) => {
                        const imagem = event.currentTarget;

                        if (!imagem.src.endsWith("/noticia-padrao.svg")) {
                            imagem.src = "/noticia-padrao.svg";
                        }
                    }}
                />

                <div className="news-article-content">
                    {(noticia.conteudo || "")
                        .trim()
                        .split("\n")
                        .filter((paragrafo) => paragrafo.trim())
                        .map((paragrafo, index) => (
                            <p key={index}>
                                {paragrafo.trim()}
                            </p>
                        ))}
                </div>
            </article>
        </main>
    );
}

export default NewsDetail;

