import jwt from 'jsonwebtoken';
import { unauthenticated } from '../utils/errors.js';

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Reads "Authorization: Bearer <token>".
export function getUserFromRequest(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return { user: null, tokenError: false };
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return { user: { id: String(payload.sub) }, tokenError: false };
  } catch {
    return { user: null, tokenError: true };
  }
}

export function requireAuth(ctx) {
  if (ctx.tokenError) throw unauthenticated('Your session has expired. Please log in again.');
  if (!ctx.user) throw unauthenticated('You must be logged in');
  return ctx.user;
}
