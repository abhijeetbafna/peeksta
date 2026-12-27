import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import LandingPage from '../src/LandingPage.jsx';
import App from '../src/App.jsx';
import { TooltipProvider } from '../src/components/ui/Tooltip';

const root = path.resolve(import.meta.dirname, '..');

function walkAllFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkAllFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

describe('Design System, Assets, & Rendered DOM Contracts', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('declares Radix UI, Lucide, and @fontsource-variable packages in package.json and wires them in src/main.jsx', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    const deps = pkg.dependencies || {};

    for (const dep of [
      '@radix-ui/react-dialog',
      '@radix-ui/react-tabs',
      '@radix-ui/react-tooltip',
      'lucide-react',
      '@fontsource-variable/inter',
      '@fontsource-variable/plus-jakarta-sans',
      '@fontsource-variable/jetbrains-mono'
    ]) {
      expect(deps[dep], `${dep} should be in dependencies`).toBeTruthy();
    }

    const mainJsx = fs.readFileSync(path.join(root, 'src', 'main.jsx'), 'utf8');
    expect(mainJsx).toMatch(/@fontsource-variable\/inter/);
    expect(mainJsx).toMatch(/@fontsource-variable\/plus-jakarta-sans/);
    expect(mainJsx).toMatch(/@fontsource-variable\/jetbrains-mono/);
    expect(mainJsx).toMatch(/TooltipProvider/);
  });

  it('bans generic sparkle/wand/zap/flame icons, sparkle emojis, and unavatar.io across src/ and public/', () => {
    const files = [
      ...walkAllFiles(path.join(root, 'src')),
      ...walkAllFiles(path.join(root, 'public'))
    ].filter((f) => /\.(js|jsx|ts|tsx|css|html|svg|json|txt)$/i.test(f));

    const forbidden = /\b(Sparkles|Wand|Wand2|Stars|IconZap|Zap|IconFlame|Flame)\b|✨|⚡|🔥|unavatar\.io/;
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content, `Forbidden icon/CDN match in ${path.relative(root, filePath)}`).not.toMatch(
        forbidden
      );
    }
  });

  it('removes Google Fonts CDN from index.html and verifies all 7 favicon/PWA assets + scaffold cleanup', () => {
    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const viteConfig = fs.readFileSync(path.join(root, 'vite.config.js'), 'utf8');

    expect(indexHtml).not.toMatch(/fonts\.googleapis\.com/i);
    expect(indexHtml).not.toMatch(/fonts\.gstatic\.com/i);

    const requiredAssets = [
      'favicon.svg',
      'favicon.ico',
      'apple-touch-icon-180x180.png',
      'pwa-64x64.png',
      'pwa-192x192.png',
      'pwa-512x512.png',
      'maskable-icon-512x512.png'
    ];

    for (const asset of requiredAssets) {
      const fullPath = path.join(root, 'public', asset);
      expect(fs.existsSync(fullPath), `public/${asset} must exist`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(0);
      expect(viteConfig, `vite.config.js should reference ${asset}`).toContain(asset);
    }

    expect(indexHtml).toContain('/favicon.svg');
    expect(indexHtml).toContain('/favicon.ico');
    expect(indexHtml).toContain('/apple-touch-icon-180x180.png');

    for (const removed of [
      path.join(root, 'public', 'icons.svg'),
      path.join(root, 'src', 'assets', 'hero.png'),
      path.join(root, 'src', 'assets', 'react.svg'),
      path.join(root, 'src', 'assets', 'vite.svg')
    ]) {
      expect(fs.existsSync(removed), `Scaffold asset ${path.relative(root, removed)} should be removed`).toBe(
        false
      );
    }
  });

  it('defines /theme tokens and base styles imported from src/index.css', () => {
    const indexCss = fs.readFileSync(path.join(root, 'src', 'index.css'), 'utf8');
    const themeIndexCss = fs.readFileSync(path.join(root, 'src', 'theme', 'index.css'), 'utf8');
    const tokensCss = fs.readFileSync(path.join(root, 'src', 'theme', 'tokens.css'), 'utf8');
    const baseCss = fs.readFileSync(path.join(root, 'src', 'theme', 'base.css'), 'utf8');

    expect(indexCss).toContain("./theme/index.css");
    expect(themeIndexCss).toContain('./tokens.css');
    expect(themeIndexCss).toContain('./base.css');
    expect(tokensCss).toContain('--brand-primary: #4A154B');
    expect(tokensCss).toContain('--surface-canvas: #F7F5F2');
    expect(tokensCss).toContain("--font-sans: 'Inter Variable'");
    expect(tokensCss).toContain("--font-display: 'Plus Jakarta Sans Variable'");
    expect(tokensCss).toContain("--font-mono: 'JetBrains Mono Variable'");
    expect(baseCss).toContain('font-family: var(--font-sans)');
  });

  it('renders LandingPage with Radix Tabs, Radix Dialog, Lucide icons, and PeekstaLogo SVG in DOM', () => {
    const { container } = render(
      React.createElement(
        TooltipProvider,
        { delayDuration: 200 },
        React.createElement(LandingPage, { onEnter: () => {}, onDemo: () => {} })
      )
    );

    // PeekstaLogo SVG
    const logoSvg = container.querySelector('svg.peeksta-logo-mark');
    expect(logoSvg).not.toBeNull();
    expect(logoSvg.querySelector('rect')).toHaveAttribute('fill', '#4A154B');

    // Lucide SVG icons
    const lucideSvgs = container.querySelectorAll('svg.lucide');
    expect(lucideSvgs.length).toBeGreaterThan(0);

    // Radix Tabs in DOM
    const tablist = screen.getByRole('tablist');
    expect(tablist).toBeInTheDocument();
    const dmsTab = screen.getByRole('tab', { name: 'DMs' });
    fireEvent.click(dmsTab);
    expect(dmsTab).toHaveAttribute('data-state', 'active');

    // Radix Dialog in DOM
    fireEvent.click(screen.getByRole('button', { name: /^Privacy Policy$/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelector('[role="tablist"]')).not.toBeNull();
    expect(dialog.querySelector('[data-state="active"]')).not.toBeNull();
  });

  it('renders App in demo mode with PeekstaLogo SVG, Lucide icons, Radix Tabs, and Radix Dialog', async () => {
    const { container } = render(
      React.createElement(
        TooltipProvider,
        { delayDuration: 200 },
        React.createElement(App, { initialDemo: true, onBackToLanding: () => {} })
      )
    );

    expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();

    expect(container.querySelector('svg.peeksta-logo-mark')).not.toBeNull();
    expect(container.querySelectorAll('svg.lucide').length).toBeGreaterThan(0);

    // AudienceOverview Radix preview tabs
    const previewTabs = screen.getByRole('tablist', { name: /Audience preview segments/i });
    expect(previewTabs).toBeInTheDocument();
    const mutualsTab = screen.getByRole('tab', { name: /Mutuals \(/i });
    fireEvent.click(mutualsTab);
    expect(mutualsTab).toHaveAttribute('data-state', 'active');

    // Open Security Audit Radix Dialog
    fireEvent.click(screen.getByRole('button', { name: /Security Audit/i }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelectorAll('svg.lucide').length).toBeGreaterThan(0);
  });
});
