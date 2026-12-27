import { isReelMessage } from '../../analyticsParser';
import {
  IconArrowUpRight,
  IconImage,
  IconMusic,
  IconPause,
  IconPlay,
  IconVideo
} from '../../icons';

export function MediaVaultView({
  thread,
  mediaUrls = {},
  setPreviewImage,
  handleToggleAudio,
  playingAudioId,
  onJumpToMessage
}) {
  const messages = thread ? thread.messages || [] : [];
  const photosList = messages.filter((m) => m.photos && m.photos.length > 0);
  const audioList = messages.filter((m) => m.audioFiles && m.audioFiles.length > 0);
  const reelsList = messages.filter((m) => isReelMessage(m));

  return (
    <div className="dm-subview-stack">
      <div className="dm-banner-card">
        <div>
          <h3
            style={{
              margin: '0 0 4px',
              fontFamily: 'var(--font-display)',
              fontSize: '17px',
              fontWeight: 700,
              color: 'var(--chat-ink)'
            }}
          >
            Media &amp; Voice Notes Vault
          </h3>
          <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--chat-muted)' }}>
            Centralized gallery of photos ({thread?.photosCount || 0}), voice notes ({thread?.audioCount || 0}), and shared reels ({thread?.reelsCount || 0}) in <strong>{thread?.title}</strong>.
          </p>
        </div>
      </div>

      {/* Photo Gallery Grid */}
      <div className="dm-card">
        <h4 className="dm-card-title">
          <IconImage size={15} style={{ color: 'var(--chat-accent)' }} />
          <span>Photo Gallery ({photosList.length} messages)</span>
        </h4>
        {photosList.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: '10px'
            }}
          >
            {photosList.flatMap((m) =>
              (m.photos || []).map((p, pIdx) => {
                const blobUrl = mediaUrls[p.uri];
                return (
                  <div key={`${m.id}_${pIdx}`} className="dm-vault-photo-tile">
                    <button
                      type="button"
                      className="dm-vault-photo-btn"
                      aria-label={`Preview photo from ${m.formattedDate}`}
                      disabled={!blobUrl}
                      onClick={() => blobUrl && setPreviewImage(blobUrl)}
                    >
                      {blobUrl ? (
                        <img
                          src={blobUrl}
                          alt={`Shared photo from ${m.formattedDate}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            color: 'var(--chat-muted)',
                            fontSize: '11px',
                            padding: '8px',
                            textAlign: 'center',
                            gap: '4px'
                          }}
                        >
                          <IconImage size={22} style={{ color: 'var(--chat-accent)' }} />
                          <span>Photo</span>
                          <span style={{ fontSize: '9.5px', opacity: 0.75 }}>{m.formattedDate}</span>
                        </div>
                      )}
                    </button>
                    {onJumpToMessage && (
                      <button
                        type="button"
                        className="dm-vault-jump-btn"
                        aria-label={`Jump to photo message from ${m.formattedDate}`}
                        title="Jump to this message in chat"
                        onClick={(e) => {
                          e.stopPropagation();
                          onJumpToMessage(m.id, m.formattedDate);
                        }}
                      >
                        <span>Jump</span>
                        <IconArrowUpRight size={10} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div style={{ fontSize: '12.5px', color: 'var(--chat-muted)' }}>
            No photos exchanged in this conversation.
          </div>
        )}
      </div>

      {/* Shared Reels Vault */}
      <div className="dm-card">
        <h4 className="dm-card-title">
          <IconVideo size={15} style={{ color: 'var(--chat-accent)' }} />
          <span>Shared Instagram Reels &amp; Posts ({reelsList.length})</span>
        </h4>
        {reelsList.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '10px'
            }}
          >
            {reelsList.map((m) => (
              <div key={m.id} className="dm-sub-panel" style={{ fontSize: '12px' }}>
                <div style={{ fontWeight: 700, color: 'var(--chat-accent)', marginBottom: '4px' }}>
                  Shared by {m.sender}
                </div>
                <div
                  style={{
                    color: 'var(--chat-ink)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    marginBottom: '6px'
                  }}
                >
                  {m.share?.shareText || m.share?.link || m.content}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  {m.share?.link ? (
                    <a
                      href={m.share.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: 'var(--chat-link)',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <span>Open on Instagram</span>
                      <IconArrowUpRight size={12} />
                    </a>
                  ) : (
                    <span />
                  )}
                  {onJumpToMessage && (
                    <button
                      type="button"
                      className="dm-jump-link"
                      aria-label={`Jump to reel message from ${m.formattedDate}`}
                      onClick={() => onJumpToMessage(m.id, m.formattedDate)}
                    >
                      <span>Jump to chat</span>
                      <IconArrowUpRight size={11} />
                    </button>
                  )}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--chat-muted)', marginTop: '4px' }}>
                  {m.formattedDate} at {m.formattedTime}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '12.5px', color: 'var(--chat-muted)' }}>
            No reels shared in this conversation.
          </div>
        )}
      </div>

      {/* Voice Notes Playlist */}
      <div className="dm-card">
        <h4 className="dm-card-title">
          <IconMusic size={15} style={{ color: 'var(--chat-accent)' }} />
          <span>Voice Notes Playlist ({audioList.length} messages)</span>
        </h4>
        {audioList.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {audioList.flatMap((m) =>
              (m.audioFiles || []).map((aud, aIdx) => {
                const audioId = `${m.id}_${aIdx}`;
                const blobUrl = mediaUrls[aud.uri];
                const isPlaying = playingAudioId === audioId;
                return (
                  <div
                    key={audioId}
                    className="dm-sub-panel"
                    style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                  >
                    <button
                      type="button"
                      className="dm-audio-play-btn"
                      aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
                      onClick={() => handleToggleAudio(audioId)}
                      disabled={!blobUrl}
                    >
                      {isPlaying ? <IconPause size={14} /> : <IconPlay size={14} />}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--chat-ink)' }}>
                        Voice Message from {m.sender}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--chat-muted)' }}>
                        {m.formattedDate} at {m.formattedTime} {blobUrl ? '· Ready to play' : ''}
                      </div>
                    </div>
                    {onJumpToMessage && (
                      <button
                        type="button"
                        className="dm-jump-link"
                        aria-label={`Jump to voice note from ${m.formattedDate}`}
                        onClick={() => onJumpToMessage(m.id, m.formattedDate)}
                      >
                        <span>Jump</span>
                        <IconArrowUpRight size={11} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div style={{ fontSize: '12.5px', color: 'var(--chat-muted)' }}>
            No voice notes in this conversation.
          </div>
        )}
      </div>
    </div>
  );
}

export default MediaVaultView;
