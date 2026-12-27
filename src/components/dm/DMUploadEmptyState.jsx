import { useRef, useState } from 'react';
import {
  IconArrowLeft,
  IconMessage,
  IconMoon,
  IconShield,
  IconSun,
  IconUpload,
  IconAtSign
} from '../../icons';
import { Tooltip } from '../ui/Tooltip';

export function DMUploadEmptyState({
  isInline = false,
  isUploading = false,
  theme = 'dark',
  onToggleTheme,
  onUploadFiles,
  onClose
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [partnerHandle, setPartnerHandle] = useState('');
  const fileInputRef = useRef(null);

  const normalizedHandle = partnerHandle.trim().replace(/^@+/, '').replace(/\s+/g, '');

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="dm-empty-wrap">
      {!isInline && (
        <header className="dm-empty-modal-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {onClose && (
              <button
                type="button"
                className="dm-pill-btn"
                onClick={onClose}
              >
                <IconArrowLeft size={14} />
                <span>Back to App</span>
              </button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="dm-sidebar-badge" style={{ width: '28px', height: '28px' }}>
                <IconMessage size={15} />
              </div>
              <span style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--chat-ink)' }}>
                Instagram DM Studio
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--status-success-soft)',
                border: '1px solid var(--status-success-border)',
                color: 'var(--status-success)',
                fontSize: '11.5px',
                fontWeight: 600
              }}
            >
              <IconShield size={13} />
              100% On-Device
            </span>

            {onToggleTheme && (
              <Tooltip content={theme === 'dark' ? 'Switch to Light Chat Theme' : 'Switch to Dark Chat Theme'}>
                <button
                  type="button"
                  className="dm-icon-btn"
                  aria-label="Toggle chat theme"
                  onClick={onToggleTheme}
                >
                  {theme === 'dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
                </button>
              </Tooltip>
            )}
          </div>
        </header>
      )}

      <div className="dm-empty-center">
        <div className="dm-empty-hero-icon">
          <IconUpload size={28} />
        </div>

        <h2
          style={{
            margin: '0 0 8px',
            fontFamily: 'var(--font-display)',
            fontSize: '26px',
            fontWeight: 800,
            color: 'var(--chat-ink)',
            letterSpacing: '-0.02em'
          }}
        >
          Import Instagram DM Export
        </h2>

        <p
          style={{
            margin: '0 0 24px',
            maxWidth: '540px',
            fontSize: '14px',
            lineHeight: 1.6,
            color: 'var(--chat-muted)'
          }}
        >
          Drop your Instagram <code>messages.zip</code> archive or <code>message_1.json</code> files to inspect full chat timelines, voice notes, photos, and unredacted edit logs locally.
        </p>

        <div style={{ width: '100%', maxWidth: '420px', margin: '0 auto 16px', textAlign: 'left' }}>
          <label
            htmlFor="dm-import-handle-input"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--chat-ink)',
              marginBottom: '6px'
            }}
          >
            <IconAtSign size={13} />
            <span>Partner&apos;s Instagram @handle (optional)</span>
          </label>
          <input
            id="dm-import-handle-input"
            type="text"
            className="pk-input"
            placeholder="e.g. jordan.lee (for exact profile picture)"
            value={partnerHandle}
            onChange={(e) => setPartnerHandle(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
          />
        </div>

        <div
          className={`dm-dropzone ${isDragging ? 'is-dragging' : ''}`}
          role="button"
          tabIndex={0}
          aria-label="Drop or select Instagram messages archive"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer?.files?.length && onUploadFiles) {
              onUploadFiles(e.dataTransfer.files, normalizedHandle || undefined);
            }
          }}
          onClick={openFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
        >
          <span
            className="dm-pill-btn dm-pill-btn--primary"
            style={{
              height: '40px',
              padding: '0 22px',
              fontSize: '13.5px',
              marginBottom: '12px'
            }}
          >
            <IconUpload size={15} />
            <span>{isUploading ? 'Parsing Archive...' : 'Select ZIP or JSON File'}</span>
          </span>

          <div style={{ fontSize: '13px', color: 'var(--chat-muted)', fontWeight: 500 }}>
            or drag and drop files directly here
          </div>

          <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)', marginTop: '8px', opacity: 0.85 }}>
            Supports Instagram <code>messages.zip</code> archives &amp; <code>message_1.json</code> files
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.json"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files?.length && onUploadFiles) {
                onUploadFiles(e.target.files, normalizedHandle || undefined);
              }
              e.target.value = '';
            }}
          />
        </div>

        <div className="dm-steps-grid">
          <div className="dm-step-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="dm-step-num">1</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--chat-ink)' }}>
                Instagram Settings
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--chat-muted)', margin: 0, lineHeight: 1.45 }}>
              Open <strong>Accounts Center &gt; Your information &gt; Download your information</strong>.
            </p>
          </div>

          <div className="dm-step-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="dm-step-num">2</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--chat-ink)' }}>
                Choose JSON Format
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--chat-muted)', margin: 0, lineHeight: 1.45 }}>
              Select <strong>Messages</strong>, set the format to <strong>JSON</strong>, and download the archive.
            </p>
          </div>

          <div className="dm-step-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="dm-step-num">3</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--chat-ink)' }}>
                Inspect Offline
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--chat-muted)', margin: 0, lineHeight: 1.45 }}>
              Drop <code>messages.zip</code> or extracted JSON files above. Nothing leaves your browser.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DMUploadEmptyState;
