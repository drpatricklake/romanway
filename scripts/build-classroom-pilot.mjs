// Package the Lesson XI test preview with an explicit, isolated Firebase web app.
import assert from 'node:assert/strict';
import {copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectId = 'roman-way-classroom-pilot';
assert.equal(process.env.VERCEL_ENV, 'preview', 'Classroom pilot builds require a preview target.');
const firebase = JSON.parse(process.env.ROMANWAY_CLASSROOM_PILOT_WEB_CONFIG || '{}');
assert.equal(firebase.projectId, projectId, 'Use the Classroom pilot Firebase project.');
assert.equal(firebase.authDomain, projectId + '.firebaseapp.com', 'Use the pilot Firebase auth domain.');
for (const key of ['apiKey', 'appId', 'messagingSenderId']) {
  assert.ok(typeof firebase[key] === 'string' && firebase[key].trim(), 'Firebase web config is missing ' + key);
}
const webConfig = Object.fromEntries(
  ['projectId', 'authDomain', 'apiKey', 'appId', 'messagingSenderId'].map(key => [key, firebase[key]])
);
const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, '.vercel/output');
const assets = resolve(output, 'static');
const read = name => readFileSync(resolve(root, name), 'utf8');
const html = read('index.html').replace(/<script type='text\/javascript' >[\s\S]*?<\/script>/, '');
assert.ok(!html.includes('new XMLHttpRequest'), 'The old school-filter script must be absent.');
const auth = read('firebase-auth.js').replace(/const firebaseConfig = \{[\s\S]*?\n\};/, 'const firebaseConfig = window.RomanWayConfig.firebase;');
assert.ok(auth.includes('const firebaseConfig = window.RomanWayConfig.firebase;'), 'Firebase init must use pilot settings.');
assert.ok(!auth.includes('latinrw.firebaseapp.com'), 'Live Classroom auth config must be absent.');

rmSync(output, {recursive:true, force:true});
mkdirSync(assets, {recursive:true});
writeFileSync(resolve(assets,'index.html'),html);
writeFileSync(resolve(assets,'firebase-auth.js'),auth);
writeFileSync(resolve(assets,'app-config.js'), 'window.RomanWayConfig = Object.freeze('+
  JSON.stringify({edition:'classroom',firebase:webConfig})+');\n');
for (const name of ['app-bootstrap.js','firebase-data.js','firebase-classroom.js','firebase-social.js','local-progress.js','pilot-core.js','word-forms.js']) {
  copyFileSync(resolve(root,name),resolve(assets,name));
}
cpSync(resolve(root,'assets'),resolve(assets,'assets'),{recursive:true});

// Test accounts are assigned to the pilot class directly in Firestore. The
// account-registration service is disabled for this dedicated preview.
mkdirSync(resolve(assets,'pilot-settings'),{recursive:true});
writeFileSync(resolve(assets,'pilot-settings/registration.json'),'{"enabled":false}\n');
writeFileSync(resolve(output,'config.json'),JSON.stringify({version:3,routes:[
  {src:'/api/registration',methods:['GET'],dest:'/pilot-settings/registration.json'},
  {src:'/',dest:'/index.html'},
  {handle:'filesystem'}
]},null,2));
console.log('Built Classroom discussion preview for '+projectId+'.');
