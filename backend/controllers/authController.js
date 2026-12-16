import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

// Hash falso para gastar o mesmo tempo mesmo quando o usuário não existe
const DUMMY_HASH = bcrypt.hashSync('senha-falsa-para-timing', 12);

export async function login(req, res) {
  // String(...) impede injeção de operadores NoSQL (ex.: {"$gt": ""})
  const username = String(req.body?.username ?? '').toLowerCase().trim();
  const password = String(req.body?.password ?? '');

  const admin = username ? await Admin.findOne({ username }) : null;
  const ok = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);

  if (!admin || !ok) {
    return res.status(401).json({ message: 'Usuário ou senha inválidos' });
  }

  const token = jwt.sign({ sub: admin.id, username: admin.username }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });

  res.json({ token, username: admin.username });
}