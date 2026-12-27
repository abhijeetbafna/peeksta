import { useMemo, useState } from 'react';
import { computeThreadAnalytics, isReelMessage } from '../../analyticsParser';
import {
  IconArrowLeft,
  IconArrowUpRight,
  IconAtSign,
  IconAward,
  IconClose,
  IconFilm,
  IconImage,
  IconMessage,
  IconMoon,
  IconMusic,
  IconPanelLeftClose,
  IconPanelLeftOpen,
  IconPause,
  IconPlay,
  IconScale,
  IconSearch,
  IconSun,
  IconVideo,
  IconBarChart
} from '../../icons';
import { UserAvatar } from '../UserAvatar';
import { Tooltip } from '../ui/Tooltip';
import { Tabs, TabsList, TabsTrigger } from '../ui/Tabs';
import { HighlightSearchText } from './ThreadListSidebar';
import { MediaVaultView } from './MediaVaultView';
import { ThreadAnalyticsView } from './ThreadAnalyticsView';

function isSystemEvent(content) {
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

const AUDIO_BAR_HEIGHTS = [40, 70, 30, 90, 50, 80, 45, 95, 60, 30, 75, 40, 85];

export function ChatTimeline({
  activeThread,
  threadsCount = 0,
  activeSenders = [],
  mySenderName = '',
  onChangeMySender,
  availableMonthYears = [],
  onJumpToMessage,
  onExportChat,
  showInChatSearch = false,
  onToggleInChatSearch,
  chatSearchQuery = '',
  onChatSearchChange,
  filterType = 'all',
  onFilterChange,
  onOpenProfileInspector,
  onOpenRecap,
  onOpenCompare,
  onToggleTheme,
  onMobileBack,
  dmSidebarCollapsed = false,
  onToggleDmSidebar,
  handleOverrides = {},
  onSaveHandleOverride,
  userHandles = {},
  onSaveUserHandle,
  onClose,
  onNotify,
  isInline = false,
  theme = 'dark',
  mediaUrls = {},
  setPreviewImage,
  handleToggleAudio,
  playingAudioId,
  audioRefs,
  expandedEditsMap = {},
  onToggleEditHistory,
  highlightedMsgId,
  chatMessagesEndRef
}) {
  const isDark = theme === 'dark';
  const [editingHandle, setEditingHandle] = useState(false);
  const [draftHandle, setDraftHandle] = useState('');

  const messagesToDisplay = useMemo(() => {
    if (!activeThread) return [];
    let list = activeThread.messages || [];

    if (filterType === 'media') {
      list = list.filter(
        (m) => (m.photos && m.photos.length > 0) || (m.videos && m.videos.length > 0)
      );
    } else if (filterType === 'reels') {
      list = list.filter((m) => isReelMessage(m));
    } else if (filterType === 'audio') {
      list = list.filter((m) => m.audioFiles && m.audioFiles.length > 0);
    }

    if (chatSearchQuery.trim()) {
      const cq = chatSearchQuery.toLowerCase().trim();
      list = list.filter(
        (m) =>
          (m.content || '').toLowerCase().includes(cq) ||
          (m.sender || '').toLowerCase().includes(cq)
      );
    }

    return list;
  }, [activeThread, filterType, chatSearchQuery]);

  const groupedMessages = useMemo(() => {
    const grouped = [];
    let currentDate = null;
    messagesToDisplay.forEach((msg) => {
      const dateStr = msg.formattedDate || 'Date Unknown';
      if (dateStr !== currentDate) {
        currentDate = dateStr;
        grouped.push({ type: 'date', date: dateStr, key: `date_${dateStr}` });
      }
      grouped.push({ type: 'message', msg, key: msg.id });
    });
    return grouped;
  }, [messagesToDisplay]);

  const analytics = useMemo(() => {
    if (filterType !== 'analytics' || !activeThread) return null;
    return computeThreadAnalytics(activeThread, mySenderName);
  }, [filterType, activeThread, mySenderName]);

  if (!activeThread) {
    return (
      <section className="dm-main" aria-label="Conversation timeline">
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            color: 'var(--chat-muted)',
            padding: '24px'
          }}
        >
          <IconMessage size={28} />
          <p style={{ margin: 0, fontSize: '13.5px' }}>Select a conversation to view messages</p>
        </div>
      </section>
    );
  }

  const resolveSenderHandle = (senderName) => {
    const key = String(senderName || '').trim().toLowerCase();
    if (key && userHandles[key]) return userHandles[key];
    if (senderName && !/\s/.test(String(senderName).trim()) && key !== 'you') {
      return String(senderName).trim().toLowerCase();
    }
    return '';
  };

  const overrideHandle = activeThread
    ? handleOverrides[activeThread.threadKey] ||
      userHandles[String(activeThread.title || '').trim().toLowerCase()] ||
      ''
    : '';
  const participantHandle = (activeThread?.participants || []).find((p) => {
    if (!p) return false;
    const trimmed = String(p).trim();
    const lower = trimmed.toLowerCase();
    const mine = (mySenderName || '').toLowerCase().trim();
    return trimmed && lower !== 'you' && (!mine || lower !== mine) && !/\s/.test(trimmed);
  }) || '';
  const resolvedHandle = overrideHandle || participantHandle || '';
  const inspectHandle = resolvedHandle || activeThread?.title;

  return (
    <section className="dm-main" aria-label={`Conversation with ${activeThread.title}`}>
      {/* Header Row 1: Identity & Primary Controls */}
      <div className="dm-header-row1">
        <div className="dm-header-identity">
          <button
            type="button"
            className="dm-icon-btn dm-mobile-back"
            aria-label="Back to conversations"
            onClick={onMobileBack}
          >
            <IconArrowLeft size={16} />
          </button>

          {onToggleDmSidebar && (
            <Tooltip content={dmSidebarCollapsed ? 'Show conversations list' : 'Hide conversations list'}>
              <button
                type="button"
                className="dm-icon-btn dm-desktop-sidebar-toggle"
                aria-label={dmSidebarCollapsed ? 'Show conversations list' : 'Hide conversations list'}
                aria-pressed={dmSidebarCollapsed}
                onClick={onToggleDmSidebar}
              >
                {dmSidebarCollapsed ? <IconPanelLeftOpen size={15} /> : <IconPanelLeftClose size={15} />}
              </button>
            </Tooltip>
          )}

          <UserAvatar
            username={resolvedHandle}
            title={activeThread.title}
            size={38}
            isDark={isDark}
          />

          <div className="dm-header-identity-text">
            <div className="dm-header-title-row">
              <h4 className="dm-header-title">{activeThread.title}</h4>
              <button
                type="button"
                className="dm-inspect-btn"
                onClick={() => onOpenProfileInspector(inspectHandle)}
                title="Inspect Instagram profile, reels and stories links"
              >
                <IconSearch size={11} />
                <span>Inspect Profile</span>
              </button>

              {onSaveHandleOverride && (
                editingHandle ? (
                  <form
                    className="dm-handle-inline-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      onSaveHandleOverride(activeThread.threadKey, draftHandle);
                      if (onSaveUserHandle) {
                        const partnerSender = activeSenders.find((s) => s !== mySenderName) || activeThread.title;
                        onSaveUserHandle(partnerSender, draftHandle);
                      }
                      setEditingHandle(false);
                    }}
                  >
                    <input
                      type="text"
                      className="dm-handle-inline-input"
                      aria-label="Exact Instagram @handle"
                      placeholder="@username"
                      value={draftHandle}
                      onChange={(e) => setDraftHandle(e.target.value)}
                      autoFocus
                    />
                    <button type="submit" className="dm-inspect-btn">
                      Save
                    </button>
                    <button
                      type="button"
                      className="dm-handle-chip"
                      onClick={() => setEditingHandle(false)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="dm-handle-chip"
                    onClick={() => {
                      setDraftHandle(resolvedHandle);
                      setEditingHandle(true);
                    }}
                    title="Set exact Instagram @handle for accurate profile picture"
                  >
                    <IconAtSign size={10} />
                    <span>{resolvedHandle ? `@${resolvedHandle}` : 'Set @handle'}</span>
                  </button>
                )
              )}
            </div>
            <div className="dm-header-participants">
              {activeThread.participants?.join(', ') || 'Direct Conversation'}
            </div>
          </div>
        </div>

        <div className="dm-header-actions">
          {activeSenders.length > 0 && (
            <label className="dm-identity-select-wrap">
              <span>I am:</span>
              <select
                aria-label="Select your sender identity"
                className="dm-select dm-select--inline"
                value={mySenderName || ''}
                onChange={(e) => onChangeMySender(e.target.value)}
              >
                {activeSenders.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          )}

          {availableMonthYears.length > 0 && (
            <select
              aria-label="Jump to month"
              className="dm-select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onJumpToMessage(null, e.target.value);
                  e.target.value = '';
                }
              }}
            >
              <option value="">Jump to month...</option>
              {availableMonthYears.map((mStr, idx) => (
                <option key={idx} value={mStr}>
                  {mStr}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Export chat archive"
            className="dm-select"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                onExportChat(e.target.value);
                e.target.value = '';
              }
            }}
          >
            <option value="">Export...</option>
            <option value="pdf">PDF Document (.pdf)</option>
            <option value="html">Web Archive (.html)</option>
            <option value="txt">Text File (.txt)</option>
            <option value="json">Raw Data (.json)</option>
          </select>

          {threadsCount > 1 && onOpenCompare && (
            <Tooltip content="Compare conversations">
              <button
                type="button"
                className="dm-icon-btn"
                aria-label="Compare conversations"
                onClick={onOpenCompare}
              >
                <IconScale size={15} />
              </button>
            </Tooltip>
          )}

          {onToggleTheme && (
            <Tooltip content={isDark ? 'Switch to Light Chat Theme' : 'Switch to Dark Chat Theme'}>
              <button
                type="button"
                className="dm-icon-btn"
                aria-label={isDark ? 'Switch to light chat theme' : 'Switch to dark chat theme'}
                onClick={onToggleTheme}
              >
                {isDark ? <IconSun size={15} /> : <IconMoon size={15} />}
              </button>
            </Tooltip>
          )}

          <Tooltip content="Search inside conversation">
            <button
              type="button"
              className={`dm-icon-btn ${showInChatSearch ? 'is-active' : ''}`}
              aria-label="Search inside conversation"
              aria-pressed={showInChatSearch}
              onClick={onToggleInChatSearch}
            >
              <IconSearch size={15} />
            </button>
          </Tooltip>

          <Tooltip content="Generate shareable Story Recap card">
            <button
              type="button"
              className="dm-pill-btn dm-pill-btn--primary"
              aria-label="Story Recap"
              onClick={onOpenRecap}
            >
              <IconAward size={14} />
              <span>Recap</span>
            </button>
          </Tooltip>

          {!isInline && onClose && (
            <Tooltip content="Close DM viewer">
              <button
                type="button"
                className="dm-icon-btn"
                aria-label="Close chat modal"
                onClick={onClose}
              >
                <IconClose size={15} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Header Row 2: View & Filter Track */}
      <div className="dm-header-row2">
        <Tabs value={filterType} onValueChange={onFilterChange}>
          <TabsList className="dm-filter-track" aria-label="Conversation view filters">
            <TabsTrigger value="all" className={`dm-filter-tab ${filterType === 'all' ? 'is-active' : ''}`}>
              All ({activeThread.messageCount})
            </TabsTrigger>

            <TabsTrigger value="media" className={`dm-filter-tab ${filterType === 'media' ? 'is-active' : ''}`}>
              <IconImage size={13} />
              <span>Media ({(activeThread.photosCount || 0) + (activeThread.videosCount || 0)})</span>
            </TabsTrigger>

            <TabsTrigger value="reels" className={`dm-filter-tab ${filterType === 'reels' ? 'is-active' : ''}`}>
              <IconVideo size={13} />
              <span>Reels ({activeThread.reelsCount || 0})</span>
            </TabsTrigger>

            <TabsTrigger value="audio" className={`dm-filter-tab ${filterType === 'audio' ? 'is-active' : ''}`}>
              <IconMusic size={13} />
              <span>Audio ({activeThread.audioCount || 0})</span>
            </TabsTrigger>

            <TabsTrigger value="vault" className={`dm-filter-tab ${filterType === 'vault' ? 'is-active' : ''}`}>
              <IconFilm size={13} />
              <span>
                Media Vault ({(activeThread.photosCount || 0) + (activeThread.reelsCount || 0) + (activeThread.audioCount || 0)})
              </span>
            </TabsTrigger>

            <TabsTrigger value="analytics" className={`dm-filter-tab ${filterType === 'analytics' ? 'is-active' : ''}`}>
              <IconBarChart size={13} />
              <span>Analytics</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* In-Chat Keyword Search Bar */}
      {showInChatSearch && (
        <div className="dm-inchat-search">
          <IconSearch size={15} style={{ color: 'var(--chat-accent)', flexShrink: 0 }} />
          <input
            type="text"
            className="dm-inchat-search-input"
            placeholder="Type keywords to search within this chat..."
            aria-label="Search within this conversation"
            value={chatSearchQuery}
            onChange={(e) => onChatSearchChange(e.target.value)}
            autoFocus
          />
          {chatSearchQuery && (
            <span style={{ fontSize: '12px', color: 'var(--chat-accent)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {messagesToDisplay.length} matches
            </span>
          )}
          <button
            type="button"
            className="dm-pill-btn"
            onClick={() => {
              onChatSearchChange('');
              onToggleInChatSearch();
            }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Timeline / Vault / Analytics Canvas */}
      <div className="dm-canvas">
        {filterType !== 'all' &&
          filterType !== 'vault' &&
          filterType !== 'analytics' &&
          messagesToDisplay.length > 0 && (
            <div className="dm-card" style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <h4 className="dm-card-title" style={{ margin: 0 }}>
                  {filterType === 'audio' ? (
                    <IconMusic size={15} style={{ color: 'var(--chat-accent)' }} />
                  ) : filterType === 'reels' ? (
                    <IconVideo size={15} style={{ color: 'var(--chat-accent)' }} />
                  ) : (
                    <IconImage size={15} style={{ color: 'var(--chat-accent)' }} />
                  )}
                  <span>
                    {filterType === 'audio'
                      ? 'Voice Notes Filter'
                      : filterType === 'reels'
                        ? 'Shared Reels Feed'
                        : 'Media Attachments'}
                  </span>
                </h4>
                <span style={{ fontSize: '11.5px', color: 'var(--chat-muted)', fontWeight: 600 }}>
                  {messagesToDisplay.length} {messagesToDisplay.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {filterType === 'audio' ? (
                <div style={{ fontSize: '12px', color: 'var(--chat-muted)' }}>
                  Showing {messagesToDisplay.length} voice {messagesToDisplay.length === 1 ? 'note' : 'notes'} exchanged in this conversation.
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
                  {messagesToDisplay.slice(0, 15).map((m, mIdx) => {
                    const photo = m.photos?.[0];
                    const vid = m.videos?.[0];
                    const uri = photo?.uri || vid?.uri;
                    const blobUrl = uri ? mediaUrls[uri] : null;

                    return (
                      <button
                        key={m.id || mIdx}
                        type="button"
                        aria-label="Preview media thumbnail"
                        disabled={!blobUrl}
                        onClick={() => blobUrl && setPreviewImage(blobUrl)}
                        style={{
                          width: '68px',
                          height: '68px',
                          padding: 0,
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--chat-elev)',
                          flexShrink: 0,
                          overflow: 'hidden',
                          cursor: blobUrl ? 'pointer' : 'default',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid var(--chat-border)',
                          color: 'var(--chat-muted)'
                        }}
                      >
                        {blobUrl ? (
                          <img
                            src={blobUrl}
                            alt="Media thumbnail"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : filterType === 'reels' ? (
                          <IconVideo size={18} />
                        ) : (
                          <IconImage size={18} />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        {filterType === 'vault' ? (
          <MediaVaultView
            thread={activeThread}
            mediaUrls={mediaUrls}
            setPreviewImage={setPreviewImage}
            handleToggleAudio={handleToggleAudio}
            playingAudioId={playingAudioId}
          />
        ) : filterType === 'analytics' ? (
          <ThreadAnalyticsView
            analytics={analytics}
            thread={activeThread}
            onOpenRecap={onOpenRecap}
            onJumpToMessage={onJumpToMessage}
            onNotify={onNotify}
            isDark={isDark}
          />
        ) : groupedMessages.length > 0 ? (
          groupedMessages.map((item) => {
            if (item.type === 'date') {
              return (
                <div key={item.key} id={`date-header-${item.date}`} className="dm-date-divider">
                  <span className="dm-date-pill">{item.date}</span>
                </div>
              );
            }

            const msg = item.msg;
            if (isSystemEvent(msg.content)) {
              return (
                <div key={item.key} className="dm-system-event">
                  <span className="dm-system-event-pill">
                    <strong>{msg.sender}</strong> {msg.content}
                    {msg.formattedTime ? (
                      <span style={{ opacity: 0.7, fontSize: '10px', marginLeft: '6px' }}>
                        · {msg.formattedTime}
                      </span>
                    ) : null}
                  </span>
                </div>
              );
            }

            const titleClean = (activeThread.title || '').toLowerCase().trim();
            const senderClean = (msg.sender || '').toLowerCase().trim();
            const isOwner = mySenderName
              ? senderClean === mySenderName.toLowerCase().trim()
              : senderClean !== titleClean && !titleClean.includes(senderClean);

            const hasPhotos = Boolean(msg.photos && msg.photos.length > 0);
            const hasVideos = Boolean(msg.videos && msg.videos.length > 0);
            const hasAudio = Boolean(msg.audioFiles && msg.audioFiles.length > 0);

            const isEditedMsg = Boolean(
              msg.isEdited ||
                (msg.edits && msg.edits.length > 0) ||
                (msg.content &&
                  (msg.content.toLowerCase().includes('meta summaris') ||
                    msg.content.toLowerCase().includes('meta summarise')))
            );

            const editDraftsList =
              msg.edits && msg.edits.length > 0 ? msg.edits : ['Meta summaris'];

            const isExpandedEdit =
              expandedEditsMap[msg.id] !== undefined ? Boolean(expandedEditsMap[msg.id]) : true;

            let mainContentText = msg.content || '';
            if (mainContentText.trim().toLowerCase() === 'meta summaris') {
              mainContentText = 'Meta summarise';
            }

            const isHighlighted = highlightedMsgId === msg.id;
            const mediaOnlyBubble = !mainContentText && !msg.share;

            return (
              <div
                key={item.key}
                id={`msg-item-${msg.id}`}
                className={`dm-msg-group ${isOwner ? 'dm-msg-group--owner' : 'dm-msg-group--other'} ${isHighlighted ? 'is-highlighted' : ''}`}
              >
                {!isOwner && <span className="dm-msg-sender-label">{msg.sender}</span>}

                <div className={`dm-msg-row ${isOwner ? 'dm-msg-row--owner' : ''}`}>
                  {!isOwner && (
                    <UserAvatar
                      username={resolveSenderHandle(msg.sender) || resolvedHandle}
                      title={msg.sender}
                      size={28}
                      style={{ marginBottom: '4px' }}
                      isDark={isDark}
                    />
                  )}

                  <div className={`dm-msg-stack ${isOwner ? 'dm-msg-stack--owner' : 'dm-msg-stack--other'}`}>
                    {isEditedMsg && (
                      <button
                        type="button"
                        className="dm-edit-toggle-btn"
                        onClick={() => onToggleEditHistory(msg.id)}
                      >
                        {isExpandedEdit ? 'Hide edits' : 'Show edits'}
                      </button>
                    )}

                    {isEditedMsg && isExpandedEdit && (
                      <div className="dm-edit-drafts">
                        {editDraftsList.map((draftText, dIdx) => (
                          <div key={dIdx} className="dm-edit-draft-bubble">
                            <span style={{ fontSize: '9.5px', display: 'block', marginBottom: '2px', fontWeight: 600 }}>
                              Previous draft {dIdx + 1}:
                            </span>
                            {draftText}
                          </div>
                        ))}
                      </div>
                    )}

                    <div
                      className={`dm-bubble ${isOwner ? 'dm-bubble--owner' : 'dm-bubble--other'} ${mediaOnlyBubble ? 'dm-bubble--media-only' : ''}`}
                    >
                      {mainContentText && (
                        <div style={{ whiteSpace: 'pre-wrap' }}>
                          {chatSearchQuery ? (
                            <HighlightSearchText text={mainContentText} query={chatSearchQuery} />
                          ) : (
                            mainContentText
                          )}
                        </div>
                      )}

                      {msg.share && (
                        <div className={`dm-share-card ${!mainContentText ? 'dm-share-card--standalone' : ''}`}>
                          <div className="dm-share-title">
                            <IconVideo size={14} />
                            <span>Instagram Shared Reel / Post</span>
                          </div>
                          <div className="dm-share-text">
                            {msg.share.shareText || msg.share.link}
                          </div>
                          {msg.share.link && (
                            <a
                              href={msg.share.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="dm-share-link"
                            >
                              <span>View on Instagram</span>
                              <IconArrowUpRight size={11} />
                            </a>
                          )}
                        </div>
                      )}

                      {hasPhotos && (
                        <div
                          className="dm-attachments-grid"
                          style={{ marginTop: mainContentText ? '8px' : 0 }}
                        >
                          {msg.photos.map((photo, pIdx) => {
                            const blobUrl = mediaUrls[photo.uri];
                            return (
                              <button
                                key={pIdx}
                                type="button"
                                className="dm-photo-thumb"
                                aria-label="Preview chat photo"
                                onClick={() => setPreviewImage(blobUrl || photo.uri)}
                              >
                                {blobUrl ? (
                                  <img src={blobUrl} alt="Photo attachment" />
                                ) : (
                                  <div className="dm-attachment-placeholder">
                                    <IconImage size={22} style={{ color: 'var(--chat-accent)' }} />
                                    <span>Photo Attachment</span>
                                    <span style={{ fontSize: '9.5px', opacity: 0.75 }}>
                                      {photo.uri?.split('/').pop()}
                                    </span>
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {hasVideos && (
                        <div style={{ marginTop: mainContentText ? '8px' : 0 }}>
                          {msg.videos.map((vid, vIdx) => {
                            const blobUrl = mediaUrls[vid.uri];
                            return (
                              <div key={vIdx} style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', maxWidth: '280px' }}>
                                {blobUrl ? (
                                  <video src={blobUrl} controls style={{ width: '100%', borderRadius: 'var(--radius-md)' }} />
                                ) : (
                                  <div className="dm-attachment-placeholder" style={{ flexDirection: 'row', background: 'var(--chat-elev)', borderRadius: 'var(--radius-md)' }}>
                                    <IconVideo size={17} style={{ color: 'var(--chat-accent)' }} />
                                    <span>Video ({vid.uri?.split('/').pop()})</span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {hasAudio && (
                        <div style={{ marginTop: mainContentText ? '8px' : 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {msg.audioFiles.map((aud, aIdx) => {
                            const audioId = `${msg.id}_${aIdx}`;
                            const blobUrl = mediaUrls[aud.uri];
                            const isPlaying = playingAudioId === audioId;

                            return (
                              <div key={aIdx} className="dm-audio-card">
                                <button
                                  type="button"
                                  className="dm-audio-play-btn"
                                  aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
                                  onClick={() => handleToggleAudio(audioId)}
                                  disabled={!blobUrl}
                                >
                                  {isPlaying ? <IconPause size={14} /> : <IconPlay size={14} />}
                                </button>

                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '18px' }}>
                                    {AUDIO_BAR_HEIGHTS.map((h, barIdx) => (
                                      <div
                                        key={barIdx}
                                        style={{
                                          flex: 1,
                                          height: `${h}%`,
                                          background: isPlaying ? 'var(--chat-accent)' : 'currentColor',
                                          opacity: isPlaying ? 1 : 0.4,
                                          borderRadius: '2px'
                                        }}
                                      />
                                    ))}
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px', opacity: 0.8 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      <IconMusic size={11} />
                                      <span>Voice Note</span>
                                    </span>
                                    <span>{blobUrl ? 'Ready' : 'Audio file'}</span>
                                  </div>
                                </div>

                                {blobUrl && (
                                  <audio
                                    ref={(el) => {
                                      audioRefs.current[audioId] = el;
                                    }}
                                    src={blobUrl}
                                    onEnded={() => handleToggleAudio(null)}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {msg.reactions && msg.reactions.length > 0 && (
                      <div
                        className="dm-reactions-pill"
                        style={{
                          marginRight: isOwner ? '10px' : 0,
                          marginLeft: !isOwner ? '10px' : 0
                        }}
                        title={msg.reactions.map((r) => `${r.actor}: ${r.reaction}`).join('\n')}
                      >
                        {msg.reactions.map((r, rIdx) => (
                          <span key={rIdx}>{r.reaction}</span>
                        ))}
                      </div>
                    )}

                    <span className="dm-msg-time">{msg.formattedTime}</span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--chat-muted)' }}>
            <IconMessage size={30} style={{ marginBottom: '10px' }} />
            <p style={{ margin: 0, fontSize: '13px' }}>No messages found matching your filter.</p>
          </div>
        )}
        <div ref={chatMessagesEndRef} />
      </div>

      {/* Footer Status Bar */}
      <div className="dm-footer-bar">
        <span>
          Thread: <strong>{activeThread.title}</strong> · {activeThread.messageCount}{' '}
          {activeThread.messageCount === 1 ? 'message' : 'messages'}
        </span>
        <div className="dm-footer-stats">
          {activeThread.photosCount > 0 && (
            <span className="dm-footer-stat-item">
              <IconImage size={12} />
              <span>
                {activeThread.photosCount} {activeThread.photosCount === 1 ? 'photo' : 'photos'}
              </span>
            </span>
          )}
          {activeThread.videosCount > 0 && (
            <span className="dm-footer-stat-item">
              <IconVideo size={12} />
              <span>
                {activeThread.videosCount} {activeThread.videosCount === 1 ? 'video' : 'videos'}
              </span>
            </span>
          )}
          {activeThread.audioCount > 0 && (
            <span className="dm-footer-stat-item">
              <IconMusic size={12} />
              <span>
                {activeThread.audioCount} {activeThread.audioCount === 1 ? 'voice note' : 'voice notes'}
              </span>
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export default ChatTimeline;
