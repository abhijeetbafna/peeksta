import { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  ModalHeader,
  ModalBody,
  Button,
  Badge,
  EmptyState
} from './components/ui';
import { UserAvatar } from './components/UserAvatar';
import {
  IconUserCheck,
  IconArrowUpRight,
  IconStar,
  IconChevronLeft,
  IconChevronRight,
  IconCheckCircle,
  IconUsers
} from './icons';

export default function FastReviewQueueModal({
  isOpen,
  onClose,
  accounts = [],
  whitelist = new Set(),
  toggleWhitelist,
  showToast
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewedSet, setReviewedSet] = useState(() => new Set());

  const safeIndex = accounts.length > 0 ? Math.min(currentIndex, accounts.length - 1) : 0;

  const handleClose = useCallback(() => {
    setCurrentIndex(0);
    if (onClose) onClose();
  }, [onClose]);

  const toggleReviewed = useCallback(
    (username, advance = false) => {
      if (!username) return;
      const alreadyReviewed = reviewedSet.has(username);
      setReviewedSet((prev) => {
        const next = new Set(prev);
        if (next.has(username)) next.delete(username);
        else next.add(username);
        return next;
      });
      if (!alreadyReviewed && showToast) {
        showToast(`Marked @${username} as reviewed`);
      }
      if (advance) {
        setCurrentIndex((i) => Math.min(Math.max(0, accounts.length - 1), i + 1));
      }
    },
    [accounts.length, reviewedSet, showToast]
  );

  // Keyboard navigation listener
  useEffect(() => {
    if (!isOpen || !accounts.length) return;

    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;

      const currentAcc = accounts[safeIndex];
      const username = typeof currentAcc === 'string' ? currentAcc : currentAcc?.username;

      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(accounts.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === ' ' || e.key.toLowerCase() === 'o') {
        e.preventDefault();
        if (username) {
          window.open(`https://www.instagram.com/${username}/`, '_blank', 'noopener,noreferrer');
        }
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (username && toggleWhitelist) {
          toggleWhitelist(username);
        }
      } else if (e.key.toLowerCase() === 'u') {
        e.preventDefault();
        if (username) {
          toggleReviewed(username, true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, accounts, safeIndex, toggleWhitelist, toggleReviewed]);

  const currentAccount = accounts[safeIndex];
  const username = typeof currentAccount === 'string' ? currentAccount : currentAccount?.username || '';
  const name = typeof currentAccount === 'string' ? '' : currentAccount?.name || '';
  const isVip = Boolean(username && whitelist?.has(username.toLowerCase()));
  const isReviewed = Boolean(username && reviewedSet.has(username));

  const progressPercent = accounts.length > 0 ? Math.round((reviewedSet.size / accounts.length) * 100) : 0;

  const kbdStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2px 6px',
    borderRadius: 'var(--radius-xs)',
    backgroundColor: 'var(--surface-elevated)',
    border: '1px solid var(--border-strong)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--ink-primary)'
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="580px"
      ariaLabel="Fast Review Queue"
    >
      <ModalHeader
        title="Fast Review & Unfollow Queue"
        subtitle="Keyboard-driven triage for non-followers"
        icon={<IconUserCheck size={18} />}
        onClose={handleClose}
        closeLabel="Close fast review queue"
      />

      <ModalBody style={{ textAlign: 'center' }}>
        {/* Progress bar */}
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--ink-secondary)',
              marginBottom: '6px'
            }}
          >
            <span>
              Progress: {reviewedSet.size} of {accounts.length} reviewed
            </span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{progressPercent}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: '6px',
              backgroundColor: 'var(--surface-subtle)',
              borderRadius: 'var(--radius-pill)',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                backgroundColor: 'var(--brand-primary)',
                borderRadius: 'var(--radius-pill)',
                transition: 'width 280ms cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            />
          </div>
        </div>

        {currentAccount ? (
          <div
            style={{
              padding: '24px 20px',
              backgroundColor: 'var(--surface-canvas)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <UserAvatar username={username} name={name} size={72} />
            </div>

            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--ink-primary)'
              }}
            >
              {name || username}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                color: 'var(--ink-secondary)',
                marginTop: '3px'
              }}
            >
              @{username}
            </div>

            {(isVip || isReviewed) && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                {isVip && (
                  <Badge tone="warning" size="sm">
                    <IconStar size={11} filled={true} />
                    Protected VIP
                  </Badge>
                )}
                {isReviewed && (
                  <Badge tone="success" size="sm">
                    <IconCheckCircle size={11} />
                    Marked as Reviewed
                  </Badge>
                )}
              </div>
            )}

            {/* Actions */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                justifyContent: 'center',
                marginTop: '20px',
                flexWrap: 'wrap'
              }}
            >
              <a
                href={`https://www.instagram.com/${username}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="pk-btn pk-btn-primary pk-btn-sm"
              >
                Open on Instagram
                <IconArrowUpRight size={13} />
              </a>

              <Button
                variant={isVip ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => toggleWhitelist && toggleWhitelist(username)}
              >
                <IconStar size={13} filled={isVip} />
                {isVip ? 'Starred as VIP (S)' : 'Star VIP (S)'}
              </Button>

              <Button
                variant={isReviewed ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => toggleReviewed(username, false)}
              >
                <IconCheckCircle size={13} />
                {isReviewed ? 'Undo Review (U)' : 'Mark Reviewed (U)'}
              </Button>
            </div>

            {/* Navigation Arrows */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '18px',
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '14px',
                gap: '8px'
              }}
            >
              <Button
                variant="outline"
                size="sm"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                <IconChevronLeft size={14} />
                Previous (K)
              </Button>

              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--ink-secondary)',
                  fontWeight: 600
                }}
              >
                {safeIndex + 1} of {accounts.length}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={safeIndex >= accounts.length - 1}
                onClick={() => setCurrentIndex((i) => Math.min(accounts.length - 1, i + 1))}
              >
                Next (J)
                <IconChevronRight size={14} />
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<IconUsers size={20} />}
            title="No accounts in queue"
            description="All non-followers have been cleared or none were detected in this dataset."
          />
        )}

        {/* Keyboard shortcut legend */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '12px',
            color: 'var(--ink-secondary)',
            backgroundColor: 'var(--surface-subtle)',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <strong style={{ color: 'var(--ink-primary)' }}>Shortcuts:</strong>
          <span><kbd style={kbdStyle}>J</kbd> / <kbd style={kbdStyle}>→</kbd> Next</span>
          <span><kbd style={kbdStyle}>K</kbd> / <kbd style={kbdStyle}>←</kbd> Prev</span>
          <span><kbd style={kbdStyle}>Space</kbd> / <kbd style={kbdStyle}>O</kbd> Open</span>
          <span><kbd style={kbdStyle}>S</kbd> VIP</span>
          <span><kbd style={kbdStyle}>U</kbd> Reviewed</span>
        </div>
      </ModalBody>
    </Modal>
  );
}
