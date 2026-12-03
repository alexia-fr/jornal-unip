
import NewsCard from "./NewsCard";

function NewsGrid({ noticias }) {
    return (
        <section className="news-grid" id="noticias">
            {noticias.map((noticia) => (
                <NewsCard
                    key={noticia.id}
                    noticia={noticia}
                />
            ))}
        </section>
    );
}

export default NewsGrid;
