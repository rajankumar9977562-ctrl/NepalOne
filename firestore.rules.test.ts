import fs from 'node:fs';
import assert from 'node:assert/strict';

const rules = fs.readFileSync('firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8')) as {
  entities: Record<string, { required?: string[] }>;
  firestore: Record<string, { schema: { $ref: string } }>;
};

// Verify every blueprint collection exists in firestore.rules
for (const colPath of Object.keys(blueprint.firestore)) {
  const seg = colPath.split('/').filter(Boolean)[0];
  assert.ok(rules.includes(`match /${seg}/`), `Missing rule block for /${seg}`);
}

// Verify Dirty Dozen invariants exist verbatim in hardened rules
assert.ok(rules.includes('allow read, write: if false;'), 'Global default-deny missing');
assert.ok(rules.includes("request.auth.token.email == 'rajankumar9977562@gmail.com' && request.auth.token.email_verified == true"), 'Verified admin email check missing');
assert.ok(rules.includes("data.role == 'user'"), 'Self-assigned admin role prevention missing');
assert.ok(rules.includes("data.type == 'upload' && data.fileCount >= 1 && data.fileCount <= 5"), 'Upload batch cap (5) missing');
assert.ok(rules.includes("data.type == 'download' && data.fileCount >= 1 && data.fileCount <= 2"), 'Download batch cap (2) missing');
assert.ok(rules.includes('incoming().ownerId == existing().ownerId'), 'Immutable ownerId check missing');
assert.ok(rules.includes('isValidId('), 'Path variable hardening missing');
assert.ok(rules.includes('match /admins/{adminUid}') && rules.includes('allow write: if false;'), 'Admins write-block missing');
assert.ok(!rules.includes('allow list: if isSignedIn();'), 'Blanket signed-in list detected');

console.log('ALL_RULES_INVARIANTS_PASSED', Object.keys(blueprint.firestore).length, 'collections verified');
