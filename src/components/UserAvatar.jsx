import { useState } from 'react';

function getCleanHandle(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/^@/, '');
  // Never guess a handle from a multi-word display name (e.g. "Jordan Lee" -> would fetch random "@jordan")
  if (!trimmed || /\s/.test(trimmed)) return '';
  if (!/^[a-zA-Z0-9_.-]{1,30}$/.test(trimmed)) return '';
  return trimmed.toLowerCase();
}

const AVATAR_TONES = [
  { bg: '#F5ECF7', fg: '#4A154B', border: '#DEC7E3' },
  { bg: '#ECFDF9', fg: '#0F766E', border: '#99F6E4' },
  { bg: '#EFF6FF', fg: '#1D4ED8', border: '#BFDBFE' },
  { bg: '#FFFBEB', fg: '#B45309', border: '#FDE68A' },
  { bg: '#FFF1F2', fg: '#BE123C', border: '#FECDD3' }
];

function getToneForLabel(label) {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function UserAvatar({
  username,
  name,
  title,
  size = 38,
  className = '',
  style = {},
  isDark = false
}) {
  const [loadedHandle, setLoadedHandle] = useState('');
  const [failedHandle, setFailedHandle] = useState('');

  const handle = getCleanHandle(username || title || name);
  const imgLoaded = Boolean(handle && loadedHandle === handle);
  const imgError = Boolean(handle && failedHandle === handle);

  const displayLabel = (name || title || username || 'U').trim();
  const initials = displayLabel
    .split(/[\s._]+/)
    .map((part) => part[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  const tone = getToneForLabel(handle || displayLabel);
  const tooltipText =
    name && username && name !== username
      ? `${name} (@${username})`
      : title || (username ? `@${username.replace(/^@/, '')}` : 'Instagram User');

  const fallbackBg = isDark ? 'var(--chat-elev, #23202B)' : tone.bg;
  const fallbackColor = isDark ? 'var(--chat-ink, #F5F3F7)' : tone.fg;
  const borderColor = isDark ? 'var(--chat-border, rgba(255, 255, 255, 0.12))' : tone.border;

  return (
    <div
      className={`pk-avatar ${className}`.trim()}
      title={tooltipText}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        borderRadius: size >= 44 ? '12px' : '10px',
        background: fallbackBg,
        color: fallbackColor,
        border: `1px solid ${borderColor}`,
        position: 'relative',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        userSelect: 'none',
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: `${Math.max(11, Math.round(size * 0.36))}px`,
        ...style
      }}
    >
      {!imgError && handle ? (
        <img
          key={handle}
          src={`/api/avatar?username=${encodeURIComponent(handle)}`}
          alt={displayLabel}
          loading="lazy"
          onLoad={() => setLoadedHandle(handle)}
          onError={() => setFailedHandle(handle)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: imgLoaded ? 1 : 0,
            transition: 'opacity 180ms ease'
          }}
        />
      ) : null}
      {!imgLoaded ? <span aria-hidden="true">{initials}</span> : null}
    </div>
  );
}

export default UserAvatar;
