import { useRef, useState } from 'react';
import { Button, Card, CardBody } from './ui';
import {
  IconUpload,
  IconUsers,
  IconMessage,
  IconPlay,
  IconShield,
  IconAlertTriangle,
  IconClose,
  IconAtSign
} from '../icons';

export function ImportWorkspace({
  loading = false,
  dmThreadsCount = 0,
  importError = null,
  onDismissError,
  onImportFiles,
  onZipUpload,
  onMultiUpload,
  onLoadDemo,
  onOpenDMs
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [partnerHandle, setPartnerHandle] = useState('');
  const universalInputRef = useRef(null);
  const followersInputRef = useRef(null);
  const messagesInputRef = useRef(null);

  const normalizedHandle = partnerHandle.trim().replace(/^@+/, '').replace(/\s+/g, '');

  const handleFilesSelected = async (files, redirectToDms = false) => {
    const fileList = Array.from(files || []);
    if (!fileList.length) return;
    if (onImportFiles) {
      await onImportFiles(fileList, {
        redirectToDms,
        partnerHandle: normalizedHandle || undefined
      });
      return;
    }
    const zipFiles = fileList.filter((f) => f.name.toLowerCase().endsWith('.zip'));
    const otherFiles = fileList.filter((f) => !f.name.toLowerCase().endsWith('.zip'));
    for (const zf of zipFiles) {
      if (onZipUpload) await onZipUpload({ target: { files: [zf] } });
    }
    if (otherFiles.length && onMultiUpload) {
      await onMultiUpload({ target: { files: otherFiles } });
    }
  };

  return (
    <Card className="pk-import-card">
      <CardBody className="pk-import-body">
        <div className="pk-import-header">
          <div className="pk-import-badge">
            <IconShield size={14} />
            <span>100% Local Processing</span>
          </div>
          <h2 className="pk-import-title">Import Instagram Archives</h2>
          <p className="pk-import-subtitle">
            Drop your official Instagram export ZIP or JSON files below. You can load followers,
            direct messages, or a combined archive together—everything stays in browser memory.
          </p>
        </div>

        {importError ? (
          <div
            role="alert"
            className={`pk-import-alert ${importError.tone === 'error' ? 'pk-import-alert--error' : ''}`}
          >
            <IconAlertTriangle size={18} className="pk-import-alert-icon" />
            <div className="pk-import-alert-body">
              <div className="pk-import-alert-title">{importError.title}</div>
              {importError.detail ? (
                <div className="pk-import-alert-detail">{importError.detail}</div>
              ) : null}
            </div>
            {onDismissError ? (
              <button
                type="button"
                className="pk-import-alert-dismiss"
                aria-label="Dismiss import error"
                onClick={onDismissError}
              >
                <IconClose size={15} />
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Optional Instagram @handle input for accurate avatar lookups */}
        <div className="pk-handle-field">
          <label htmlFor="pk-import-handle-input" className="pk-handle-label">
            <IconAtSign size={13} />
            <span>Instagram @handle (optional)</span>
          </label>
          <input
            id="pk-import-handle-input"
            type="text"
            className="pk-input pk-handle-input"
            placeholder="e.g. jordan.lee (used to fetch the exact profile photo)"
            value={partnerHandle}
            onChange={(e) => setPartnerHandle(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <p className="pk-handle-hint">
            DM exports often store only display names. Providing the exact @handle prevents mismatched avatars.
          </p>
        </div>

        {/* Unified Primary Dropzone */}
        <div
          className={`bento-dropzone ${isDragging ? 'dragging' : ''}`}
          role="button"
          tabIndex={0}
          aria-label="Drop or select Instagram ZIP or JSON files"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={async (e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer?.files?.length) {
              await handleFilesSelected(e.dataTransfer.files);
            }
          }}
          onClick={() => universalInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              universalInputRef.current?.click();
            }
          }}
        >
          <div className="pk-dropzone-icon">
            <IconUpload size={26} />
          </div>
          <div className="pk-dropzone-heading">
            {loading ? 'Processing archive...' : 'Drop any Instagram ZIP or JSON archive here'}
          </div>
          <div className="pk-dropzone-hint">
            Supports combined exports, followers/following JSONs, and inbox message threads
          </div>
          <input
            ref={universalInputRef}
            type="file"
            accept=".zip,.json"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              e.target.value = '';
              handleFilesSelected(files);
            }}
          />
        </div>

        {/* Direct File-Picker Quick Triggers */}
        <div className="pk-import-pickers">
          <Button
            variant="outline"
            size="md"
            disabled={loading}
            onClick={() => followersInputRef.current?.click()}
          >
            <IconUsers size={15} />
            <span>Followers ZIP / JSON</span>
          </Button>
          <input
            ref={followersInputRef}
            type="file"
            accept=".zip,.json"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              e.target.value = '';
              handleFilesSelected(files);
            }}
          />

          <Button
            variant="outline"
            size="md"
            disabled={loading}
            onClick={() => messagesInputRef.current?.click()}
          >
            <IconMessage size={15} />
            <span>Messages ZIP / JSON</span>
          </Button>
          <input
            ref={messagesInputRef}
            type="file"
            accept=".zip,.json"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              e.target.value = '';
              handleFilesSelected(files, true);
            }}
          />

          {dmThreadsCount > 0 && onOpenDMs ? (
            <Button variant="secondary" size="md" onClick={onOpenDMs}>
              <IconMessage size={15} />
              <span>Open DM Studio ({dmThreadsCount})</span>
            </Button>
          ) : null}
        </div>

        <div className="pk-import-divider">
          <span>or explore with sample data</span>
        </div>

        <div className="pk-import-demo-row">
          <Button variant="primary" size="md" onClick={onLoadDemo}>
            <IconPlay size={15} />
            <span>Load Sample Demo</span>
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

export default ImportWorkspace;
