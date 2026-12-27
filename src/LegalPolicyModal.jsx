import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Button
} from './components/ui';
import { IconShield } from './icons';

const POLICY_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective Date: December 27, 2026',
    sections: [
      {
        heading: '1. 100% Client-Side Architecture (Zero Server Uploads)',
        body: 'Peeksta is engineered as a local-first web application. When you drop or select your official Instagram data export (ZIP or JSON), all parsing, reciprocity calculations, DM thread indexing, analytics, and security scoring happen exclusively inside your browser memory using JavaScript and JSZip. Your Instagram files, follower lists, and messages are never transmitted to any Peeksta server.'
      },
      {
        heading: '2. Local Browser Storage (IndexedDB & localStorage)',
        body: 'To preserve workspace preferences across sessions, Peeksta stores Time-Machine snapshots in IndexedDB and stores your VIP whitelist, chat theme (peeksta_theme), sidebar collapse states, and optional user-assigned Instagram @handle mappings (peeksta_handle_overrides, peeksta_user_handles) in localStorage. No advertising or tracking cookies are used. Use "Clear all my data" anytime to permanently erase all local data.'
      },
      {
        heading: '3. Local Fonts, Exports & Optional Avatar Previews',
        body: 'Inter, Plus Jakarta Sans, and JetBrains Mono variable fonts are bundled locally via @fontsource-variable packages—zero external font CDN requests are made. HTML, TXT, JSON, CSV, PNG recap cards, and print-ready PDF exports are generated locally on your device. Optional public avatar previews are requested only for exact handles via the local/edge /api/avatar proxy; Peeksta never guesses handles from multi-word display names.'
      },
      {
        heading: '4. Your Data Rights (GDPR, UK GDPR, CCPA/CPRA, DPDPA)',
        body: 'Because Peeksta does not collect, store, or sell your personal data on remote servers, you retain complete ownership and control on your own device. There is no account to delete and no third-party data broker sharing.'
      }
    ]
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Effective Date: December 27, 2026',
    sections: [
      {
        heading: '1. Permitted Use',
        body: 'Peeksta is an open-source, client-side tool intended solely for analyzing your own official Instagram data export. You are responsible for ensuring your use and any exported files (PDF, HTML, TXT, JSON, CSV, PNG) comply with Instagram’s Terms of Use and applicable laws.'
      },
      {
        heading: '2. No Credentials & No Automation',
        body: 'Peeksta never asks for your Instagram password, session cookies, or OAuth tokens, and it does not automate actions (such as following, unfollowing, or messaging) on Instagram on your behalf.'
      },
      {
        heading: '3. User-Assigned Handles & External Links',
        body: 'When you manually assign an Instagram @handle to a DM participant or inspect a profile link, you are responsible for handle accuracy. External links open directly on instagram.com under Instagram’s own terms.'
      },
      {
        heading: '4. Disclaimer of Warranties & Limitation of Liability',
        body: 'Peeksta is provided "AS IS" and "AS AVAILABLE" under the MIT License, without warranties of any kind. To the maximum extent permitted by law, authors and contributors are not liable for any damages arising from use of Peeksta. Mandatory consumer rights remain unaffected.'
      }
    ]
  },
  security: {
    title: 'Security Policy',
    updated: 'Last Updated: December 27, 2026',
    sections: [
      {
        heading: '1. Client-Side Isolation & Sandboxing',
        body: 'All ZIP/JSON parsing (including nested archive unpacking capped at depth 2) runs locally in your browser. Exported HTML/PDF archives escape untrusted content, external links use rel="noopener noreferrer", and zero third-party avatar brokers are used.'
      },
      {
        heading: '2. HTTP Security Headers & Transport',
        body: 'Production deployments enforce Strict-Transport-Security (HSTS), Content-Security-Policy (CSP with font-src \'self\'), X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, and restrictive Permissions-Policy headers.'
      },
      {
        heading: '3. Supply-Chain Checks & Vulnerability Disclosure',
        body: 'CI runs oxlint, Vitest unit/integration tests, Vite production builds, and npm audit (--audit-level=high) on every push and pull request. Report vulnerabilities privately via GitHub Private Vulnerability Reporting on abhijeetbafna/peeksta. We aim to acknowledge reports within 48 hours.'
      }
    ]
  }
};

export default function LegalPolicyModal({ activeTab, onClose, onSelectTab }) {
  const isOpen = Boolean(activeTab && POLICY_CONTENT[activeTab]);
  const resolvedTab = isOpen ? activeTab : 'privacy';
  const doc = POLICY_CONTENT[resolvedTab];

  const handleSelect = (val) => {
    if (onSelectTab && POLICY_CONTENT[val]) {
      onSelectTab(val);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="720px"
      ariaLabel={doc.title}
    >
      <ModalHeader
        title={doc.title}
        subtitle={doc.updated}
        icon={<IconShield size={18} />}
        onClose={onClose}
        closeLabel="Close policy dialog"
      />

      <ModalBody style={{ paddingTop: '14px' }}>
        <Tabs value={resolvedTab} onValueChange={handleSelect}>
          <TabsList aria-label="Policy documents" style={{ marginBottom: '18px' }}>
            {(['privacy', 'terms', 'security']).map((key) => (
              <TabsTrigger
                key={key}
                value={key}
                onClick={() => handleSelect(key)}
              >
                {POLICY_CONTENT[key].title}
              </TabsTrigger>
            ))}
          </TabsList>

          {(['privacy', 'terms', 'security']).map((key) => (
            <TabsContent key={key} value={key}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {POLICY_CONTENT[key].sections.map((sec) => (
                  <section key={sec.heading} className="sl-policy-section">
                    <h3>{sec.heading}</h3>
                    <p>{sec.body}</p>
                  </section>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </ModalBody>

      <ModalFooter>
        <Button variant="primary" size="md" onClick={onClose}>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
