import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (/\.(js|jsx|ts|tsx|css|html|svg|md|json|toml|webmanifest)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('Security & Compliance Baseline', () => {
  it('includes required security and legal files', () => {
    for (const file of ['SECURITY.md', 'PRIVACY.md', 'TERMS.md', 'LICENSE', 'netlify.toml']) {
      expect(fs.existsSync(path.join(root, file)), `${file} should exist`).toBe(true);
    }
  });

  it('defines strict CSP with local fonts only and security headers in netlify.toml', () => {
    const netlify = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8');
    expect(netlify).toMatch(/X-Frame-Options\s*=\s*"DENY"/);
    expect(netlify).toMatch(/X-Content-Type-Options\s*=\s*"nosniff"/);
    expect(netlify).toMatch(/Content-Security-Policy\s*=/);
    expect(netlify).toMatch(/font-src\s+'self'/);
    expect(netlify).toMatch(/style-src\s+'self'\s+'unsafe-inline'/);
    expect(netlify).not.toMatch(/fonts\.googleapis\.com/i);
    expect(netlify).not.toMatch(/fonts\.gstatic\.com/i);
  });

  it('contains zero legacy artivap_, unavatar.io, or instalens references across src, public, and docs', () => {
    const filesToCheck = [
      ...walkFiles(path.join(root, 'src')),
      ...walkFiles(path.join(root, 'public')),
      path.join(root, 'index.html'),
      path.join(root, 'netlify.toml'),
      path.join(root, 'PRIVACY.md')
    ];

    const forbiddenPattern = /(artivap_|unavatar\.io|instalens)/i;
    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content, `Forbidden reference in ${path.relative(root, filePath)}`).not.toMatch(
        forbiddenPattern
      );
    }
  });
});
