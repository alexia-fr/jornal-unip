
import { useState } from "react";

function NewsForm({ onSave }) {
  const initialFormData = {
    titulo: "",
    categoria: "",
    resumo: "",
    imagem: "",
    conteudo: ""
  };

  const [formData, setFormData] = useState(initialFormData);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await onSave({
        ...formData,
        status: "publicada"
      });

      alert("Notícia publicada com sucesso!");
      setFormData({ ...initialFormData });
    } catch (error) {
      console.error("Erro ao publicar notícia:", error);
      alert("Não foi possível publicar a notícia.");
    }
  }

  async function handleDraft() {
    if (
      !formData.titulo.trim() ||
      !formData.categoria ||
      !formData.resumo.trim()
    ) {
      alert(
        "Preencha título, categoria e resumo para salvar o rascunho."
      );
      return;
    }

    try {
      await onSave({
        ...formData,
        status: "rascunho"
      });

      alert("Rascunho salvo com sucesso!");
      setFormData({ ...initialFormData });
    } catch (error) {
      console.error("Erro ao salvar rascunho:", error);
      alert("Não foi possível salvar o rascunho.");
    }
  }

  return (
    <section className="news-form-section">
      <div className="news-form-header">
        <h2>Nova publicação</h2>
        <p>Preencha as informações para criar uma notícia.</p>
      </div>

      <form className="news-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            name="titulo"
            value={formData.titulo}
            onChange={handleChange}
            placeholder="Digite o título da notícia"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="categoria">Categoria</label>
          <select
            id="categoria"
            name="categoria"
            value={formData.categoria}
            onChange={handleChange}
            required
          >
            <option value="">Selecione uma categoria</option>
            <option value="Tecnologia">Tecnologia</option>
            <option value="Educação">Educação</option>
            <option value="Universidade">Universidade</option>
            <option value="Eventos">Eventos</option>
            <option value="Pesquisa">Pesquisa</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="resumo">Resumo</label>
          <textarea
            id="resumo"
            name="resumo"
            value={formData.resumo}
            onChange={handleChange}
            placeholder="Escreva um breve resumo"
            rows="3"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="imagem">URL da imagem</label>
          <input
            id="imagem"
            name="imagem"
            type="url"
            value={formData.imagem}
            onChange={handleChange}
            placeholder="https://exemplo.com/imagem.jpg"
          />
        </div>

        <div className="form-group">
          <label htmlFor="conteudo">Conteúdo da notícia</label>
          <textarea
            id="conteudo"
            name="conteudo"
            value={formData.conteudo}
            onChange={handleChange}
            placeholder="Escreva o conteúdo completo da notícia"
            rows="10"
            required
          />
        </div>

        <div className="news-form-actions">
          <button
            type="button"
            className="draft-button"
            onClick={handleDraft}
          >
            Salvar rascunho
          </button>

          <button type="submit" className="publish-button">
            Publicar notícia
          </button>
        </div>
      </form>
    </section>
  );
}

export default NewsForm;
