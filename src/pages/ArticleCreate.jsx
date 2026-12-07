import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('');
  const [contenu, setContenu] = useState('');
  const [ton, setTon] = useState('Academique');
  const [erreur, setErreur] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const navigate = useNavigate();

  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Saisissez d\'abord un titre.');
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre, ton });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim() || !contenu.trim()) {
      return setErreur('Titre et contenu obligatoires.');
    }
    try {
      setErreur('');
      await api.post('/articles', { titre, contenu, categorie });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la publication.');
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '2rem auto', padding: '0 1rem' }}>
      <h2>Publier un article (Assistant Gemini)</h2>
      {erreur && <p style={{ color: 'crimson' }}>{erreur}</p>}

      <form onSubmit={handleSubmit}>
        <label>Sujet / Titre</label>
        <input
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          placeholder="Architecture BFF : protéger sa clé Gemini"
          style={{ width: '100%', marginBottom: 12 }}
        />

        <label>Catégorie</label>
        <input
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
          style={{ width: '100%', marginBottom: 12 }}
        />

        <label>Ton</label>
        <select value={ton} onChange={(e) => setTon(e.target.value)} style={{ marginBottom: 12 }}>
          <option>Academique</option>
          <option>Vulgarisation</option>
          <option>Synthetique</option>
        </select>

        <div>
          <button
            type="button"
            onClick={handleGenererIA}
            disabled={loadingAI}
            style={{ background: '#6d28d9', color: '#fff', padding: '8px 14px', border: 0, borderRadius: 6 }}
          >
            {loadingAI ? 'Generation Gemini...' : 'Generer brouillon (Gemini)'}
          </button>
        </div>

        <label style={{ display: 'block', marginTop: 12 }}>Contenu</label>
        <textarea
          rows={10}
          value={contenu}
          onChange={(e) => setContenu(e.target.value)}
          style={{ width: '100%', marginBottom: 12 }}
        />

        <button type="submit">Publier l'article</button>
      </form>
    </div>
  );
}