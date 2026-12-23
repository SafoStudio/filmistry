import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import 'dotenv/config';
import { API_PREFIX } from './server/constants';
import { moviesRouter } from './server/routes/movies';
import { trendingRouter } from './server/routes/trending';
import { tvRouter } from './server/routes/tv';
import { peopleRouter } from './server/routes/people';
import { searchRouter } from './server/routes/search';
import { genresRouter } from './server/routes/genres';
import { discoverRouter } from './server/routes/discover';
import { collectionsRouter } from './server/routes/collections';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const allowedHosts = [
  'localhost',
  '127.0.0.1',
  process.env['VERCEL_URL'],
  process.env['VERCEL_PROJECT_PRODUCTION_URL'],
  ...(process.env['NG_ALLOWED_HOSTS']?.split(',') ?? []),
]
  .map((host) => host?.trim())
  .filter((host): host is string => !!host);
const angularApp = new AngularNodeAppEngine({ allowedHosts });

/**
 * API routes
 */
app.use(`${API_PREFIX}/movies`, moviesRouter);
app.use(`${API_PREFIX}/tv`, tvRouter);
app.use(`${API_PREFIX}/trending`, trendingRouter);
app.use(`${API_PREFIX}/people`, peopleRouter);
app.use(`${API_PREFIX}/search`, searchRouter);
app.use(`${API_PREFIX}/genres`, genresRouter);
app.use(`${API_PREFIX}/discover`, discoverRouter);
app.use(`${API_PREFIX}/collections`, collectionsRouter);

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1h',
    setHeaders: (res, path) => {
      if (/-[A-Za-z0-9_-]{8}\.(js|css)$/.test(path)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
