/**
 * Local Node HTTP server. POST /api/round accepts a JSON move and replies with the result. GET serves compiled React assets.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MOVES, outcome } from './game.js';

const build = resolve(dirname(fileURLToPath(import.meta.url)), 'dist');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };

// Send an HTTP status and a JSON body the browser can parse.
function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(value));
}

// The random parameter defaults to Math.random. Tests can provide a fixed value.
export function playRound(player, random = Math.random) {
  if (!MOVES.includes(player)) throw new RangeError('Choose rock, paper, or scissors');
  const computer = MOVES[Math.floor(random() * MOVES.length)];
  return { computer, result: outcome(player, computer) };
}

export function createApp() {
  return createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (pathname === '/api/round') {
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        return json(response, 405, { error: 'Use POST' });
      }
      // Gather the request body in chunks. Reject bodies larger than 1 KiB.
      let raw = '';
      try {
        for await (const chunk of request) {
          raw += chunk;
          if (Buffer.byteLength(raw) > 1024) return json(response, 413, { error: 'Request too large' });
        }
        const { player } = JSON.parse(raw) ?? {};
        return json(response, 200, playRound(player));
      } catch {
        return json(response, 400, { error: 'Provide a valid move in JSON' });
      }
    }

    if (request.method !== 'GET') return json(response, 405, { error: 'Use GET' });
    // Resolve the asset path and constrain it to the compiled output directory.
    const file = resolve(build, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(build + sep) || !contentTypes[extname(file)]) {
      return json(response, 404, { error: 'Not found' });
    }
    try {
      const content = await readFile(file);
      response.writeHead(200, { 'Content-Type': contentTypes[extname(file)] });
      response.end(content);
    } catch {
      json(response, 404, { error: 'File missing. Run npm run build first.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 3001);
  createApp().listen(port, () => console.log('Campus RPS server listening on port ' + port));
}
