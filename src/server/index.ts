import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';

const app = new Hono();

// API routes
app.get('/api/health', (c) => c.json({ status: 'ok', engine: 'zig-wasm' }));

// Serve static assets from resources/public (where WASM lives)
app.use('/wasm/*', serveStatic({ root: './resources/public' }));

console.log('Server running on http://localhost:4000');
serve({ fetch: app.fetch, port: 4000 });
