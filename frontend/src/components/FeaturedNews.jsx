
import { Link } from "react-router-dom";

function FeaturedNews({ noticia }) {
    if (!noticia) return null;

    return (
        <article className="featured-news">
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

            <div className="featured-content">
                <span>{noticia.categoria}</span>

                <h2>{noticia.titulo}</h2>

                <p>{noticia.resumo}</p>

                <Link
                    to={`/noticia/${noticia.id}`}
                    className="featured-link"
                >
                    Ler matéria →
                </Link>
            </div>
        </article>
    );
}

export default FeaturedNews;

