import { badInput, notFound, upstream } from '../utils/errors.js';

const BASE_URL = 'https://www.omdbapi.com/';
const DETAILS_TTL_MS = 10 * 60 * 1000;
const detailsCache = new Map();

const clean = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === 'N/A' ? null : v]));

async function request(params) {
  const key = process.env.OMDB_API_KEY;
  if (!key) {
    console.error('OMDB_API_KEY is not configured');
    throw upstream('Movie service is not configured');
  }
  const url = new URL(BASE_URL);
  url.search = new URLSearchParams({ ...params, apikey: key }).toString();

  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch (err) {
    console.error('OMDb network error:', err.message);
    throw upstream('Could not reach the movie service. Please try again.');
  }
  if (!res.ok) {
    console.error('OMDb HTTP error:', res.status);
    throw upstream('Movie service returned an error. Please try again.');
  }
  try {
    return await res.json();
  } catch {
    throw upstream('Movie service returned an invalid response.');
  }
}

export async function searchMovies({ query, page = 1, type }) {
  const params = { s: query, page: String(page) };
  if (type) params.type = type;
  const data = await request(params);

  if (data.Response === 'False') {
    if (data.Error === 'Movie not found!') return { movies: [], totalResults: 0, page, totalPages: 0 };
    if (data.Error === 'Too many results.') throw badInput('Too many results - please refine your search');
    console.error('OMDb search error:', data.Error);
    throw upstream('Movie search is currently unavailable.');
  }
  const totalResults = parseInt(data.totalResults, 10) || data.Search.length;
  return {
    movies: data.Search.map(clean),
    totalResults,
    page,
    totalPages: Math.ceil(totalResults / 10),
  };
}

export async function getMovieDetails(imdbID) {
  const cached = detailsCache.get(imdbID);
  if (cached && cached.expires > Date.now()) return cached.value;

  const data = await request({ i: imdbID, plot: 'full' });
  if (data.Response === 'False') {
    if (/not found|incorrect imdb id/i.test(data.Error || '')) throw notFound('Movie not found');
    console.error('OMDb details error:', data.Error);
    throw upstream('Movie details are currently unavailable.');
  }
  const value = clean(data);
  detailsCache.set(imdbID, { value, expires: Date.now() + DETAILS_TTL_MS });
  return value;
}
