import { gql } from '@apollo/client';

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) { token user { id name email } }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) { token user { id name email } }
  }
`;

export const ADD_TO_WATCHLIST = gql`
  mutation AddToWatchlist($imdbID: ID!) {
    addToWatchlist(imdbID: $imdbID) { id imdbID title poster year type addedAt }
  }
`;

export const REMOVE_FROM_WATCHLIST = gql`
  mutation RemoveFromWatchlist($imdbID: ID!) {
    removeFromWatchlist(imdbID: $imdbID) { id imdbID }
  }
`;

export const ADD_REVIEW = gql`
  mutation AddReview($input: ReviewInput!) {
    addReview(input: $input) { id rating text }
  }
`;

export const UPDATE_REVIEW = gql`
  mutation UpdateReview($id: ID!, $input: ReviewUpdateInput!) {
    updateReview(id: $id, input: $input) { id rating text updatedAt }
  }
`;

export const DELETE_REVIEW = gql`
  mutation DeleteReview($id: ID!) {
    deleteReview(id: $id) { id }
  }
`;
