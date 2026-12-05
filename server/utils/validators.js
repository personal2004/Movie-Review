import { badInput } from './errors.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const IMDB_RE = /^tt\d{5,10}$/;

export function assertImdbId(id) {
  if (typeof id !== 'string' || !IMDB_RE.test(id)) throw badInput('Invalid IMDb ID');
  return id;
}

export function validateRegister({ name, email, password }) {
  const n = (name || '').trim();
  const e = (email || '').trim().toLowerCase();
  if (n.length < 2 || n.length > 50) throw badInput('Name must be 2-50 characters');
  if (!EMAIL_RE.test(e)) throw badInput('Please enter a valid email address');
  if (typeof password !== 'string' || password.length < 8 || password.length > 72)
    throw badInput('Password must be 8-72 characters');
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    throw badInput('Password must contain at least one letter and one number');
  return { name: n, email: e, password };
}

export function validateLogin({ email, password }) {
  const e = (email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(e) || !password) throw badInput('Invalid email or password');
  return { email: e, password };
}

export function validateReview({ rating, text }) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw badInput('Rating must be a whole number from 1 to 5');
  const t = (text || '').trim();
  if (!t) throw badInput('Review text cannot be empty');
  if (t.length > 2000) throw badInput('Review must be 2000 characters or fewer');
  return { rating, text: t };
}
