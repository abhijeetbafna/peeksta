import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

describe('Security & Compliance Baseline', () => {
  it('includes required security and legal files', () => {
    for (const file of ['SECURITY.md', 'PRIVACY.md', 'TERMS.md', 'LICENSE', 'netlify.toml']) {
      expect(fs.existsSync(path.join(root, file)), `${file} should exist`).toBe(true);
    }
  });

  it('defines core HTTP security headers in netlify.toml', () => {
    const netlify = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8');
    expect(netlify).toMatch(/X-Frame-Options\s*=\s*"DENY"/);
    expect(netlify).toMatch(/X-Content-Type-Options\s*=\s*"nosniff"/);
    expect(netlify).toMatch(/Content-Security-Policy\s*=/);
  });
});
