import { ApolloClient, InMemoryCache, HttpLink, ApolloLink } from '@apollo/client';

export const TOKEN_KEY = 'movie_platform_token';

const httpLink = new HttpLink({ uri: import.meta.env.VITE_GRAPHQL_URL || '/graphql' });

// Attach the JWT to every request
const authLink = new ApolloLink((operation, forward) => {
  const token = localStorage.getItem(TOKEN_KEY);
  operation.setContext(({ headers = {} }) => ({
    headers: { ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
  }));
  return forward(operation);
});

export const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache({
    typePolicies: {
      Movie: { keyFields: ['imdbID'] },
      WatchlistItem: { keyFields: ['imdbID'] },
    },
  }),
  defaultOptions: { watchQuery: { errorPolicy: 'all', notifyOnNetworkStatusChange: true } },
});
