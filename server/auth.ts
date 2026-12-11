import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { getAdminCredential, setAdminCredential } from './db';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || EPHEMERAL_SECRET;
}

export function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export function isAdminConfigured(): boolean {
  if (getEnvPasscode().length > 0) return true;
  return Boolean(getAdminCredential());
}

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const aDigest = crypto.createHash('sha256').update(a).digest();
  const bDigest = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aDigest, bDigest);
}

export function verifyAdminPassword(password: string): boolean {
  if (!password || typeof password !== 'string') return false;

  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return timingSafeCompareStrings(password, envPass);
  }

  const stored = getAdminCredential();
  if (!stored) return false;

  const computed = crypto.scryptSync(password, stored.salt, 64);
  const storedBuf = Buffer.from(stored.password_hash, 'hex');
  if (computed.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(computed, storedBuf);
}

export function claimInitialAdminPassword(password: string): { ok: boolean; error?: string } {
  if (getEnvPasscode().length > 0) {
    return { ok: false, error: 'Admin passcode is managed via environment configuration.' };
  }
  if (getAdminCredential()) {
    return { ok: false, error: 'Admin password has already been claimed.' };
  }
  if (!password || password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const { hash, salt } = hashPassword(password);
  setAdminCredential(hash, salt);
  return { ok: true };
}

export function updateClaimedPassword(newPassword: string): { ok: boolean; error?: string } {
  if (getEnvPasscode().length > 0) {
    return {
      ok: false,
      error: 'Admin passcode is currently set via ADMIN_PASSCODE environment variable.'
    };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }

  const { hash, salt } = hashPassword(newPassword);
  setAdminCredential(hash, salt);
  return { ok: true };
}

export function issueAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    if (payload.role !== 'admin') return false;
    if (!payload.exp || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Unauthorized: admin authentication required' });
  }
  next();
}
