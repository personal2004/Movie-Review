import { useMemo } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { MY_WATCHLIST } from '../graphql/queries';
import { ADD_TO_WATCHLIST, REMOVE_FROM_WATCHLIST } from '../graphql/mutations';
import { useAuth } from '../context/AuthContext';

// Single source of truth for watchlist data: MongoDB via GraphQL (Apollo cache).
export function useWatchlist() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useQuery(MY_WATCHLIST, { skip: !user });

  const opts = { refetchQueries: [{ query: MY_WATCHLIST }], awaitRefetchQueries: true };
  const [addMutation, { loading: adding }] = useMutation(ADD_TO_WATCHLIST, opts);
  const [removeMutation, { loading: removing }] = useMutation(REMOVE_FROM_WATCHLIST, opts);

  const items = user ? data?.myWatchlist ?? [] : [];
  const ids = useMemo(() => new Set(items.map((i) => i.imdbID)), [items]);

  return {
    items,
    count: items.length,
    loading: loading && !data,
    error,
    refetch,
    busy: adding || removing,
    has: (imdbID) => ids.has(imdbID),
    add: (imdbID) => addMutation({ variables: { imdbID } }),
    remove: (imdbID) => removeMutation({ variables: { imdbID } }),
  };
}
