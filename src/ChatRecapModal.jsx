import { useState, useRef } from 'react';
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from './components/ui';
import { UserAvatar } from './components/UserAvatar';
import { CHAT_RECAP_THEMES } from './theme/theme';
import { IconDownload, IconCopy, IconCheckCircle, IconMessage } from './icons';

function drawRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.rect(x, y, w, h);
}

export default function ChatRecapModal({
  isOpen = false,
  onClose,
  activeThread,
  analytics,
  isDark,
  chatTheme,
  handleOverrides = {},
  userHandles = {}
}) {
  const [selectedTheme, setSelectedTheme] = useState('aubergine');
  const [copyStatus, setCopyStatus] = useState('idle'); // 'idle' | 'copied' | 'failed'
  const cardRef = useRef(null);

  if (!activeThread || !analytics) return null;

  const resolvedChatTheme =
    chatTheme ?? (isDark === true ? 'dark' : isDark === false ? 'light' : undefined);

  const theme = CHAT_RECAP_THEMES[selectedTheme] || CHAT_RECAP_THEMES.aubergine;

  const {
    totalMsgs,
    meName,
    partnerName,
    mePct,
    partnerPct,
    avgResponseTimeMe,
    avgResponseTimePartner,
    peakHourStr,
    peakDayStr,
    topEmojisCombined,
    topKeywords,
    uniqueActiveDays,
    maxStreakDays
  } = analytics;

  const resolveHandle = (displayName, isPartner = false) => {
    const key = String(displayName || '').trim().toLowerCase();
    if (key && userHandles[key]) return userHandles[key];
    if (isPartner && activeThread?.threadKey && handleOverrides[activeThread.threadKey]) {
      return handleOverrides[activeThread.threadKey];
    }
    if (displayName && !/\s/.test(String(displayName).trim()) && key !== 'you') {
      return key;
    }
    return '';
  };

  const meHandle = resolveHandle(meName, false);
  const partnerHandle = resolveHandle(partnerName, true);

  const topEmoji = topEmojisCombined && topEmojisCombined[0] ? topEmojisCombined[0][0] : '-';
  const topWord = topKeywords && topKeywords[0] ? topKeywords[0][0] : 'Chat';

  const handleCopySummary = async () => {
    const text =
      `Peeksta Chat Recap for ${activeThread.title}\n\n` +
      `Total Messages: ${totalMsgs.toLocaleString()}\n` +
      `Day Streak: ${maxStreakDays} Days\n` +
      `Active Days: ${uniqueActiveDays}\n` +
      `Message Split: ${meName} (${mePct}%) vs ${partnerName} (${partnerPct}%)\n` +
      `Avg Reply Speed: ${meName} (${avgResponseTimeMe}) | ${partnerName} (${avgResponseTimePartner})\n` +
      `Peak Hour: ${peakHourStr}\n` +
      `Peak Day: ${peakDayStr}\n` +
      `Top Emoji: ${topEmoji}\n` +
      `Favorite Word: "${topWord}"\n\n` +
      `Generated with Peeksta Instagram Analyzer`;

    try {
      if (navigator?.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setCopyStatus('copied');
      } else {
        setCopyStatus('failed');
      }
    } catch {
      setCopyStatus('failed');
    }
    setTimeout(() => setCopyStatus('idle'), 2500);
  };

  // Download high-resolution 1080x1920 PNG using HTML5 Canvas matching CHAT_RECAP_THEMES
  const handleDownloadPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [stopStart, stopMid, stopEnd] = theme.gradientStops;
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, stopStart);
    grad.addColorStop(0.5, stopMid);
    grad.addColorStop(1, stopEnd);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Subtle geometric accents
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.arc(900, 200, 340, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(160, 1700, 380, 0, Math.PI * 2);
    ctx.fill();

    // Main Card Container Box
    ctx.fillStyle = theme.cardBg;
    drawRoundedRect(ctx, 80, 140, 920, 1640, 48);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Watermark Header
    ctx.fillStyle = theme.text;
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PEEKSTA CHAT RECAP', 540, 240);

    ctx.fillStyle = theme.subText;
    ctx.font = '500 28px sans-serif';
    ctx.fillText(`Conversation with ${activeThread.title}`, 540, 290);

    // Big Hero Stat
    ctx.fillStyle = theme.text;
    ctx.font = 'bold 96px sans-serif';
    ctx.fillText(totalMsgs.toLocaleString(), 540, 440);

    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('TOTAL MESSAGES EXCHANGED', 540, 500);

    // Divider Line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(160, 550);
    ctx.lineTo(920, 550);
    ctx.stroke();

    const drawStatBox = (x, y, w, h, val, label) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      drawRoundedRect(ctx, x, y, w, h, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = theme.text;
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(val, x + w / 2, y + 72);

      ctx.fillStyle = theme.subText;
      ctx.font = '600 24px sans-serif';
      ctx.fillText(label, x + w / 2, y + 116);
    };

    drawStatBox(140, 600, 380, 150, `${maxStreakDays} Days`, 'Longest Streak');
    drawStatBox(560, 600, 380, 150, `${uniqueActiveDays}`, 'Active Days');
    drawStatBox(140, 780, 380, 150, peakHourStr, 'Peak Hour');
    drawStatBox(560, 780, 380, 150, peakDayStr, 'Peak Day');

    // Message Share Ratio Box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    drawRoundedRect(ctx, 140, 970, 800, 220, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Message Volume Split', 180, 1025);

    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`${meName}: ${mePct}%`, 180, 1072);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.subText;
    ctx.fillText(`${partnerName}: ${partnerPct}%`, 900, 1072);

    // Progress Bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    drawRoundedRect(ctx, 180, 1094, 720, 24, 12);
    ctx.fill();

    const meWidth = Math.max(0, Math.min(720, (720 * mePct) / 100));
    if (meWidth > 0) {
      ctx.fillStyle = theme.accent;
      drawRoundedRect(ctx, 180, 1094, meWidth, 24, 12);
      ctx.fill();
    }

    if (720 - meWidth > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      drawRoundedRect(ctx, 180 + meWidth, 1094, 720 - meWidth, 24, 12);
      ctx.fill();
    }

    // Average Reply Speed Box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    drawRoundedRect(ctx, 140, 1230, 800, 170, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Avg Reply Speed', 180, 1280);

    ctx.font = 'bold 32px sans-serif';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`${meName}: ${avgResponseTimeMe}`, 180, 1340);
    ctx.fillStyle = theme.text;
    ctx.fillText(`${partnerName}: ${avgResponseTimePartner}`, 560, 1340);

    // Top Emoji & Top Word Box
    drawStatBox(140, 1430, 380, 150, topEmoji, 'Top Emoji');
    drawStatBox(560, 1430, 380, 150, `"${topWord}"`, 'Top Keyword');

    // Footer Watermark
    ctx.fillStyle = theme.subText;
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Created with Peeksta · 100% Private Client-Side Analyzer', 540, 1720);

  const buildRecapFilename = () => {
    const slug = String(activeThread.title || 'chat')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'chat';
    const dateStamp = new Date().toISOString().slice(0, 10);
    return `peeksta-recap-${slug}-${dateStamp}.png`;
  };

  const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = buildRecapFilename();
    link.href = dataUrl;
    link.click();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="540px"
      chatTheme={resolvedChatTheme}
      ariaLabel="Chat Recap and Story Card"
    >
      <ModalHeader
        title="Chat Recap & Story Card"
        subtitle={`Shareable stats for ${activeThread.title}`}
        icon={<IconMessage size={18} />}
        onClose={onClose}
        closeLabel="Close chat recap"
      />

      <ModalBody style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Theme Selector Pills */}
        <div
          style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}
          role="group"
          aria-label="Recap card color themes"
        >
          {Object.values(CHAT_RECAP_THEMES).map((t) => {
            const active = selectedTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTheme(t.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: active
                    ? '1.5px solid var(--bento-accent, var(--brand-primary))'
                    : '1px solid var(--border-subtle)',
                  backgroundColor: active
                    ? 'var(--bento-accent-soft, var(--brand-soft))'
                    : 'var(--surface-canvas)',
                  color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {t.name}
              </button>
            );
          })}
        </div>

        {/* 9:16 PREVIEW STORY CARD */}
        <div
          ref={cardRef}
          style={{
            background: theme.bg,
            borderRadius: 'var(--radius-xl)',
            padding: '22px 20px',
            color: theme.text,
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            flexShrink: 0,
            boxShadow: 'var(--shadow-card)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Top Brand Tag */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: theme.accent
              }}
            >
              PEEKSTA CHAT RECAP
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                background: theme.cardBg,
                border: '1px solid rgba(255, 255, 255, 0.16)',
                padding: '3px 9px',
                borderRadius: 'var(--radius-pill)',
                color: theme.text
              }}
            >
              100% PRIVATE
            </span>
          </div>

          {/* User Avatars & Names */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '2px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <UserAvatar
                username={meHandle}
                title={meName}
                size={42}
                isDark={true}
                style={{ border: '2px solid rgba(255, 255, 255, 0.85)' }}
              />
              <UserAvatar
                username={partnerHandle}
                title={partnerName}
                size={42}
                isDark={true}
                style={{ marginLeft: '-12px', border: '2px solid rgba(255, 255, 255, 0.85)' }}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <h4
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '16px',
                  fontWeight: 800,
                  margin: 0,
                  color: theme.text
                }}
              >
                {activeThread.title}
              </h4>
              <span style={{ fontSize: '11.5px', color: theme.subText }}>
                {totalMsgs.toLocaleString()} total messages
              </span>
            </div>
          </div>

          {/* Big Hero Number Card */}
          <div
            style={{
              background: theme.cardBg,
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '38px',
                fontWeight: 800,
                color: theme.text,
                lineHeight: 1
              }}
            >
              {totalMsgs.toLocaleString()}
            </div>
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginTop: '6px',
                color: theme.accent
              }}
            >
              Messages Exchanged
            </div>
          </div>

          {/* 2x2 Highlights Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div
              style={{
                background: theme.cardBg,
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(255, 255, 255, 0.14)'
              }}
            >
              <div style={{ fontSize: '16px', fontWeight: 800, color: theme.text }}>{maxStreakDays} Days</div>
              <div style={{ fontSize: '10px', color: theme.subText, textTransform: 'uppercase', marginTop: '2px' }}>
                Day Streak
              </div>
            </div>
            <div
              style={{
                background: theme.cardBg,
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(255, 255, 255, 0.14)'
              }}
            >
              <div style={{ fontSize: '16px', fontWeight: 800, color: theme.text }}>{uniqueActiveDays} Days</div>
              <div style={{ fontSize: '10px', color: theme.subText, textTransform: 'uppercase', marginTop: '2px' }}>
                Active Days
              </div>
            </div>
            <div
              style={{
                background: theme.cardBg,
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(255, 255, 255, 0.14)'
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 800, color: theme.text }}>{peakHourStr}</div>
              <div style={{ fontSize: '10px', color: theme.subText, textTransform: 'uppercase', marginTop: '2px' }}>
                Peak Hour
              </div>
            </div>
            <div
              style={{
                background: theme.cardBg,
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(255, 255, 255, 0.14)'
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 800, color: theme.text }}>{peakDayStr}</div>
              <div style={{ fontSize: '10px', color: theme.subText, textTransform: 'uppercase', marginTop: '2px' }}>
                Peak Day
              </div>
            </div>
          </div>

          {/* Reply Speed & Top Emoji Bar */}
          <div
            style={{
              background: theme.cardBg,
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}
          >
            <div>
              <div style={{ fontSize: '10px', color: theme.subText, textTransform: 'uppercase' }}>
                Avg Reply Speed
              </div>
              <div style={{ fontSize: '13px', fontWeight: 800, marginTop: '2px', color: theme.text }}>
                {meName}: {avgResponseTimeMe}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '10px', color: theme.subText, textTransform: 'uppercase' }}>
                Top Emoji
              </div>
              <div style={{ fontSize: '20px', lineHeight: 1.1 }}>{topEmoji}</div>
            </div>
          </div>

          {/* Footer watermark */}
          <div style={{ textAlign: 'center', fontSize: '10px', color: theme.subText, marginTop: '2px' }}>
            Generated with Peeksta · Instagram Chat Studio
          </div>
        </div>
      </ModalBody>

      <ModalFooter style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Button variant="outline" size="md" onClick={handleCopySummary} style={{ flex: '1 1 180px' }}>
          {copyStatus === 'copied' ? <IconCheckCircle size={15} /> : <IconCopy size={15} />}
          {copyStatus === 'copied'
            ? 'Copied Summary!'
            : copyStatus === 'failed'
            ? 'Clipboard Unavailable'
            : 'Copy Text Stats'}
        </Button>

        <Button variant="primary" size="md" onClick={handleDownloadPNG} style={{ flex: '1 1 180px' }}>
          <IconDownload size={15} />
          Download PNG Card
        </Button>
      </ModalFooter>
    </Modal>
  );
}
