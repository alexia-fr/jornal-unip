
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import NewsForm from "../components/NewsForm";
import api from "../services/api";

function Editor() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [noticias, setNoticias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [saindo, setSaindo] = useState(false);
  const [erroLogout, setErroLogout] = useState("");

  useEffect(() => {
    async function carregarNoticias() {
      try {
        const resposta = await api.get("/noticias");
        setNoticias(resposta.data);
      } catch (error) {
        setErro("Não foi possível carregar as notícias.");
        console.error(error);
      } finally {
        setCarregando(false);
      }
    }

    carregarNoticias();
  }, []);

  async function handleLogout() {
    if (saindo) return;

    setSaindo(true);
    setErroLogout("");

    try {
      await logout();

      navigate("/login", {
        replace: true
      });

    } catch {
      setErroLogout(
        "Não foi possível encerrar a sessão. Tente novamente."
      );
    } finally {
      setSaindo(false);
    }
  }

  const totalNoticias = noticias.length;

  const noticiasPublicadas = noticias.filter(
    (noticia) => noticia.status === "publicada"
  ).length;

  const rascunhos = noticias.filter(
    (noticia) => noticia.status === "rascunho"
  ).length;

  async function handleSave(novaNoticia) {
    const resposta = await api.post("/noticias", novaNoticia);

    const noticiaSalva = resposta.data.noticia;

    setNoticias((listaAtual) => [
      noticiaSalva,
      ...listaAtual
    ]);

    return noticiaSalva;
  }

  return (
    <main className="editor-page">
      <div className="editor-header">
        <div>
          <span className="editor-label">JORNAL UNIP</span>
          <h1>Painel editorial</h1>
          <p>
            Gerencie as publicações e acompanhe o conteúdo do jornal.
          </p>
        </div>

        <div className="editor-header-actions">
          <Link to="/" className="editor-back-link">
            Voltar ao jornal
          </Link>

          <button
            type="button"
            className="editor-logout-button"
            onClick={handleLogout}
            disabled={saindo}
          >
            {saindo ? "Saindo..." : "Sair"}
          </button>
        </div>
      </div>

      {erroLogout && (
        <p className="editor-logout-error" role="alert">
          {erroLogout}
        </p>
      )}

      <section className="editor-stats">
        <article className="editor-stat-card">
          <span>Total de notícias</span>
          <strong>{totalNoticias}</strong>
        </article>

        <article className="editor-stat-card">
          <span>Publicadas</span>
          <strong>{noticiasPublicadas}</strong>
        </article>

        <article className="editor-stat-card">
          <span>Rascunhos</span>
          <strong>{rascunhos}</strong>
        </article>
      </section>

      <section className="editor-publications">
        <div className="editor-section-header">
          <div>
            <h2>Publicações recentes</h2>
            <p>Acompanhe as notícias do jornal.</p>
          </div>
        </div>

        {carregando ? (
          <p>Carregando notícias...</p>
        ) : erro ? (
          <p>{erro}</p>
        ) : noticias.length === 0 ? (
          <div className="editor-empty">
            <h3>Nenhuma publicação para gerenciar</h3>
            <p>
              Quando novas notícias forem cadastradas,
              elas aparecerão nesta área.
            </p>
          </div>
        ) : (
          <div className="editor-news-list">
            {noticias.map((noticia) => (
              <article className="editor-news-item" key={noticia.id}>
                <div>
                  <h3>{noticia.titulo}</h3>
                  <p>{noticia.categoria}</p>
                </div>

                <span className={`status-${noticia.status}`}>
                  {noticia.status === "publicada"
                    ? "Publicada"
                    : "Rascunho"}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <NewsForm onSave={handleSave} />
    </main>
  );
}

export default Editor;

