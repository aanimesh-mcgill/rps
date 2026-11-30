import { readFile } from 'node:fs/promises';

const projectId = process.env.FIREBASE_PROJECT_ID;
const token = process.env.FIREBASE_RULES_ACCESS_TOKEN;
if (!projectId || !token) throw new Error('Firebase project ID and access token are required.');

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
