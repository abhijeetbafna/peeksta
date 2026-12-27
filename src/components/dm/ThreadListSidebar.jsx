import { useMemo, useRef } from 'react';
import {
  IconClose,
  IconImage,
  IconMessage,
  IconMusic,
  IconSearch,
  IconShield,
  IconUpload
} from '../../icons';
import { UserAvatar } from '../UserAvatar';
import { Tooltip } from '../ui/Tooltip';

function isSystemSnippet(content) {
  if (!content || typeof content !== 'string') return false;
  const trimmed = content.trim();
  return (
    /^Reacted .* to /i.test(trimmed) ||
    /^Liked a message/i.test(trimmed) ||
    /^Liked a photo/i.test(trimmed) ||
    /^Liked a video/i.test(trimmed) ||
    /^Sent an attachment/i.test(trimmed)
  );
}

export function HighlightSearchText({ text, query }) {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={i}
            style={{
              background: 'var(--status-warning-soft)',
              color: 'var(--status-warning)',
              padding: '0 2px',
              borderRadius: '3px',
              fontWeight: 700
            }}
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

export function ThreadListSidebar({
  threads = [],
  selectedThreadKey,
  onSelectThread,
  threadSearchQuery = '',
  onSearchChange,
  onUploadFiles,
  onSelectGlobalResult,
  theme = 'dark',
  isUploading = false,
  handleOverrides = {},
  userHandles = {}
}) {
  const fileInputRef = useRef(null);
  const isDark = theme === 'dark';

  const queryLower = threadSearchQuery.toLowerCase().trim();

  const filteredThreads = useMemo(() => {
    if (!queryLower) return threads;
    return threads.filter((t) => {
      const titleMatch = (t.title || '').toLowerCase().includes(queryLower);
      const partMatch = (t.participants || []).some((p) => p.toLowerCase().includes(queryLower));
      const msgMatch = (t.messages || []).some((m) => (m.content || '').toLowerCase().includes(queryLower));
      return titleMatch || partMatch || msgMatch;
    });
  }, [threads, queryLower]);

  const { globalResults, globalResultsTotal } = useMemo(() => {
    if (queryLower.length < 2) {
      return { globalResults: [], globalResultsTotal: 0 };
    }
    const matches = [];
    let total = 0;
    for (const t of threads) {
      for (const m of t.messages || []) {
        if ((m.content || '').toLowerCase().includes(queryLower)) {
          total += 1;
          if (matches.length < 60) {
            matches.push({ thread: t, msg: m });
          }
        }
      }
    }
    matches.sort((a, b) => (b.msg.timestamp || 0) - (a.msg.timestamp || 0));
    return { globalResults: matches, globalResultsTotal: total };
  }, [threads, queryLower]);

  return (
    <aside className="dm-sidebar" aria-label="Direct message threads">
      <input
        ref={fileInputRef}
        type="file"
        accept=".zip,.json"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files?.length && onUploadFiles) {
            onUploadFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      <div className="dm-sidebar-header">
        <div className="dm-sidebar-brand">
          <div className="dm-sidebar-badge">
            <IconMessage size={17} />
          </div>
          <div className="dm-sidebar-brand-text">
            <h3 className="dm-sidebar-title">Direct Messages</h3>
            <div className="dm-sidebar-subtitle">
              {threads.length} {threads.length === 1 ? 'conversation' : 'conversations'}
            </div>
          </div>
        </div>

        <div className="dm-sidebar-actions">
          <Tooltip content="Import additional DM export ZIP or JSON">
            <button
              type="button"
              className="dm-pill-btn dm-pill-btn--primary"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <IconUpload size={12} />
              <span>{isUploading ? 'Loading...' : 'Add Export'}</span>
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="dm-sidebar-search-wrap">
        <div className="dm-search-field">
          <IconSearch size={14} />
          <input
            type="text"
            className="dm-search-input"
            placeholder="Search chats & messages..."
            aria-label="Search chats and messages"
            value={threadSearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {threadSearchQuery && (
            <button
              type="button"
              className="dm-clear-btn"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <IconClose size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="dm-thread-list">
        {filteredThreads.length > 0 ? (
          filteredThreads.map((thread) => {
            const isSelected = thread.threadKey === selectedThreadKey;
            const validMsgs = (thread.messages || []).filter((m) => !isSystemSnippet(m.content));
            const latestMsg =
              validMsgs.length > 0
                ? validMsgs[validMsgs.length - 1]
                : thread.messages?.[thread.messages.length - 1] || null;

            const matchCount = queryLower
              ? (thread.messages || []).filter((m) =>
                  (m.content || '').toLowerCase().includes(queryLower)
                ).length
              : 0;

            const snippetText = latestMsg
              ? latestMsg.content ||
                (latestMsg.photos?.length
                  ? 'Photo'
                  : latestMsg.audioFiles?.length
                    ? 'Voice message'
                    : 'Media attachment')
              : 'No messages';

            const overrideHandle =
              handleOverrides[thread.threadKey] ||
              userHandles[String(thread.title || '').trim().toLowerCase()];
            const participantHandle = (thread.participants || []).find((p) => {
              if (!p) return false;
              const trimmed = String(p).trim();
              return trimmed && trimmed.toLowerCase() !== 'you' && !/\s/.test(trimmed);
            });
            const resolvedHandle = overrideHandle || participantHandle || '';

            return (
              <button
                key={thread.threadKey}
                type="button"
                className={`dm-thread-item ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectThread(thread.threadKey)}
              >
                <UserAvatar
                  username={resolvedHandle}
                  title={thread.title}
                  size={40}
                  isDark={isDark}
                />

                <div className="dm-thread-meta">
                  <div className="dm-thread-top">
                    <span className="dm-thread-name">{thread.title}</span>
                    <span className="dm-thread-date">{thread.latestDate || ''}</span>
                  </div>

                  <div className="dm-thread-snippet">{snippetText}</div>

                  <div className="dm-thread-badges">
                    <span className="dm-meta-chip">{thread.messageCount} msgs</span>
                    {matchCount > 0 && (
                      <span className="dm-meta-chip dm-meta-chip--match">
                        <IconSearch size={10} />
                        {matchCount} {matchCount === 1 ? 'match' : 'matches'}
                      </span>
                    )}
                    {thread.photosCount > 0 && (
                      <span className="dm-meta-chip">
                        <IconImage size={10} />
                        {thread.photosCount}
                      </span>
                    )}
                    {thread.audioCount > 0 && (
                      <span className="dm-meta-chip">
                        <IconMusic size={10} />
                        {thread.audioCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          <div style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--chat-muted)', fontSize: '12.5px' }}>
            No matching conversations found.
          </div>
        )}

        {queryLower.length >= 2 && (
          <div className="dm-global-section">
            <div className="dm-global-heading">
              Messages · {globalResultsTotal.toLocaleString()} found
              {globalResultsTotal > globalResults.length ? ` (showing ${globalResults.length})` : ''}
            </div>

            {globalResults.length === 0 ? (
              <div style={{ fontSize: '12px', color: 'var(--chat-muted)', padding: '6px 10px' }}>
                No messages contain &ldquo;{threadSearchQuery.trim()}&rdquo;
              </div>
            ) : (
              globalResults.map(({ thread, msg }) => (
                <button
                  key={`${thread.threadKey}_${msg.id}`}
                  type="button"
                  className="dm-global-result"
                  onClick={() => onSelectGlobalResult(thread, msg)}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                      fontSize: '11px',
                      marginBottom: '2px'
                    }}
                  >
                    <strong
                      style={{
                        color: 'var(--chat-ink)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {thread.title}
                    </strong>
                    <span style={{ color: 'var(--chat-muted)', whiteSpace: 'nowrap' }}>
                      {msg.formattedDate}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--chat-muted)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}
                  >
                    <span style={{ color: 'var(--chat-ink)', fontWeight: 600 }}>{msg.sender}: </span>
                    <HighlightSearchText text={msg.content || ''} query={threadSearchQuery.trim()} />
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="dm-sidebar-footer">
        <IconShield size={13} />
        <span>Processed locally on your device</span>
      </div>
    </aside>
  );
}

export default ThreadListSidebar;
