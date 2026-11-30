/**
 * CI utility. Reads the committed rules, validates their syntax with Firebase, creates a ruleset, and activates it for the default database.
 */
import { readFile } from 'node:fs/promises';
import { GoogleAuth } from 'google-auth-library';

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) throw new Error('Firebase project ID is required.');
const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const token = await auth.getAccessToken();
if (!token) throw new Error('Could not authenticate the Firebase service account.');

const project = 'projects/' + projectId;
const release = project + '/releases/cloud.firestore';

async function request(method, path, body) {
  return fetch('https://firebaserules.googleapis.com/v1/' + path, {
    method,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function readResponse(response, step) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(step + ' failed (HTTP ' + response.status + '): ' + data.error?.message);
  }
  return data;
}

const name = 'firestore.rules';
const content = await readFile(name, 'utf8');
const source = { files: [{ name, content }] };
const checked = await readResponse(await request('POST', project + ':test', { source }), 'Rules validation');
const errors = (checked.issues ?? []).filter((issue) => issue.severity === 'ERROR');
if (errors.length) throw new Error(errors.map((issue) => issue.description).join('\n'));

const ruleset = await readResponse(await request('POST', project + '/rulesets', { source }), 'Ruleset creation');
const update = { name: release, rulesetName: ruleset.name };
const result = await request('PATCH', release, { release: update });
if (result.status === 404) {
  await readResponse(await request('POST', project + '/releases', update), 'Firestore release creation');
} else {
  await readResponse(result, 'Firestore release update');
}
console.log('Published ' + ruleset.name + ' to the default Firestore database.');
