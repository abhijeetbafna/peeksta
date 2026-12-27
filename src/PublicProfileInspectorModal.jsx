import { useEffect, useState } from 'react';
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
  IconSearch,
  IconArrowUpRight,
  IconMessage,
  IconUserCheck,
  IconUsers,
  IconStar,
  IconShield,
  IconVideo,
  IconImage
} from './icons';

function getCleanHandle(nameStr) {
  if (!nameStr) return '';
  const s = String(nameStr).trim();
  const match = s.match(/@?([a-zA-Z0-9_.]+)/);
  if (match && match[1]) {
    return match[1].toLowerCase();
  }
  return s.toLowerCase().replace(/[\s(),]+/g, '');
}

export default function PublicProfileInspectorModal({
  isOpen = false,
  onClose,
  initialUsername = '',
  threads = [],
  followingList = [],
  followersList = [],
  closeFriendsList = [],
  blockedList = [],
  handleOverrides = {},
  userHandles = {},
  onSelectThread,
  isDark,
  chatTheme
}) {
  const resolveInputHandle = (raw) => {
    const str = raw ? String(raw).trim() : '';
    if (!str) return '';
    const lower = str.toLowerCase();
    if (userHandles[lower]) return userHandles[lower];
    const matched = threads.find((t) => t && String(t.title || '').trim().toLowerCase() === lower);
    if (matched && handleOverrides[matched.threadKey]) return handleOverrides[matched.threadKey];
    return str;
  };

  const [searchHandle, setSearchHandle] = useState(() => resolveInputHandle(initialUsername));
  const [activeHandle, setActiveHandle] = useState(() => resolveInputHandle(initialUsername));
  const [prevSyncKey, setPrevSyncKey] = useState(`${isOpen}:${initialUsername}`);
  const [profileMeta, setProfileMeta] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const syncKey = `${isOpen}:${initialUsername}`;
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (isOpen) {
      const next = resolveInputHandle(initialUsername);
      setSearchHandle(next);
      setActiveHandle(next);
      setProfileMeta(null);
    }
  }

  const resolvedChatTheme =
    chatTheme ?? (isDark === true ? 'dark' : isDark === false ? 'light' : undefined);
  const darkSurface = resolvedChatTheme === 'dark';

  const currentHandle = getCleanHandle(activeHandle);

  useEffect(() => {
    if (!isOpen || !currentHandle) return;
    let cancelled = false;
    setProfileLoading(true);
    fetch(`/api/profile?username=${encodeURIComponent(currentHandle)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setProfileMeta(data);
      })
      .catch(() => {
        if (!cancelled) setProfileMeta(null);
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentHandle]);

  // Cross-reference in local state
  const matchedThread = currentHandle
    ? threads.find((t) => {
        if (!t) return false;
        const titleClean = getCleanHandle(t.title);
        const keyClean = getCleanHandle(t.threadKey);
        return titleClean === currentHandle || keyClean === currentHandle;
      })
    : null;

  const getAccountIdentifier = (u) => {
    if (!u) return '';
    return typeof u === 'string' ? u : u.username || u.value || u.name || '';
  };

  const isFollowing = Boolean(
    currentHandle &&
      followingList.some((u) => getCleanHandle(getAccountIdentifier(u)) === currentHandle)
  );
  const isFollower = Boolean(
    currentHandle &&
      followersList.some((u) => getCleanHandle(getAccountIdentifier(u)) === currentHandle)
  );
  const isCloseFriend = Boolean(
    currentHandle &&
      closeFriendsList.some((u) => getCleanHandle(getAccountIdentifier(u)) === currentHandle)
  );
  const isBlocked = Boolean(
    currentHandle &&
      blockedList.some((u) => getCleanHandle(getAccountIdentifier(u)) === currentHandle)
  );

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    const cleaned = getCleanHandle(searchHandle);
    setActiveHandle(cleaned || searchHandle.trim());
  };

  const igProfileUrl = currentHandle ? `https://www.instagram.com/${currentHandle}/` : '';
  const igReelsUrl = currentHandle ? `https://www.instagram.com/${currentHandle}/reels/` : '';
  const igStoriesUrl = currentHandle ? `https://www.instagram.com/stories/${currentHandle}/` : '';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="560px"
      chatTheme={resolvedChatTheme}
      ariaLabel="Instagram Profile Inspector"
    >
      <ModalHeader
        title="Instagram Profile Inspector"
        subtitle="Inspect handles against your local export and open public links"
        icon={<IconSearch size={18} />}
        onClose={onClose}
        closeLabel="Close profile inspector"
      />

      <ModalBody style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Username Search Form */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <span
              style={{
                position: 'absolute',
                left: '13px',
                color: 'var(--ink-muted)',
                display: 'inline-flex',
                pointerEvents: 'none'
              }}
            >
              <IconSearch size={15} />
            </span>
            <input
              type="text"
              className="pk-input"
              aria-label="Instagram username to inspect"
              placeholder="Enter @username to inspect..."
              value={searchHandle}
              onChange={(e) => setSearchHandle(e.target.value)}
              style={{ paddingLeft: '38px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
            />
          </div>
          <Button type="submit" variant="primary" size="md">
            Inspect
          </Button>
        </form>

        {currentHandle ? (
          <>
            {/* Profile Card Summary Box */}
            <div
              style={{
                backgroundColor: 'var(--surface-canvas)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-xl)',
                padding: '24px',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  backgroundColor: 'var(--brand-primary)'
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                <UserAvatar
                  username={currentHandle}
                  title={currentHandle}
                  size={78}
                  isDark={darkSurface}
                />
              </div>

              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '19px',
                  fontWeight: 700,
                  color: 'var(--ink-primary)',
                  margin: '0 0 4px'
                }}
              >
                @{currentHandle}
              </h2>
              {profileMeta?.displayName && (
                <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '4px' }}>
                  {profileMeta.displayName}
                </div>
              )}
              <p style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', margin: '0 0 12px' }}>
                {profileLoading
                  ? 'Fetching public profile details...'
                  : 'Public Profile & Local Archive Cross-Reference'}
              </p>

              {(profileMeta?.followers || profileMeta?.following || profileMeta?.posts) && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '18px',
                    marginBottom: '12px',
                    flexWrap: 'wrap'
                  }}
                >
                  {profileMeta.posts && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink-primary)' }}>{profileMeta.posts}</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>Posts</div>
                    </div>
                  )}
                  {profileMeta.followers && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink-primary)' }}>{profileMeta.followers}</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>Followers</div>
                    </div>
                  )}
                  {profileMeta.following && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink-primary)' }}>{profileMeta.following}</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>Following</div>
                    </div>
                  )}
                </div>
              )}

              {profileMeta?.bio && (
                <div
                  style={{
                    fontSize: '12px',
                    color: 'var(--ink-secondary)',
                    background: 'var(--surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '8px 12px',
                    marginBottom: '14px',
                    lineHeight: 1.45,
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {profileMeta.bio}
                </div>
              )}

              {/* Relationship Status Badges */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom: '20px'
                }}
              >
                {isFollowing && (
                  <Badge tone="success" size="sm">
                    <IconUserCheck size={12} /> You Follow
                  </Badge>
                )}
                {isFollower && (
                  <Badge tone="info" size="sm">
                    <IconUsers size={12} /> Follows You
                  </Badge>
                )}
                {isCloseFriend && (
                  <Badge tone="warning" size="sm">
                    <IconStar size={12} filled={true} /> Close Friend
                  </Badge>
                )}
                {isBlocked && (
                  <Badge tone="danger" size="sm">
                    <IconShield size={12} /> Blocked
                  </Badge>
                )}
                {!isFollowing && !isFollower && !isCloseFriend && !isBlocked && (
                  <Badge tone="neutral" size="sm">
                    Not matched in local connection lists
                  </Badge>
                )}
              </div>

              {/* Direct Instagram Links */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: '10px'
                }}
              >
                <a
                  href={igProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pk-btn pk-btn-primary pk-btn-md"
                >
                  <span>Open Profile</span>
                  <IconArrowUpRight size={14} />
                </a>

                <a
                  href={igReelsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pk-btn pk-btn-outline pk-btn-md"
                >
                  <IconVideo size={14} />
                  <span>Posts & Reels</span>
                </a>

                <a
                  href={igStoriesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pk-btn pk-btn-outline pk-btn-md"
                >
                  <IconImage size={14} />
                  <span>Story Link</span>
                </a>
              </div>
            </div>

            {/* Uploaded DM Thread Cross-Reference Card */}
            {matchedThread ? (
              <div
                style={{
                  backgroundColor: 'var(--surface-canvas)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: 'var(--ink-primary)',
                      marginBottom: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <IconMessage size={15} />
                    <span>Found Chat History in Uploaded DMs</span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                    <strong>{matchedThread.messageCount.toLocaleString()}</strong> messages exchanged • Last active{' '}
                    {matchedThread.latestDate || 'Recently'}
                  </div>
                </div>

                {onSelectThread && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onSelectThread(matchedThread.threadKey);
                      if (onClose) onClose();
                    }}
                  >
                    Open Chat
                    <IconArrowUpRight size={13} />
                  </Button>
                )}
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 18px',
                  fontSize: '12.5px',
                  color: 'var(--ink-secondary)',
                  textAlign: 'center'
                }}
              >
                No DM history found for <strong>@{currentHandle}</strong> in uploaded archives.
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={<IconSearch size={20} />}
            title="Look up any Instagram handle"
            description="Enter an @username above to check your local follower, close friend, block, and DM history cross-references."
          />
        )}

        {/* Privacy Note */}
        <div
          style={{
            fontSize: '11.5px',
            color: 'var(--ink-muted)',
            lineHeight: 1.45,
            textAlign: 'center'
          }}
        >
          <strong>Privacy Note:</strong> Cross-references run 100% locally against your loaded export. Opening
          Instagram links opens Instagram directly in a new tab.
        </div>
      </ModalBody>
    </Modal>
  );
}
