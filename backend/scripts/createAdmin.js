import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';

const [, , username, password] = process.argv;

if (!username || !password || password.length < 10) {
  console.error('Uso: npm run create-admin -- usuario "senha-com-10-ou-mais-caracteres"');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const passwordHash = await bcrypt.hash(password, 12);
await Admin.findOneAndUpdate(
  { username: username.toLowerCase().trim() },
  { passwordHash },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);
console.log(`Admin "${username}" criado/atualizado.`);
await mongoose.disconnect();