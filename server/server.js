import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { connectDB } from './config/db.js';
import { typeDefs } from './graphql/typeDefs.js';
import { resolvers } from './graphql/resolvers.js';
import { createLoaders } from './graphql/loaders.js';
import { getUserFromRequest } from './middleware/auth.js';

const required = ['MONGODB_URI', 'OMDB_API_KEY', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`);
  process.exit(1);
}

const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const isProd = process.env.NODE_ENV === 'production';

const app = express();
const httpServer = http.createServer(app);

const server = new ApolloServer({
  typeDefs,
  resolvers,
  introspection: !isProd,
  includeStacktraceInErrorResponses: false,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
  formatError: (formatted, error) => {
    const code = formatted.extensions?.code;
    const safe = ['BAD_USER_INPUT', 'UNAUTHENTICATED', 'FORBIDDEN', 'NOT_FOUND', 'OMDB_UNAVAILABLE',
      'GRAPHQL_VALIDATION_FAILED', 'GRAPHQL_PARSE_FAILED'];
    if (safe.includes(code)) return { message: formatted.message, extensions: { code } };
    console.error('Unhandled GraphQL error:', error);
    return { message: 'Something went wrong. Please try again.', extensions: { code: 'INTERNAL_SERVER_ERROR' } };
  },
});

await connectDB(process.env.MONGODB_URI);
await server.start();

app.use(
  '/graphql',
  cors({ origin: CLIENT_URL.split(','), credentials: true }),
  express.json({ limit: '100kb' }),
  expressMiddleware(server, {
    context: async ({ req }) => ({ ...getUserFromRequest(req), loaders: createLoaders() }),
  })
);

app.get('/health', (_req, res) => res.json({ ok: true }));

await new Promise((resolve) => httpServer.listen({ port: PORT }, resolve));
console.log(`GraphQL ready at http://localhost:${PORT}/graphql`);
