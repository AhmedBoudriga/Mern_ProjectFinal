import 'dotenv/config';                                   // [S9] DOIT être la 1ère ligne
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';              // [S9] routeur IA
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000;                    // [S9] port dynamique (Render)

// [S9] CORS : liste blanche dynamique (local + URL Vercel en production)
const allowedOrigins = (
  process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Origine bloquee par CORS_ORIGINS'));
    }
  })
);
app.use(express.json());

// [S9] Sonde de disponibilité pour Render
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Routes d'authentification : POST /api/auth/login et /api/auth/register
app.use('/api/auth', authRoutes);

// [S9] Routes IA : POST /api/ai/draft et /api/ai/summarize
app.use('/api/ai', aiRoutes);

let articles = [
  {
    id: 1,
    titre: "L'essor du MERN Stack en 2026",
    auteur: 'Dr. Gueddes',
    categorie: 'Architecture',
    contenu: 'Le couplage de Node.js, Express, MongoDB et React permet de construire des applications Single-Page reactives et modulaires.'
  },
  {
    id: 2,
    titre: 'Securite Stateless avec JWT',
    auteur: 'Ing. Slim',
    categorie: 'Cybersecurite',
    contenu: 'Les jetons signes cryptographiquement remplacent les sessions serveur en memoire et facilitent la montee en charge.'
  },
  {
    id: 3,
    titre: 'Flux Unidirectionnel Redux Toolkit',
    auteur: 'Dr. Gueddes',
    categorie: 'Front-End',
    contenu: 'Utilisation conjointe de createSlice et Immer pour garantir des mises a jour d etat predictibles et tracables.'
  },
  {
    id: 4,
    titre: 'Communication Asynchrone avec Axios',
    auteur: 'Dr. Gueddes',
    categorie: 'Back-End',
    contenu: 'Une instance Axios centralisee simplifie les appels HTTP GET, POST et DELETE entre React Router et Express.'
  }
];

// Routes publiques
app.get('/api/articles', (req, res) => {
  res.status(200).json(articles);
});

app.get('/api/articles/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const article = articles.find((a) => a.id === id);
  if (!article) {
    return res.status(404).json({ message: 'Article introuvable sur le serveur.' });
  }
  res.status(200).json(article);
});

// Routes protegees par JWT
app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Le titre et le contenu sont obligatoires.' });
  }
  const nouvelArticle = {
    id: Date.now(),
    titre,
    categorie: categorie || 'Architecture',
    auteur: req.user.name, // vient du token verifie, pas du client
    contenu
  };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  const id = Number(req.params.id);
  const index = articles.findIndex((a) => a.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Article introuvable' });
  }
  articles.splice(index, 1);
  res.status(200).json({ message: 'Article supprimé' });
});

app.listen(PORT, () => {
  console.log(`[API Express + CORS + JWT + Gemini] Serveur actif sur http://localhost:${PORT}/api/articles`);
});