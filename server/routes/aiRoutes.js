import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();

// Défi 2 : 10 requêtes / minute / IP pour protéger le quota Gemini
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { message: 'Trop de requetes IA, reessayez dans une minute.' }
});

// POST /api/ai/draft  (protégée par JWT)
router.post('/draft', protect, aiLimiter, async (req, res) => {
  const { titre, ton } = req.body;
  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim(), ton || 'Academique');
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('Gemini draft error:', err.message);
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// POST /api/ai/summarize
router.post('/summarize', aiLimiter, async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error('Gemini summarize error:', err.message);
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;