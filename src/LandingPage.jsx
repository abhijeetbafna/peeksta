import { useState, useEffect } from 'react';
import './LandingPage.css';
import LegalPolicyModal from './LegalPolicyModal.jsx';
import { PeekstaLogo } from './components/PeekstaLogo';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui';
import {
  IconShield,
  IconUsers,
  IconMessage,
  IconClock,
  IconMenu,
  IconClose,
  IconUpload,
  IconPlay,
  IconArrowUpRight
} from './icons';

const PREVIEW_VIEWS = {
  reciprocity: {
    metrics: [
      { value: '1,284', label: 'Mutual Connections' },
      { value: '142', label: 'Non-Followers' }
    ],
    rows: [
      { handle: '@design_weekly', tag: 'Mutual', tone: 'success' },
      { handle: '@studio_archive', tag: 'VIP Whitelist', tone: 'brand' }
    ]
  },
  dms: {
    metrics: [
      { value: '1,420', label: 'Top Thread Messages' },
      { value: '14m', label: 'Median Reply Speed' }
    ],
    rows: [
      { handle: '@alexperez', tag: 'Active Thread', tone: 'success' },
      { handle: '@sarah_adams', tag: 'Voice Notes', tone: 'info' }
    ]
  },
  security: {
    metrics: [
      { value: '94%', label: 'Privacy Health' },
      { value: '2FA', label: 'Verified Active' }
    ],
    rows: [
      { handle: 'Local IndexedDB', tag: 'Zero Uploads', tone: 'success' },
      { handle: 'Exported ZIP', tag: 'In-Memory Only', tone: 'brand' }
    ]
  }
};

const PREVIEW_TABS = [
  { id: 'reciprocity', label: 'Audience' },
  { id: 'dms', label: 'DMs' },
  { id: 'security', label: 'Security' }
];

export default function LandingPage({ onEnter, onEnterApp, onDemo, onLoadDemo }) {
  const [policyTab, setPolicyTab] = useState(null);
  const [previewTab, setPreviewTab] = useState('reciprocity');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleEnter = () => {
    setMobileMenuOpen(false);
    const fn = onEnter || onEnterApp;
    if (fn) fn();
  };

  const handleDemo = () => {
    setMobileMenuOpen(false);
    const fn = onDemo || onLoadDemo;
    if (fn) fn();
  };

  const openPolicy = (tab) => {
    setMobileMenuOpen(false);
    setPolicyTab(tab);
  };

  return (
    <div className="sl-landing">
      <header className={`sl-nav ${isScrolled ? 'is-scrolled' : ''}`} role="banner">
        <div className="sl-nav-inner">
          <a href="#top" className="sl-brand" aria-label="Peeksta Home">
            <PeekstaLogo size={26} showWordmark={true} wordmarkClassName="sl-brand-wordmark" />
          </a>

          <nav className="sl-nav-links" aria-label="Primary navigation">
            <a href="#features" className="sl-nav-link">Features</a>
            <button
              type="button"
              className="sl-nav-link-btn"
              onClick={() => openPolicy('privacy')}
            >
              Privacy
            </button>
            <button
              type="button"
              className="sl-nav-link-btn"
              onClick={() => openPolicy('terms')}
            >
              Terms
            </button>
            <button
              type="button"
              className="sl-nav-link-btn"
              onClick={() => openPolicy('security')}
            >
              Security
            </button>
            <a
              href="https://github.com/abhijeetbafna/peeksta"
              target="_blank"
              rel="noopener noreferrer"
              className="sl-nav-link"
            >
              GitHub
            </a>
          </nav>

          <div className="sl-nav-actions">
            <button type="button" className="sl-btn sl-btn-primary sl-nav-cta" onClick={handleEnter}>
              Open Workspace
            </button>
            <button
              type="button"
              className="sl-mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="sl-mobile-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <IconClose size={18} /> : <IconMenu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <nav
            id="sl-mobile-drawer"
            className="sl-mobile-drawer"
            aria-label="Mobile navigation"
          >
            <a
              href="#features"
              className="sl-mobile-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Features
            </a>
            <button
              type="button"
              className="sl-mobile-link-btn"
              onClick={() => openPolicy('privacy')}
            >
              Privacy
            </button>
            <button
              type="button"
              className="sl-mobile-link-btn"
              onClick={() => openPolicy('terms')}
            >
              Terms
            </button>
            <button
              type="button"
              className="sl-mobile-link-btn"
              onClick={() => openPolicy('security')}
            >
              Security
            </button>
            <a
              href="https://github.com/abhijeetbafna/peeksta"
              target="_blank"
              rel="noopener noreferrer"
              className="sl-mobile-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              GitHub
            </a>
          </nav>
        ) : null}
      </header>

      <main id="top" role="main">
        <section className="sl-hero">
          <div className="sl-container sl-hero-grid">
            <div>
              <span className="sl-eyebrow">
                <IconShield size={13} />
                <span>100% Client-Side Analytics</span>
              </span>
              <h1 className="sl-hero-title">
                Understand your Instagram audience and DMs without uploading your data.
              </h1>
              <p className="sl-hero-sub">
                Drop your official Instagram ZIP export into Peeksta to audit follower reciprocity,
                DM milestones, and account security—all processed locally in your browser.
              </p>

              <div className="sl-hero-ctas">
                <button type="button" className="sl-btn sl-btn-primary" onClick={handleDemo}>
                  <IconPlay size={16} />
                  <span>Try Interactive Demo</span>
                </button>
                <button type="button" className="sl-btn sl-btn-outline" onClick={handleEnter}>
                  <IconUpload size={16} />
                  <span>Upload Instagram ZIP</span>
                </button>
              </div>

              <p className="sl-hero-note" id="privacy">
                Zero server uploads. Zero tracking.{' '}
                <button
                  type="button"
                  className="sl-inline-link-btn"
                  onClick={() => openPolicy('privacy')}
                >
                  Read our Privacy Policy
                </button>
                .
              </p>
            </div>

            <div className="sl-mockup" aria-label="Interactive workspace preview">
              <Tabs value={previewTab} onValueChange={setPreviewTab}>
                <div className="sl-mockup-bar">
                  <span className="sl-mockup-title">Workspace Preview</span>
                  <TabsList className="sl-mockup-tabs" aria-label="Preview modules">
                    {PREVIEW_TABS.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        className="sl-mockup-tab"
                        onClick={() => setPreviewTab(tab.id)}
                      >
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                {PREVIEW_TABS.map((tab) => {
                  const view = PREVIEW_VIEWS[tab.id];
                  return (
                    <TabsContent key={tab.id} value={tab.id}>
                      <div className="sl-mockup-metrics">
                        {view.metrics.map((m) => (
                          <div key={m.label} className="sl-mockup-metric">
                            <div className="sl-mockup-metric-val">{m.value}</div>
                            <div className="sl-mockup-metric-lbl">{m.label}</div>
                          </div>
                        ))}
                      </div>
                      <div className="sl-mockup-rows">
                        {view.rows.map((r) => (
                          <div key={r.handle} className="sl-mockup-row">
                            <span className="sl-mockup-handle">{r.handle}</span>
                            <span className={`sl-mockup-tag tone-${r.tone}`}>{r.tag}</span>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>
          </div>
        </section>

        <section className="sl-stats" aria-label="Key metrics">
          <div className="sl-container sl-stats-grid">
            <div className="sl-stat-card">
              <div className="sl-stat-num">100%</div>
              <div className="sl-stat-label">Browser-Side Processing</div>
              <p className="sl-stat-desc">
                Your ZIP archive is parsed in memory with JSZip. Nothing ever leaves your device.
              </p>
            </div>
            <div className="sl-stat-card">
              <div className="sl-stat-num">0</div>
              <div className="sl-stat-label">Logins or Passwords</div>
              <p className="sl-stat-desc">
                Never hand over your Instagram credentials. Works strictly with official data exports.
              </p>
            </div>
            <div className="sl-stat-card">
              <div className="sl-stat-num">5</div>
              <div className="sl-stat-label">Local Audit Modules</div>
              <p className="sl-stat-desc">
                Reciprocity audit, DM chat explorer, Time Machine diffs, engagement hub, and security scorecard.
              </p>
            </div>
          </div>
        </section>

        <section className="sl-features" id="features">
          <div className="sl-container">
            <div className="sl-section-head">
              <h2 className="sl-section-title">Built for clarity, not clutter.</h2>
              <p className="sl-section-sub">
                Every tool you need to audit your audience and message history in one calm workspace.
              </p>
            </div>

            <div className="sl-features-grid">
              <article className="sl-feature-card">
                <div className="sl-feature-icon">
                  <IconUsers size={20} />
                </div>
                <h3>Reciprocity &amp; Fast Review</h3>
                <p>
                  Identify non-followers, fans, and mutuals instantly. Step through accounts with keyboard shortcuts and VIP whitelisting.
                </p>
              </article>
              <article className="sl-feature-card">
                <div className="sl-feature-icon">
                  <IconMessage size={20} />
                </div>
                <h3>DM Chat Explorer</h3>
                <p>
                  Search message threads, inspect shared media, compare conversations side-by-side, and export recap cards.
                </p>
              </article>
              <article className="sl-feature-card">
                <div className="sl-feature-icon">
                  <IconClock size={20} />
                </div>
                <h3>Time Machine &amp; Security</h3>
                <p>
                  Save local IndexedDB snapshots to track unfollows over time and audit your account security posture.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="sl-footer" role="contentinfo">
        <div className="sl-container sl-footer-inner">
          <div>
            <div className="sl-footer-brand">Peeksta</div>
            <p className="sl-footer-copy">Open-source, client-side Instagram audience analytics.</p>
          </div>

          <div className="sl-footer-links">
            <button type="button" className="sl-footer-link-btn" onClick={() => openPolicy('privacy')}>
              Privacy Policy
            </button>
            <button type="button" className="sl-footer-link-btn" onClick={() => openPolicy('terms')}>
              Terms of Service
            </button>
            <button type="button" className="sl-footer-link-btn" onClick={() => openPolicy('security')}>
              Security Policy
            </button>
            <a
              href="https://github.com/abhijeetbafna/peeksta"
              target="_blank"
              rel="noopener noreferrer"
              className="sl-footer-ext"
            >
              <span>GitHub</span>
              <IconArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </footer>

      <LegalPolicyModal
        activeTab={policyTab}
        onClose={() => setPolicyTab(null)}
        onSelectTab={setPolicyTab}
      />
    </div>
  );
}
