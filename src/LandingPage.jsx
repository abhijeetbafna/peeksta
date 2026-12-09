import { useState, useEffect } from 'react';
import './LandingPage.css';
import LegalPolicyModal from './LegalPolicyModal.jsx';

const PeekstaMark = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="6" fill="#4a154b" />
    <circle cx="12" cy="12" r="5" stroke="#ffffff" strokeWidth="2.2" />
    <circle cx="12" cy="12" r="2" fill="#ffffff" />
  </svg>
);

const PREVIEW_VIEWS = {
  reciprocity: {
    metrics: [
      { value: '1,284', label: 'Mutual Connections' },
      { value: '142', label: 'Non-Followers' }
    ],
    rows: [
      { handle: '@design_weekly', tag: 'Mutual' },
      { handle: '@studio_archive', tag: 'VIP Whitelist' }
    ]
  },
  dms: {
    metrics: [
      { value: '1,420', label: 'Top Thread Messages' },
      { value: '14m', label: 'Median Reply Speed' }
    ],
    rows: [
      { handle: '@alexperez', tag: 'Active Streak' },
      { handle: '@sarah_adams', tag: 'Voice Notes' }
    ]
  },
  security: {
    metrics: [
      { value: '94%', label: 'Privacy Health' },
      { value: '2FA', label: 'Verified Active' }
    ],
    rows: [
      { handle: 'Local IndexedDB', tag: 'Zero Uploads' },
      { handle: 'Exported ZIP', tag: 'In-Memory Only' }
    ]
  }
};

export default function LandingPage({ onEnter, onEnterApp, onDemo, onLoadDemo }) {
  const [policyTab, setPolicyTab] = useState(null);
  const [previewTab, setPreviewTab] = useState('reciprocity');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleEnter = () => {
    const fn = onEnter || onEnterApp;
    if (fn) fn();
  };

  const handleDemo = () => {
    const fn = onDemo || onLoadDemo;
    if (fn) fn();
  };

  const activePreview = PREVIEW_VIEWS[previewTab];

  return (
    <div className="sl-landing">
      <header className={`sl-nav ${isScrolled ? 'is-scrolled' : ''}`} role="banner">
        <div className="sl-nav-inner">
          <a href="#top" className="sl-brand">
            <PeekstaMark />
            <span>Peeksta</span>
          </a>

          <nav className="sl-nav-links" aria-label="Primary navigation">
            <a href="#features" className="sl-nav-link">Features</a>
            <button
              type="button"
              className="sl-nav-link-btn"
              onClick={() => setPolicyTab('privacy')}
            >
              Privacy
            </button>
            <button
              type="button"
              className="sl-nav-link-btn"
              onClick={() => setPolicyTab('terms')}
            >
              Terms
            </button>
            <button
              type="button"
              className="sl-nav-link-btn"
              onClick={() => setPolicyTab('security')}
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
            <button type="button" className="sl-btn sl-btn-primary" onClick={handleEnter}>
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main id="top" role="main">
        <section className="sl-hero">
          <div className="sl-container sl-hero-grid">
            <div>
              <span className="sl-eyebrow">100% Client-Side Analytics</span>
              <h1 className="sl-hero-title">
                Understand your Instagram network without uploading your data.
              </h1>
              <p className="sl-hero-sub">
                Drop your official Instagram ZIP export into Peeksta to audit follower reciprocity,
                DM milestones, and account security—all processed locally in your browser.
              </p>

              <div className="sl-hero-ctas">
                <button type="button" className="sl-btn sl-btn-primary" onClick={handleDemo}>
                  Try Interactive Demo
                </button>
                <button type="button" className="sl-btn sl-btn-secondary" onClick={handleEnter}>
                  Upload Instagram ZIP
                </button>
              </div>

              <p className="sl-hero-note" id="privacy">
                Zero server uploads. Zero tracking.{' '}
                <button
                  type="button"
                  className="sl-inline-link-btn"
                  onClick={() => setPolicyTab('privacy')}
                >
                  Read our Privacy Policy
                </button>
                .
              </p>
            </div>

            <div className="sl-mockup" aria-label="Interactive workspace preview">
              <div className="sl-mockup-bar">
                <span className="sl-mockup-title">Workspace Preview</span>
                <div className="sl-mockup-tabs" role="tablist" aria-label="Preview modules">
                  {[
                    { id: 'reciprocity', label: 'Audience' },
                    { id: 'dms', label: 'DMs' },
                    { id: 'security', label: 'Security' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={previewTab === tab.id}
                      className={`sl-mockup-tab ${previewTab === tab.id ? 'is-active' : ''}`}
                      onClick={() => setPreviewTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sl-mockup-metrics">
                {activePreview.metrics.map((m) => (
                  <div key={m.label} className="sl-mockup-metric">
                    <div className="sl-mockup-metric-val">{m.value}</div>
                    <div className="sl-mockup-metric-lbl">{m.label}</div>
                  </div>
                ))}
              </div>
              <div className="sl-mockup-rows">
                {activePreview.rows.map((r) => (
                  <div key={r.handle} className="sl-mockup-row">
                    <span className="sl-mockup-handle">{r.handle}</span>
                    <span className="sl-mockup-tag">{r.tag}</span>
                  </div>
                ))}
              </div>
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
              <div className="sl-stat-label">Intelligence Modules</div>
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
                <h3>Reciprocity &amp; Fast Review</h3>
                <p>
                  Identify non-followers, fans, and mutuals instantly. Step through accounts with keyboard shortcuts and VIP whitelisting.
                </p>
              </article>
              <article className="sl-feature-card">
                <h3>DM Chat Explorer</h3>
                <p>
                  Search message threads, inspect media, compare conversations side-by-side, and export recap cards.
                </p>
              </article>
              <article className="sl-feature-card">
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
            <button type="button" className="sl-footer-link-btn" onClick={() => setPolicyTab('privacy')}>
              Privacy Policy
            </button>
            <button type="button" className="sl-footer-link-btn" onClick={() => setPolicyTab('terms')}>
              Terms of Service
            </button>
            <button type="button" className="sl-footer-link-btn" onClick={() => setPolicyTab('security')}>
              Security Policy
            </button>
            <a
              href="https://github.com/abhijeetbafna/peeksta"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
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
