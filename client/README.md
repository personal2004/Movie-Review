# CineList Frontend

CineList is a movie-discovery and watchlist application. This folder contains its React single-page application: search and browse films, view movie details, manage a personal watchlist, and write reviews.

The frontend communicates with the backend through GraphQL. Movie data is supplied by OMDb through the server; the OMDb API key is never needed in the browser.

## Frontend features

- Search movies and series with a debounced input, type filter, URL-synced search parameters, and paginated results.
- Open a movie detail page with its plot, ratings, credits, and community reviews.
- Register, log in, and log out. Authenticated requests include a bearer token.
- Add and remove movies from a persistent watchlist, shown in a slide-out drawer.
- Add, edit, and delete reviews with a 1–5 star rating.
- Show a designed title card when a movie poster is missing or fails to load.
- Display responsive layouts, loading/error/empty states, and toast notifications.
- Play a muted Pexels ambience clip in the home-page feature banner, with a poster image fallback and reduced-motion support.

## Technology

| Technology | Use |
| --- | --- |
| React 18 | UI components, pages, and client-side state |
| Vite 5 | Development server and production bundler |
| React Router 6 | Home, movie detail, login, and registration routes |
| Apollo Client 3 | GraphQL queries/mutations, normalized cache, and request state |
| GraphQL 16 | Typed operations shared with the GraphQL server |
| CSS | Responsive styling, card interactions, reduced-motion handling, and page transitions |

The frontend has no UI framework or animation-library dependency. Typography uses DM Sans with system-font fallbacks. The featured banner uses a remotely hosted Pexels video and a static image poster.

## Frontend structure

```text
src/
  apollo/
    client.js                 Apollo setup, GraphQL URL, auth header, cache
  components/
    CinematicBanner.jsx       Home-page video feature
    Header.jsx                Brand and navigation
    MovieCard.jsx             Search result card
    Poster.jsx                Poster image and missing-image fallback
    ReviewSection.jsx         Movie reviews and review form
    States.jsx                Loading, error, and empty states
    WatchlistButton.jsx       Add/remove watchlist action
    WatchlistDrawer.jsx       Saved movies drawer
  context/
    AuthContext.jsx            Session and user state
    UIContext.jsx              Drawer state and toast notifications
  graphql/
    queries/index.js           GraphQL queries
    mutations/index.js         GraphQL mutations
  hooks/
    useDebouncedValue.js       Debounced search input
    useWatchlist.js            Watchlist query and mutation access
  pages/
    AuthPage.jsx               Login and registration
    Home.jsx                   Search and movie results
    MovieDetails.jsx           Movie details and reviews
  App.jsx                      Routes and shared application shell
  main.jsx                     React, Apollo, router, and context providers
  styles.css                   Theme and responsive component styles
```

## System architecture

```mermaid
flowchart LR
  User[User] --> Browser[Browser]
  Browser --> Router[React Router]
  Router --> Pages[Home, Movie Details, Auth Pages]
  Pages --> Components[Movie Cards, Reviews, Watchlist]
  Components --> Apollo[Apollo Client]
  Auth[AuthContext] --> Token[(Browser localStorage JWT)]
  Token --> Apollo
  UI[UIContext: drawer and toasts] --> Components

  Apollo -->|GraphQL over HTTP| Endpoint["/graphql"]
  Endpoint -->|Development proxy| Vite[Vite dev server]
  Vite --> API[Express and Apollo Server]
  Endpoint -->|Production URL| API
  API --> AuthMiddleware[JWT authentication]
  AuthMiddleware --> Resolvers[GraphQL resolvers]
  Resolvers --> MongoDB[(MongoDB: users, watchlists, reviews)]
  Resolvers --> OMDbService[OMDb service]
  OMDbService --> OMDb[OMDb API]
```

### Request flows

1. **Movie search:** `Home` calls `SEARCH_MOVIES` through Apollo. In development, Vite forwards `/graphql` to the server on port `4000`. The server retrieves search results from OMDb.
2. **Authentication:** Login or registration returns a JWT. `AuthContext` stores it in browser `localStorage`; Apollo's auth link adds it to subsequent GraphQL requests. The server validates it for protected operations.
3. **Watchlist and reviews:** Apollo mutations call the GraphQL API. The server checks ownership/authentication and persists these records in MongoDB. Apollo refetches affected data to keep the UI current.

## Run the application

### Requirements

- Node.js 18 or newer
- MongoDB, local or hosted
- An OMDb API key

### Install and configure

From the repository root:

```powershell
npm run install:all
Copy-Item .\server\.env.example .\server\.env
```

Edit `server/.env` and set `MONGODB_URI`, `OMDB_API_KEY`, and a long random `JWT_SECRET`. `PORT` defaults to `4000`; `CLIENT_URL` defaults to `http://localhost:5173`.

### Start both frontend and backend

From the repository root:

```powershell
npm run dev
```

- Frontend: `http://localhost:5173`
- GraphQL API: `http://localhost:4000/graphql`
- Health check: `http://localhost:4000/health`

### Frontend-only commands

From the repository root:

```powershell
npm --prefix client run dev
npm --prefix client run build
npm --prefix client run preview
```

The frontend-only development command still needs the backend running on port `4000` for search, authentication, watchlists, and reviews.

## GraphQL endpoint configuration

By default, Apollo sends requests to `/graphql`. Vite proxies this path to `http://localhost:4000` during development. For a deployed frontend, configure `VITE_GRAPHQL_URL` to the public GraphQL endpoint, for example:

```text
VITE_GRAPHQL_URL=https://api.example.com/graphql
```

The frontend does not contain the OMDb API key. Configure it only in the server's environment.
