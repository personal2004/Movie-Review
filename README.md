# CineList - Movie Discovery & Watchlist Platform (GraphQL)

Full-stack movie app: React + Apollo Client on the front, Node/Express + Apollo Server + MongoDB on the back, movie data from OMDb. All movie searches, details, watchlist and reviews go through GraphQL. The OMDb key lives only in the backend `.env`.

## Features
- Search movies/series via GraphQL (debounced, pagination, type filter, URL-synced)
- Movie details (poster, plot, genre, director, actors, runtime, language, IMDb rating...)
- Register / login (bcrypt + JWT), logout
- Persistent watchlist in MongoDB shown in a **right-side drawer** (add, remove, count, no duplicates)
- Reviews: 1-5 rating + text, one per user per movie, edit/delete only your own
- Nested GraphQL data, DataLoader batching, dark responsive UI

## Tech stack
React 18, Vite, React Router, Apollo Client 3 | Node 18+, Express, Apollo Server 4, GraphQL 16, Mongoose, bcryptjs, jsonwebtoken, DataLoader

For frontend-specific setup, structure, data flows, and a system diagram, see [client/README.md](./client/README.md).

## Project structure
```
server/
  config/db.js           MongoDB connection
  models/                User, Watchlist, Review (+ indexes)
  graphql/               typeDefs.js, resolvers.js, loaders.js
  services/omdbService.js  OMDb calls, error handling, details cache
  middleware/auth.js     JWT sign/verify, requireAuth
  utils/                 validators.js, errors.js
  server.js, .env.example
client/src/
  apollo/client.js       Apollo setup + auth header
  graphql/queries|mutations
  context/               AuthContext, UIContext (drawer + toasts)
  hooks/                 useWatchlist, useDebouncedValue
  components/            Header, MovieCard, WatchlistButton, WatchlistDrawer, ReviewSection, States
  pages/                 Home, MovieDetails, AuthPage
```

## Setup
Requirements: Node 18+, a MongoDB instance (local or Atlas), an OMDb API key.

```bash
# 1. install everything
npm run install:all

# 2. configure the backend
cd server && cp .env.example .env     # then edit .env
#   PORT=4000
#   MONGODB_URI=mongodb://127.0.0.1:27017/movie-platform
#   OMDB_API_KEY=<your key>
#   JWT_SECRET=<long random string>   e.g. node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
#   CLIENT_URL=http://localhost:5173

# 3. run both (from the project root)
npm run dev
```
Or separately: `npm --prefix server run dev` and `npm --prefix client run dev`.

- App: http://localhost:5173
- GraphQL / Apollo Sandbox: http://localhost:4000/graphql
- In development Vite proxies `/graphql` to the backend; CORS is also enabled for `CLIENT_URL`. For production set `VITE_GRAPHQL_URL` in `client/.env`.

## GraphQL overview
Queries: `searchMovies(query, page, type)`, `movieDetails(imdbID)`, `myWatchlist`, `movieReviews(imdbID)`, `myReviews`, `me`
Mutations: `register`, `login`, `addToWatchlist`, `removeFromWatchlist`, `addReview`, `updateReview`, `deleteReview`

Nested resolvers: `Movie.reviews / reviewCount / averageRating`, `Review.user`, `WatchlistItem.movie`, `User.watchlist`, `User.reviews`. Per-request DataLoaders batch reviewer and review lookups (no N+1).

### Example operations
```graphql
mutation { register(input:{name:"Asha", email:"asha@example.com", password:"secret123"}) { token user { id name } } }

query { searchMovies(query:"batman", page:1) { totalResults movies { imdbID Title Year Poster } } }

# Nested: movie -> reviews -> reviewer
query { movieDetails(imdbID:"tt0372784") { Title imdbRating averageRating reviews { rating text user { name } } } }

# Needs header  Authorization: Bearer <token>
mutation { addToWatchlist(imdbID:"tt0372784") { id title year } }
query { myWatchlist { title year movie { Genre imdbRating } } }
mutation { addReview(input:{imdbID:"tt0372784", rating:5, text:"Great."}) { id rating } }
```

## Security notes
- Passwords hashed with bcrypt (cost 12); never returned. Login gives one generic error for bad email/password.
- JWT (7d) in the `Authorization` header; `requireAuth` on all private operations.
- Watchlist queries/deletes are always filtered by the token's user id; review edit/delete check ownership (`FORBIDDEN`).
- Movie data saved to the watchlist/reviews is fetched from OMDb on the server, never trusted from the client.
- Unexpected errors are logged server-side and returned as a generic message; no stack traces.
- Secrets only in `server/.env` (git-ignored). Token is kept in `localStorage` for simplicity; for stricter setups use httpOnly cookies.
- Before production: add rate limiting (e.g. `express-rate-limit`) and set `NODE_ENV=production` (disables Sandbox introspection).

## Testing checklist (manual)
1. Search "batman" - results, pagination, "No results" (search `zzzzqq`), empty search state
2. Open a movie - details load; reviews list shows empty state
3. Click bookmark while logged out - redirected to login
4. Register (try duplicate email and weak password) / login (try wrong password)
5. Add to watchlist - drawer slides in from the right, page stays visible; count badge updates
6. Refresh page - watchlist persists; remove from drawer; add same movie twice from two tabs - no duplicate
7. Post, edit, delete a review; try with a second account - no edit/delete buttons, API returns FORBIDDEN
8. Resize to mobile width - drawer fills the screen width, grid/forms adapt
