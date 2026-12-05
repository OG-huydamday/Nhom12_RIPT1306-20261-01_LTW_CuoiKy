import { URL, fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

function parseClientOrigins(raw) {
  const list = String(raw || 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return list.length > 0 ? list : ['http://localhost:5173'];
}

const clientOrigins = parseClientOrigins(process.env.CLIENT_URL);

export const config = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/bep-nha?replicaSet=rs0',
  jwtSecret: process.env.JWT_SECRET,
  clientUrl: clientOrigins[0],
  clientOrigins,
};

export function isAllowedClientOrigin(origin) {
  if (!origin) return false;
  const normalized = origin.trim().replace(/\/+$/, '');
  return config.clientOrigins.includes(normalized);
}
