import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    api
      .get(`/articles/${id}`)
      .then((res) => setArticle(res.data))
      .catch(() => setErreur('Article introuvable.'));
  }, [id]);

  const handleResumer = async () => {
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', {
        titre: article.titre,
        contenu: article.contenu
      });
      setSynthese(res.data); // { points: [...], tempsLecture: n }
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur de synthese.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la suppression.');
    }
  };

  if (erreur && !article) {
    return <p style={{ maxWidth: 720, margin: '2rem auto', color: '#dc2626' }}>{erreur}</p>;
  }
  if (!article) {
    return <p style={{ maxWidth: 720, margin: '2rem auto' }}>Chargement...</p>;
  }

  return (
    <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <Link to="/articles" style={{ color: '#6b7280', fontSize: 14, textDecoration: 'none' }}>
        ← Retour au catalogue
      </Link>

      <h2 style={{ fontSize: 28, margin: '12px 0 8px', color: '#111827' }}>{article.titre}</h2>

      <p style={{ color: '#6b7280', fontSize: 14, margin: '0 0 20px' }}>
        Catégorie : <b style={{ color: '#1d4ed8' }}>{article.categorie}</b> | Auteur :{' '}
        <b style={{ color: '#1d4ed8' }}>{article.auteur}</b>
      </p>

      {/* Panneau Synthèse Express (Gemini) */}
      <div
        style={{
          background: '#ecfdf5',
          border: '1px solid #a7f3d0',
          borderRadius: 10,
          padding: '14px 18px',
          marginBottom: 20
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ color: '#047857' }}>Synthèse Express par Gemini</strong>
          <button
            type="button"
            onClick={handleResumer}
            disabled={loadingAI}
            style={{
              background: '#059669',
              color: '#fff',
              border: 0,
              borderRadius: 6,
              padding: '8px 14px',
              fontWeight: 600,
              cursor: loadingAI ? 'not-allowed' : 'pointer',
              opacity: loadingAI ? 0.7 : 1
            }}
          >
            {loadingAI ? 'Analyse en cours...' : 'Résumer en 3 points clés'}
          </button>
        </div>

        {erreur && <p style={{ color: '#dc2626', margin: '10px 0 0' }}>{erreur}</p>}

        {synthese && (
          <>
            <p style={{ color: '#6b7280', fontSize: 13, margin: '10px 0 4px' }}>
              Temps de lecture estimé : {synthese.tempsLecture} min
            </p>
            <ul style={{ margin: 0, paddingLeft: 20, color: '#374151', lineHeight: 1.6 }}>
              {synthese.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Contenu de l'article */}
      <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, color: '#374151' }}>
        {article.contenu}
      </p>

      <button
        type="button"
        onClick={handleDelete}
        style={{
          background: '#dc2626',
          color: '#fff',
          border: 0,
          borderRadius: 6,
          padding: '8px 14px',
          fontWeight: 600,
          marginTop: 16,
          cursor: 'pointer'
        }}
      >
        Supprimer cet article
      </button>
    </div>
  );
}