import { GraphQLError } from 'graphql';

const make = (code) => (message) => new GraphQLError(message, { extensions: { code } });

export const badInput = make('BAD_USER_INPUT');
export const unauthenticated = make('UNAUTHENTICATED');
export const forbidden = make('FORBIDDEN');
export const notFound = make('NOT_FOUND');
export const upstream = make('OMDB_UNAVAILABLE');
