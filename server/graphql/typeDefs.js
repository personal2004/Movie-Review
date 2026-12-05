export const typeDefs = `#graphql
  type Movie {
    imdbID: ID!
    Title: String
    Year: String
    Poster: String
    Type: String
    Plot: String
    Genre: String
    Director: String
    Actors: String
    Runtime: String
    Language: String
    Released: String
    Rated: String
    Country: String
    Awards: String
    imdbRating: String
    "Nested: reviews written on this platform"
    reviews: [Review!]!
    reviewCount: Int!
    averageRating: Float
  }

  type MovieSearchResult {
    movies: [Movie!]!
    totalResults: Int!
    page: Int!
    totalPages: Int!
  }

  type User {
    id: ID!
    name: String!
    "Only visible to the user themselves"
    email: String
    createdAt: String!
    "Only returned for the authenticated user themselves"
    watchlist: [WatchlistItem!]!
    reviews: [Review!]!
  }

  type WatchlistItem {
    id: ID!
    imdbID: ID!
    title: String!
    poster: String
    year: String
    type: String
    addedAt: String!
    "Nested: full movie details fetched from OMDb"
    movie: Movie
  }

  type Review {
    id: ID!
    imdbID: ID!
    movieTitle: String!
    rating: Int!
    text: String!
    createdAt: String!
    updatedAt: String!
    "Nested: reviewer"
    user: User!
    isMine: Boolean!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input ReviewInput {
    imdbID: ID!
    rating: Int!
    text: String!
  }

  input ReviewUpdateInput {
    rating: Int!
    text: String!
  }

  type Query {
    searchMovies(query: String!, page: Int = 1, type: String): MovieSearchResult!
    movieDetails(imdbID: ID!): Movie!
    myWatchlist: [WatchlistItem!]!
    movieReviews(imdbID: ID!): [Review!]!
    myReviews: [Review!]!
    me: User!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    addToWatchlist(imdbID: ID!): WatchlistItem!
    removeFromWatchlist(imdbID: ID!): WatchlistItem!
    addReview(input: ReviewInput!): Review!
    updateReview(id: ID!, input: ReviewUpdateInput!): Review!
    deleteReview(id: ID!): Review!
  }
`;
