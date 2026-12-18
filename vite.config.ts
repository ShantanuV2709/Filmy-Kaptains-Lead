import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import applicationHandler from './api/application';
import bookingHandler from './api/booking';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const urlStr = req.url ?? '';
        if (!urlStr.startsWith('/api/application') && !urlStr.startsWith('/api/booking')) {
          next();
          return;
        }

        const parsedUrl = new URL(urlStr, 'http://localhost');
        const query: Record<string, string> = {};
        parsedUrl.searchParams.forEach((v, k) => {
          query[k] = v;
        });

        const body = req.method === 'POST' ? await readJsonBody(req) : undefined;
        let statusCode = 200;

        const apiRes = {
          status(code: number) {
            statusCode = code;
            return apiRes;
          },
          json(data: unknown) {
            res.statusCode = statusCode;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
          },
        };

        const apiReq = {
          method: req.method,
          query,
          body,
          headers: req.headers as Record<string, string | undefined>,
        };

        if (parsedUrl.pathname === '/api/application') {
          await applicationHandler(apiReq, apiRes);
        } else if (parsedUrl.pathname === '/api/booking') {
          await bookingHandler(apiReq, apiRes);
        } else {
          next();
        }
      });
    },
  };
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/Filmy-Kaptains-Lead/' : '/',
  plugins: [react(), localApiPlugin()],
});
