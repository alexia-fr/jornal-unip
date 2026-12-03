
import { useEffect, useState } from "react";

import NewsGrid from "../components/NewsGrid";
import api from "../services/api";

function Events() {
    const [eventos, setEventos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarEventos() {
            try {
                const resposta = await api.get(
                    "/noticias/publicadas"
                );

                const noticiasEventos = resposta.data.filter(
                    (noticia) => noticia.categoria === "Eventos"
                );

                setEventos(noticiasEventos);

            } catch (error) {
                console.error("Erro ao carregar eventos:", error);

                setErro("Não foi possível carregar os eventos.");

            } finally {
                setCarregando(false);
            }
        }

        carregarEventos();
    }, []);

    return (
        <main className="main-content">
            <section className="latest-section">
                <h2 className="section-title">
                    Eventos Universitários
                </h2>

                {carregando ? (
                    <p>Carregando eventos...</p>
                ) : erro ? (
                    <p>{erro}</p>
                ) : eventos.length === 0 ? (
                    <p>Nenhum evento publicado no momento.</p>
                ) : (
                    <NewsGrid noticias={eventos} />
                )}
            </section>
        </main>
    );
}

export default Events;
