// Faithful WYSIWYG HTML & PDF chat archive exporter matching the Peeksta DM Studio UI.

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function linkifyHtml(text) {
  const escaped = escapeHtml(text);
  return escaped.replace(
    /(https?:\/\/[^\s<>"')]+)/gi,
    (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer" class="dm-inline-link">${url}</a>`
  );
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

function getInitials(label) {
  return (
    String(label || 'U')
      .trim()
      .split(/[\s._]+/)
      .map((part) => part[0])
      .filter(Boolean)
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  );
}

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

async function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function urlToDataUrl(url) {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await blobToDataUrl(blob);
  } catch {
    return '';
  }
}

async function loadZipBlobDataUrl(zipFileRef, uri) {
  if (!zipFileRef || !zipFileRef.files || !uri) return '';
  const normUri = uri.replace(/\\/g, '/');
  let matchingKey = Object.keys(zipFileRef.files).find(
    (k) => k.replace(/\\/g, '/').endsWith(normUri) || normUri.endsWith(k.replace(/\\/g, '/'))
  );
  if (!matchingKey) {
    const basename = normUri.split('/').pop();
    matchingKey = Object.keys(zipFileRef.files).find((k) => k.endsWith(basename));
  }
  if (!matchingKey) return '';
  try {
    const blob = await zipFileRef.files[matchingKey].async('blob');
    return await blobToDataUrl(blob);
  } catch {
    return '';
  }
}

function renderAvatarHtml(displayName, avatarDataUrl, size, isDark) {
  const initials = escapeHtml(getInitials(displayName));
  const tone = getToneForLabel(String(displayName || 'U').toLowerCase());
  const bg = isDark ? '#23202B' : tone.bg;
  const fg = isDark ? '#F5F3F7' : tone.fg;
  const border = isDark ? 'rgba(255,255,255,0.14)' : tone.border;
  const radius = size >= 40 ? '12px' : '9px';

  if (avatarDataUrl) {
    return `<div class="dm-avatar" style="width:${size}px;height:${size}px;min-width:${size}px;border-radius:${radius};border:1px solid ${border};background:${bg};">
      <img src="${avatarDataUrl}" alt="${escapeHtml(displayName)}" />
    </div>`;
  }
  return `<div class="dm-avatar" style="width:${size}px;height:${size}px;min-width:${size}px;border-radius:${radius};border:1px solid ${border};background:${bg};color:${fg};font-size:${Math.max(10, Math.round(size * 0.36))}px;">
    ${initials}
  </div>`;
}

function resolveParticipantHandle(name, threadKey, handleOverrides = {}, userHandles = {}, participants = []) {
  const lower = String(name || '').trim().toLowerCase();
  if (lower && userHandles[lower]) return userHandles[lower];
  if (threadKey && handleOverrides[threadKey]) return handleOverrides[threadKey];
  if (name && lower !== 'you' && !/\s/.test(String(name).trim())) return lower;
  const candidate = (participants || []).find((p) => {
    const trimmed = String(p || '').trim();
    return trimmed && trimmed.toLowerCase() !== 'you' && !/\s/.test(trimmed);
  });
  return candidate ? candidate.trim().toLowerCase() : '';
}

export async function buildRichChatHtml({
  activeThread,
  mySenderName = '',
  theme = 'light',
  mediaUrls = {},
  zipFileRef = null,
  handleOverrides = {},
  userHandles = {},
  isPdf = false
}) {
  const isDark = theme === 'dark';
  const exportDate = new Date().toLocaleDateString();
  const messages = activeThread.messages || [];
  const titleLower = String(activeThread.title || '').toLowerCase().trim();

  // Resolve and inline unique participant avatars as data URLs
  const uniqueNames = new Set([activeThread.title, ...messages.map((m) => m.sender).filter(Boolean)]);
  const avatarDataMap = new Map();
  await Promise.all(
    Array.from(uniqueNames).map(async (name) => {
      const handle =
        name === activeThread.title
          ? resolveParticipantHandle(name, activeThread.threadKey, handleOverrides, userHandles, activeThread.participants)
          : resolveParticipantHandle(name, null, {}, userHandles, []);
      if (!handle) {
        avatarDataMap.set(name, '');
        return;
      }
      const dataUrl = await urlToDataUrl(`${window.location.origin}/api/avatar?username=${encodeURIComponent(handle)}`);
      avatarDataMap.set(name, dataUrl);
    })
  );

  // Resolve and inline unique photo attachments as base64 data URLs (safe for print/PDF)
  const photoUris = new Set();
  for (const m of messages) {
    for (const p of m.photos || []) {
      if (p.uri) photoUris.add(p.uri);
    }
  }
  const photoDataMap = new Map();
  await Promise.all(
    Array.from(photoUris).map(async (uri) => {
      let dataUrl = mediaUrls[uri] ? await urlToDataUrl(mediaUrls[uri]) : '';
      if (!dataUrl && zipFileRef) {
        dataUrl = await loadZipBlobDataUrl(zipFileRef, uri);
      }
      photoDataMap.set(uri, dataUrl);
    })
  );

  const partnerHandle = resolveParticipantHandle(
    activeThread.title,
    activeThread.threadKey,
    handleOverrides,
    userHandles,
    activeThread.participants
  );

  const palette = isDark
    ? {
        bg: '#111015',
        surface: '#18161E',
        elev: '#23202B',
        border: 'rgba(255, 255, 255, 0.12)',
        ink: '#F5F3F7',
        muted: '#A6A0B0',
        bubbleIn: '#23202B',
        bubbleOut: '#4A154B',
        bubbleOutInk: '#FFFFFF',
        accent: '#D8B4FE',
        link: '#93C5FD',
        shareBg: 'rgba(0, 0, 0, 0.24)'
      }
    : {
        bg: '#F7F5F2',
        surface: '#FFFFFF',
        elev: '#EFECE7',
        border: '#E4DFD8',
        ink: '#1C1917',
        muted: '#57534E',
        bubbleIn: '#EFECE7',
        bubbleOut: '#4A154B',
        bubbleOutInk: '#FFFFFF',
        accent: '#4A154B',
        link: '#1D4ED8',
        shareBg: 'rgba(255, 255, 255, 0.85)'
      };

  const audioBars = [40, 70, 30, 90, 50, 80, 45, 95, 60, 30, 75, 40, 85]
    .map((h) => `<span class="dm-audio-bar" style="height:${Math.round((h / 100) * 18)}px;"></span>`)
    .join('');

  let lastDate = null;
  const bodyChunks = [];

  for (const m of messages) {
    if (m.formattedDate && m.formattedDate !== lastDate) {
      lastDate = m.formattedDate;
      bodyChunks.push(`<div class="dm-date-divider"><span>${escapeHtml(m.formattedDate)}</span></div>`);
    }

    if (isSystemEvent(m.content)) {
      bodyChunks.push(`<div class="dm-system-event">
        <span class="dm-system-pill">
          <strong>${escapeHtml(m.sender)}</strong> ${escapeHtml(m.content)}
          ${m.formattedTime ? `<span class="dm-system-time"> · ${escapeHtml(m.formattedTime)}</span>` : ''}
        </span>
      </div>`);
      continue;
    }

    const sLower = String(m.sender || '').toLowerCase().trim();
    const isOwner = mySenderName
      ? sLower === mySenderName.toLowerCase().trim()
      : sLower !== titleLower && !titleLower.includes(sLower);

    const hasPhotos = Boolean(m.photos && m.photos.length > 0);
    const hasVideos = Boolean(m.videos && m.videos.length > 0);
    const hasAudio = Boolean(m.audioFiles && m.audioFiles.length > 0);
    const hasEditedTag = Boolean(m.isEdited || /\s*\(edited\)\s*$/i.test(m.content || ''));
    const mainText = String(m.content || '').replace(/\s*\(edited\)\s*$/i, '').trimEnd();
    const mediaOnly = !mainText && !m.share;

    let innerHtml = '';

    if (mainText) {
      innerHtml += `<div class="dm-text">${linkifyHtml(mainText)}</div>`;
    }

    if (m.share) {
      const shareText = m.share.shareText || m.share.link || '';
      innerHtml += `<div class="dm-share-card ${!mainText ? 'dm-share-standalone' : ''}">
        <div class="dm-share-title">▶ Instagram Shared Reel / Post</div>
        ${shareText ? `<div class="dm-share-text">${escapeHtml(shareText)}</div>` : ''}
        ${
          m.share.link
            ? `<a href="${escapeHtml(m.share.link)}" target="_blank" rel="noopener noreferrer" class="dm-share-link">View on Instagram ↗</a>`
            : ''
        }
      </div>`;
    }

    if (hasPhotos) {
      const photosHtml = m.photos
        .map((p) => {
          const dataUrl = photoDataMap.get(p.uri) || '';
          if (dataUrl) {
            return `<div class="dm-photo-wrap"><img src="${dataUrl}" alt="Photo attachment" class="dm-photo-img" /></div>`;
          }
          const name = escapeHtml(p.uri?.split('/').pop() || 'photo');
          return `<div class="dm-attach-pill">📷 Photo attachment · ${name}</div>`;
        })
        .join('');
      innerHtml += `<div class="dm-photos-grid" style="margin-top:${mainText ? '8px' : '0'};">${photosHtml}</div>`;
    }

    if (hasVideos) {
      const videosHtml = m.videos
        .map((v) => {
          const name = escapeHtml(v.uri?.split('/').pop() || 'video.mp4');
          const link = v.uri && /^https?:\/\//i.test(v.uri) ? v.uri : '';
          return `<div class="dm-attach-pill">
            <span>🎥 Video · ${name}</span>
            ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="dm-share-link">Open ↗</a>` : ''}
          </div>`;
        })
        .join('');
      innerHtml += `<div class="dm-videos-list" style="margin-top:${mainText ? '8px' : '0'};">${videosHtml}</div>`;
    }

    if (hasAudio) {
      const audioHtml = m.audioFiles
        .map((a) => {
          const name = escapeHtml(a.uri?.split('/').pop() || 'Voice Note');
          return `<div class="dm-audio-card">
            <span class="dm-audio-play">▶</span>
            <span class="dm-audio-bars">${audioBars}</span>
            <span class="dm-audio-label">${name}</span>
          </div>`;
        })
        .join('');
      innerHtml += `<div style="margin-top:${mainText ? '8px' : '0'};display:flex;flex-direction:column;gap:6px;">${audioHtml}</div>`;
    }

    let editsHtml = '';
    if (Array.isArray(m.edits) && m.edits.length > 0) {
      editsHtml = `<div class="dm-edits-wrap">${m.edits
        .map((ed, idx) => `<div class="dm-edit-draft"><span>Previous draft ${idx + 1}:</span>${escapeHtml(ed)}</div>`)
        .join('')}</div>`;
    }

    let reactionsHtml = '';
    if (Array.isArray(m.reactions) && m.reactions.length > 0) {
      reactionsHtml = `<div class="dm-reactions-pill">${m.reactions
        .map((r) => `<span title="${escapeHtml(r.actor || '')}">${escapeHtml(r.reaction || '❤️')}</span>`)
        .join('')}</div>`;
    }

    const avatarHtml = !isOwner
      ? renderAvatarHtml(m.sender, avatarDataMap.get(m.sender) || avatarDataMap.get(activeThread.title) || '', 28, isDark)
      : '';

    bodyChunks.push(`<div class="dm-msg-group ${isOwner ? 'is-owner' : 'is-other'}">
      ${!isOwner ? `<div class="dm-sender-label">${escapeHtml(m.sender)}</div>` : ''}
      <div class="dm-msg-row ${isOwner ? 'is-owner' : ''}">
        ${avatarHtml}
        <div class="dm-msg-stack ${isOwner ? 'is-owner' : 'is-other'}">
          ${editsHtml}
          <div class="dm-bubble ${isOwner ? 'is-owner' : 'is-other'} ${mediaOnly ? 'is-media-only' : ''}">
            ${innerHtml}
          </div>
          ${reactionsHtml}
          ${hasEditedTag || m.formattedTime ? `<div class="dm-meta-row">${hasEditedTag ? '<span class="dm-edited-chip">Edited</span>' : ''}${m.formattedTime ? `<span class="dm-timestamp">${escapeHtml(m.formattedTime)}</span>` : ''}</div>` : ''}
        </div>
      </div>
    </div>`);
  }

  const headerAvatar = renderAvatarHtml(
    activeThread.title,
    avatarDataMap.get(activeThread.title) || '',
    44,
    isDark
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Peeksta Chat Archive — ${escapeHtml(activeThread.title)}</title>
  <style>
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    @page { size: auto; margin: 12mm; }
    body {
      margin: 0;
      padding: ${isPdf ? '12px' : '24px'};
      background: ${palette.bg};
      color: ${palette.ink};
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
    }
    .dm-export-shell {
      max-width: 780px;
      margin: 0 auto;
      background: ${palette.surface};
      border: 1px solid ${palette.border};
      border-radius: 18px;
      overflow: hidden;
    }
    .dm-export-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 20px;
      background: ${palette.surface};
      border-bottom: 1px solid ${palette.border};
      flex-wrap: wrap;
    }
    .dm-header-left { display: flex; align-items: center; gap: 12px; }
    .dm-header-title { margin: 0; font-size: 17px; font-weight: 800; color: ${palette.ink}; }
    .dm-header-handle { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; color: ${palette.accent}; margin-left: 6px; }
    .dm-header-sub { font-size: 12px; color: ${palette.muted}; margin-top: 2px; }
    .dm-header-meta { font-size: 11.5px; color: ${palette.muted}; text-align: right; }
    .dm-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      font-weight: 700;
      flex-shrink: 0;
    }
    .dm-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .dm-canvas {
      padding: 18px 20px 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: ${palette.bg};
    }
    .dm-date-divider {
      display: flex;
      justify-content: center;
      margin: 10px 0 4px;
      break-after: avoid;
    }
    .dm-date-divider span {
      padding: 3px 12px;
      border-radius: 999px;
      background: ${palette.elev};
      border: 1px solid ${palette.border};
      color: ${palette.muted};
      font-size: 10.5px;
      font-weight: 700;
    }
    .dm-system-event { display: flex; justify-content: center; margin: 4px 0; break-inside: avoid; }
    .dm-system-pill {
      padding: 4px 12px;
      border-radius: 999px;
      background: ${palette.elev};
      border: 1px solid ${palette.border};
      color: ${palette.muted};
      font-size: 11px;
    }
    .dm-msg-group { display: flex; flex-direction: column; max-width: 78%; break-inside: avoid; page-break-inside: avoid; }
    .dm-msg-group.is-owner { align-self: flex-end; align-items: flex-end; }
    .dm-msg-group.is-other { align-self: flex-start; align-items: flex-start; }
    .dm-sender-label { font-size: 10.5px; font-weight: 600; color: ${palette.muted}; margin: 0 0 3px 36px; }
    .dm-msg-row { display: flex; align-items: flex-end; gap: 8px; }
    .dm-msg-row.is-owner { justify-content: flex-end; }
    .dm-msg-stack { display: flex; flex-direction: column; max-width: 100%; }
    .dm-msg-stack.is-owner { align-items: flex-end; }
    .dm-msg-stack.is-other { align-items: flex-start; }
    .dm-edits-wrap { display: flex; flex-direction: column; gap: 4px; margin-bottom: 4px; width: 100%; }
    .dm-edit-draft {
      padding: 6px 10px;
      border-radius: 10px;
      background: ${palette.elev};
      border: 1px solid ${palette.border};
      color: ${palette.muted};
      font-size: 11.5px;
    }
    .dm-edit-draft span { display: block; font-size: 9.5px; font-weight: 700; margin-bottom: 1px; }
    .dm-bubble {
      padding: 10px 14px;
      font-size: 13px;
      line-height: 1.48;
      word-break: break-word;
    }
    .dm-bubble.is-media-only { padding: 6px; }
    .dm-bubble.is-owner {
      border-radius: 16px 16px 4px 16px;
      background: ${palette.bubbleOut};
      color: ${palette.bubbleOutInk};
    }
    .dm-bubble.is-other {
      border-radius: 16px 16px 16px 4px;
      background: ${palette.bubbleIn};
      color: ${palette.ink};
      border: 1px solid ${palette.border};
    }
    .dm-text { white-space: pre-wrap; }
    .dm-inline-link { color: inherit; text-decoration: underline; }
    .dm-bubble.is-other .dm-inline-link { color: ${palette.link}; }
    .dm-share-card {
      margin-top: 8px;
      padding: 9px 12px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.18);
      font-size: 11.5px;
      max-width: 310px;
    }
    .dm-bubble.is-other .dm-share-card {
      background: ${palette.shareBg};
      border-color: ${palette.border};
    }
    .dm-share-standalone { margin-top: 0; }
    .dm-share-title { font-weight: 700; margin-bottom: 3px; }
    .dm-share-text { opacity: 0.9; margin-bottom: 5px; }
    .dm-share-link { color: inherit; font-weight: 700; text-decoration: underline; font-size: 11px; }
    .dm-bubble.is-other .dm-share-link { color: ${palette.link}; }
    .dm-photos-grid { display: flex; flex-wrap: wrap; gap: 6px; }
    .dm-photo-wrap { border-radius: 10px; overflow: hidden; border: 1px solid rgba(0,0,0,0.1); max-width: 260px; }
    .dm-photo-img { display: block; max-width: 260px; max-height: 280px; width: auto; height: auto; object-fit: cover; }
    .dm-videos-list { display: flex; flex-direction: column; gap: 5px; }
    .dm-attach-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 10px;
      border-radius: 8px;
      background: rgba(0,0,0,0.14);
      border: 1px solid rgba(255,255,255,0.16);
      font-size: 11.5px;
      font-weight: 600;
    }
    .dm-bubble.is-other .dm-attach-pill { background: ${palette.surface}; border-color: ${palette.border}; color: ${palette.ink}; }
    .dm-audio-card {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 11px;
      border-radius: 10px;
      background: rgba(0,0,0,0.16);
      border: 1px solid rgba(255,255,255,0.16);
      min-width: 200px;
    }
    .dm-bubble.is-other .dm-audio-card { background: ${palette.surface}; border-color: ${palette.border}; }
    .dm-audio-play {
      width: 24px; height: 24px; border-radius: 999px;
      background: rgba(255,255,255,0.2); color: #FFFFFF;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 10px; flex-shrink: 0;
    }
    .dm-bubble.is-other .dm-audio-play { background: #4A154B; color: #FFFFFF; }
    .dm-audio-bars { display: inline-flex; align-items: center; gap: 2px; height: 18px; flex: 1; }
    .dm-audio-bar { width: 2.5px; border-radius: 999px; background: currentColor; opacity: 0.7; }
    .dm-audio-label { font-size: 10px; opacity: 0.85; max-width: 90px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dm-reactions-pill {
      margin-top: -6px;
      padding: 2px 7px;
      border-radius: 999px;
      background: ${palette.surface};
      border: 1px solid ${palette.border};
      font-size: 13px;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      z-index: 1;
    }
    .dm-meta-row { display: inline-flex; align-items: center; gap: 6px; margin-top: 3px; }
    .dm-edited-chip {
      display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 999px;
      font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em;
      color: ${palette.accent}; background: ${isDark ? 'rgba(192,132,252,0.14)' : 'rgba(74,21,75,0.08)'};
      border: 1px solid ${isDark ? 'rgba(192,132,252,0.32)' : 'rgba(74,21,75,0.2)'};
    }
    .dm-timestamp { font-size: 9.5px; color: ${palette.muted}; }
    .dm-export-footer {
      padding: 10px 20px;
      border-top: 1px solid ${palette.border};
      background: ${palette.surface};
      color: ${palette.muted};
      font-size: 11px;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="dm-export-shell">
    <div class="dm-export-header">
      <div class="dm-header-left">
        ${headerAvatar}
        <div>
          <h1 class="dm-header-title">
            ${escapeHtml(activeThread.title)}
            ${partnerHandle ? `<span class="dm-header-handle">@${escapeHtml(partnerHandle)}</span>` : ''}
          </h1>
          <div class="dm-header-sub">${escapeHtml((activeThread.participants || []).join(', '))}</div>
        </div>
      </div>
      <div class="dm-header-meta">
        <div><strong>${Number(activeThread.messageCount || messages.length).toLocaleString()}</strong> messages</div>
        <div>Exported ${escapeHtml(exportDate)}</div>
      </div>
    </div>
    <div class="dm-canvas">
      ${bodyChunks.join('\n')}
    </div>
    <div class="dm-export-footer">
      <span>Generated with Peeksta · 100% Client-Side Archive</span>
      <span>${escapeHtml(activeThread.title)}</span>
    </div>
  </div>
</body>
</html>`;
}
