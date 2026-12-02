import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend/, or fallback to 1.env in project root or backend/
const candidateEnvPaths = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../../../1.env'),
  path.resolve(__dirname, '../../1.env'),
  path.resolve(__dirname, '../../../.env'),
];

for (const envPath of candidateEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

const parseOrigins = (raw) => {
  if (!raw) return ['http://localhost:5173', 'http://localhost:4173'];
  return raw
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || '',
  MONGODB_DB_NAME: process.env.MONGODB_DB_NAME || 'crave_culture',
  JWT_SECRET: process.env.JWT_SECRET || 'crave-culture-dev-jwt-secret-change-in-prod',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  FRONTEND_URL: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  ALLOWED_ORIGINS: parseOrigins(process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL),
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@craveculture.in',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'CraveAdmin@2026',
  ADMIN_NAME: process.env.ADMIN_NAME || 'Crave Culture Admin',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
};
