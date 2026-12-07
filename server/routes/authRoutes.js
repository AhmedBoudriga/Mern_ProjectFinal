import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

const users = [
  {
    id: 'u1',
    name: 'Etudiant Polytech',
    email: 'etudiant@polytecsousse.tn',
    passwordHash: bcrypt.hashSync('mern2026', 10),
    role: 'author'
  }
];

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Nom, email et mot de passe sont obligatoires.' });
  }
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ message: 'Cet email est deja utilise.' });
  }
  const newUser = {
    id: 'u' + Date.now(),
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'author'
  };
  users.push(newUser);
  res.status(201).json({ message: 'Compte cree avec succes.' });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const user = users.find((u) => u.email === req.body.email);
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '2h' }
  );
  res.status(200).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

export default router;