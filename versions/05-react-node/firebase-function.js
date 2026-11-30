/**
 * Firebase HTTP entry point. Hosting routes /api/round here in the cloud.
 * Input: POST JSON with player set to rock, paper, or scissors.
 * Output: JSON with the computer move and result, using the same rules as local Node.
 */
import { onRequest } from 'firebase-functions/v2/https';
import { playRound } from './server.js';

export const rpsRound = onRequest({ region: 'us-central1', maxInstances: 3 }, (request, response) => {
  // A GET is used for the deployment smoke test and never plays a round.
  if (request.method === 'GET') return response.status(200).json({ status: 'ok' });
  if (request.method !== 'POST') {
    response.set('Allow', 'GET, POST');
    return response.status(405).json({ error: 'Use POST to play a round' });
  }
  if (request.rawBody.length > 1024) return response.status(413).json({ error: 'Request too large' });
  try {
    return response.json(playRound(request.body?.player));
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return response.status(400).json({ error: 'Provide a valid move in JSON' });
  }
});
