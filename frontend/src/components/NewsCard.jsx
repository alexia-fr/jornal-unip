
import { Link } from "react-router-dom";

function NewsCard({ noticia }) {
    return (
        <article className="news-card">
            <Link to={`/noticia/${noticia.id}`}>
                <img
                    src={noticia.imagem || "/noticia-padrao.svg"}
                    alt={noticia.titulo}
                    loading="lazy"
                    onError={(event) => {
                        const imagem = event.currentTarget;

                        if (!imagem.src.endsWith("/noticia-padrao.svg")) {
                            imagem.src = "/noticia-padrao.svg";
                        }
                    }}
                />
            </Link>

            <div className="news-content">
                <span>{noticia.categoria}</span>

                <h2>
                    <Link to={`/noticia/${noticia.id}`}>
                        {noticia.titulo}
                    </Link>
                </h2>

                <p>{noticia.resumo}</p>

                <Link to={`/noticia/${noticia.id}`}>
                    Ler matéria →
                </Link>
            </div>
        </article>
    );
}

export default NewsCard;

