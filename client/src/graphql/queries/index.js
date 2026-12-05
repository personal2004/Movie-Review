import { gql } from '@apollo/client';

export const SEARCH_MOVIES = gql`
  query SearchMovies($query: String!, $page: Int, $type: String) {
    searchMovies(query: $query, page: $page, type: $type) {
      totalResults
      page
      totalPages
      movies { imdbID Title Year Type Poster }
    }
  }
`;

export const MOVIE_DETAILS = gql`
  query MovieDetails($imdbID: ID!) {
    movieDetails(imdbID: $imdbID) {
      imdbID Title Year Poster Type Plot Genre Director Actors Runtime
      Language Released Rated Country Awards imdbRating
      reviewCount
      averageRating
    }
  }
`;

export const MY_WATCHLIST = gql`
  query MyWatchlist {
    myWatchlist { id imdbID title poster year type addedAt }
  }
`;

// Nested: each review includes its reviewer
export const MOVIE_REVIEWS = gql`
  query MovieReviews($imdbID: ID!) {
    movieReviews(imdbID: $imdbID) {
      id imdbID rating text createdAt updatedAt isMine
      user { id name }
    }
  }
`;

export const MY_REVIEWS = gql`
  query MyReviews {
    myReviews { id imdbID movieTitle rating text createdAt updatedAt }
  }
`;

export const ME = gql`
  query Me {
    me { id name email createdAt }
  }
`;
