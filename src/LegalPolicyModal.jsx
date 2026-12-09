import { useEffect } from 'react';

const POLICY_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective Date: December 9, 2026',
    sections: [
      {
        heading: '1. 100% Client-Side Architecture (Zero Server Uploads)',
        body: 'Peeksta is engineered as a local-first web application. When you drop or select your official Instagram data export (ZIP or JSON), all parsing, reciprocity calculations, DM thread indexing, and security scoring happen exclusively inside your browser memory using JavaScript and JSZip. Your Instagram files, follower lists, and messages are never transmitted to any Peeksta server.'
      },
      {
        heading: '2. Local Browser Storage (IndexedDB & localStorage)',
        body: 'To support Time Machine snapshots, VIP whitelists, and theme preferences across sessions, Peeksta stores data locally on your device using IndexedDB and localStorage. No cookies are used for advertising or cross-site tracking. You can permanently delete all locally stored snapshots, whitelists, and preferences at any time using the "Clear All Local Data" control in the workspace or by clearing your browser site data.'
      },
      {
        heading: '3. Third-Party Network Requests',
        body: 'Peeksta loads the Inter and JetBrains Mono typefaces from Google Fonts (fonts.googleapis.com and fonts.gstatic.com), which may receive your IP address as part of standard HTTP font delivery. Static assets are served via Netlify, which may retain standard HTTP access logs for DDoS protection and reliability. Optional public profile avatar previews, when requested in the workspace, are fetched via the local/edge proxy without storing user credentials.'
      },
      {
        heading: '4. Your Data Rights (GDPR, UK GDPR, CCPA/CPRA, DPDPA)',
        body: 'Because Peeksta does not collect, store, or process your personal data on remote servers, you retain complete ownership and control on your own device. There is no account to delete and no third-party data broker sharing.'
      }
    ]
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Effective Date: December 9, 2026',
    sections: [
      {
        heading: '1. Permitted Use',
        body: 'Peeksta is an open-source, client-side analytics tool intended solely for analyzing your own official Instagram data export. You are responsible for ensuring your use complies with Instagram’s Terms of Use and all applicable local, state, national, and international laws.'
      },
      {
        heading: '2. No Credentials & No Automation',
        body: 'Peeksta never asks for your Instagram username/password, session cookies, or OAuth tokens, and it does not automate actions (such as following, unfollowing, or messaging) on Instagram on your behalf.'
      },
      {
        heading: '3. Disclaimer of Warranties',
        body: 'Peeksta is provided on an "AS IS" and "AS AVAILABLE" basis under the MIT License, without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, or non-infringement.'
      },
      {
        heading: '4. Limitation of Liability & Consumer Rights',
        body: 'To the maximum extent permitted by law, the authors and contributors shall not be liable for any indirect, incidental, or consequential damages arising from your use of Peeksta. Nothing in these terms limits mandatory consumer protection rights in your jurisdiction.'
      }
    ]
  },
  security: {
    title: 'Security Policy',
    updated: 'Last Updated: December 9, 2026',
    sections: [
      {
        heading: '1. Client-Side Isolation & Sandboxing',
        body: 'All ZIP/JSON parsing runs locally in your browser. External profile links open with rel="noopener noreferrer" to prevent reverse tabnabbing, and no user-supplied HTML is executed.'
      },
      {
        heading: '2. HTTP Security Headers & Transport',
        body: 'Production deployments enforce Strict-Transport-Security (HSTS), Content-Security-Policy (CSP), X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, and restrictive Permissions-Policy headers.'
      },
      {
        heading: '3. Vulnerability Disclosure',
        body: 'If you discover a security vulnerability, please do not post exploit details in a public issue. Report it privately via GitHub Private Vulnerability Reporting on the abhijeetbafna/peeksta repository. We aim to acknowledge reports within 48 hours.'
      }
    ]
  }
};

export default function LegalPolicyModal({ activeTab, onClose, onSelectTab }) {
  useEffect(() => {
    if (!activeTab) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, onClose]);

  if (!activeTab || !POLICY_CONTENT[activeTab]) return null;

  const doc = POLICY_CONTENT[activeTab];

  return (
    <div
      className="sl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sl-policy-title"
      onClick={onClose}
    >
      <div className="sl-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="sl-modal-header">
          <div>
            <h2 id="sl-policy-title" className="sl-modal-title">{doc.title}</h2>
            <p className="sl-modal-subtitle">{doc.updated}</p>
          </div>
          <button
            type="button"
            className="sl-modal-close"
            onClick={onClose}
            aria-label="Close policy dialog"
          >
            ✕
          </button>
        </div>

        <div className="sl-modal-tabs" role="tablist" aria-label="Policy documents">
          {(['privacy', 'terms', 'security']).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              className={`sl-modal-tab ${activeTab === key ? 'is-active' : ''}`}
              onClick={() => onSelectTab(key)}
            >
              {POLICY_CONTENT[key].title}
            </button>
          ))}
        </div>

        <div className="sl-modal-body">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="sl-policy-section">
              <h3>{sec.heading}</h3>
              <p>{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="sl-modal-footer">
          <button type="button" className="sl-btn sl-btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
