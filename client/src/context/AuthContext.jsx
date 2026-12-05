import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useApolloClient, useQuery } from '@apollo/client';
import { ME } from '../graphql/queries';
import { TOKEN_KEY } from '../apollo/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const apollo = useApolloClient();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  const { data, loading, error } = useQuery(ME, { skip: !token });

  const logout = useCallback(async () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    await apollo.clearStore(); // drops private cached data (watchlist etc.)
  }, [apollo]);

  const login = useCallback(
    async (newToken) => {
      localStorage.setItem(TOKEN_KEY, newToken);
      await apollo.clearStore();
      setToken(newToken);
    },
    [apollo]
  );

  // Invalid/expired token -> sign out
  useEffect(() => {
    if (token && error && !data?.me) {
      const code = error.graphQLErrors?.[0]?.extensions?.code;
      if (code === 'UNAUTHENTICATED') logout();
    }
  }, [token, error, data, logout]);

  const user = token ? data?.me ?? null : null;

  return (
    <AuthContext.Provider value={{ user, token, authLoading: !!token && loading && !user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
