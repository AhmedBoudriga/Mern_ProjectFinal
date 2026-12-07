import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
 
const CATEGORIES = ['Tous', 'Architecture', 'Front-End', 'Back-End'];
 
export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categorieActive, setCategorieActive] = useState('Tous');
 
  useEffect(() => {
    async function fetchArticles() {
      try {
        setLoading(true);
        const res = await api.get('/articles');
        setArticles(res.data);
      } catch (err) {
        setError('Impossible de contacter le serveur Express (port 5000).');
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);
 
  if (loading) return <p>Chargement des articles depuis Express...</p>;
  if (error) return <div style={{ color: 'red' }}>Erreur : {error}</div>;
 
  const articlesFiltres =
    categorieActive === 'Tous'
      ? articles
      : articles.filter((a) => a.categorie === categorieActive);
 
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2>Catalogue des Articles ({articlesFiltres.length})</h2>
        <Link to="/nouveau" className="btn-primary">+ Nouvel Article</Link>
      </div>
 
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategorieActive(cat)}
            style={{
              background: categorieActive === cat ? '#1e3a8a' : 'white',
              color: categorieActive === cat ? 'white' : '#1e3a8a',
              border: '1px solid #1e3a8a',
              borderRadius: '6px',
              padding: '6px 12px',
              cursor: 'pointer'
            }}
          >
            {cat}
          </button>
        ))}
      </div>
 
      <div className="card-grid">
        {articlesFiltres.map((article) => (
          <div key={article.id} className="card">
            <span className="badge">{article.categorie}</span>
            <h3>{article.titre}</h3>
            <p>{article.contenu}</p>
            <Link to={`/articles/${article.id}`}>Lire le détail &rarr;</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
