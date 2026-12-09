import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('security and compliance files exist', () => {
  for (const file of ['SECURITY.md', 'PRIVACY.md', 'TERMS.md', 'LICENSE', 'netlify.toml']) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} should exist`);
  }
});

test('netlify.toml defines core security headers', () => {
  const netlify = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8');
  assert.match(netlify, /X-Frame-Options\s*=\s*"DENY"/);
  assert.match(netlify, /X-Content-Type-Options\s*=\s*"nosniff"/);
  assert.match(netlify, /Content-Security-Policy\s*=/);
});
