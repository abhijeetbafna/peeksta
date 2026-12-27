import { useMemo, useState } from 'react';
import { computeThreadAnalytics } from './analyticsParser';
import { Modal, ModalHeader, ModalBody, EmptyState } from './components/ui';
import { IconScale, IconMessage } from './icons';

// The account owner is the sender who appears in the most conversations.
function detectOwnerName(threads) {
  const counts = new Map();
  for (const t of threads) {
    const senders = new Set((t.messages || []).map((m) => m.sender).filter(Boolean));
    for (const s of senders) counts.set(s, (counts.get(s) || 0) + 1);
  }
  let best = '';
  let bestCount = 0;
  for (const [name, c] of counts) {
    if (c > bestCount) {
      best = name;
      bestCount = c;
    }
  }
  return bestCount > 1 ? best : '';
}

function parseDurationToSec(str) {
  if (!str || str === 'N/A') return null;
  if (str.endsWith('h')) return parseFloat(str) * 3600;
  const m = str.match(/(?:(\d+)m)?\s*(?:(\d+)s)?/);
  if (!m) return null;
  return parseInt(m[1] || '0', 10) * 60 + parseInt(m[2] || '0', 10);
}

export default function CompareChatsModal({
  isOpen,
  onClose,
  threads = [],
  isDark,
  chatTheme
}) {
  const ownerName = useMemo(() => detectOwnerName(threads), [threads]);
  const [leftKey, setLeftKey] = useState(threads[0]?.threadKey || '');
  const [rightKey, setRightKey] = useState(threads[1]?.threadKey || threads[0]?.threadKey || '');

  const activeLeftKey = threads.some((t) => t.threadKey === leftKey)
    ? leftKey
    : (threads[0]?.threadKey || '');
  const activeRightKey = threads.some((t) => t.threadKey === rightKey)
    ? rightKey
    : (threads[1]?.threadKey || threads[0]?.threadKey || '');

  const resolvedChatTheme =
    chatTheme ?? (isDark === true ? 'dark' : isDark === false ? 'light' : undefined);

  const leftThread = threads.find((t) => t.threadKey === activeLeftKey) || null;
  const rightThread = threads.find((t) => t.threadKey === activeRightKey) || null;

  const left = useMemo(
    () => (leftThread ? computeThreadAnalytics(leftThread, ownerName) : null),
    [leftThread, ownerName]
  );
  const right = useMemo(
    () => (rightThread ? computeThreadAnalytics(rightThread, ownerName) : null),
    [rightThread, ownerName]
  );

  const busiestMonth = (a) => {
    const list = a?.monthlyCounts || [];
    if (!list.length) return null;
    return list.reduce((best, m) => (m.count > best.count ? m : best), list[0]);
  };

  // higher: 'high' = bigger wins, 'low' = smaller wins, null = no winner
  const rows = [
    { label: 'Total messages', get: (a) => a.totalMsgs, fmt: (v) => v.toLocaleString(), higher: 'high' },
    { label: 'Active days', get: (a) => a.uniqueActiveDays, fmt: (v) => v.toLocaleString(), higher: 'high' },
    { label: 'Longest daily streak', get: (a) => a.maxStreakDays, fmt: (v) => `${v} ${v === 1 ? 'day' : 'days'}`, higher: 'high' },
    { label: 'First message', get: (a) => a.firstMsgDate, fmt: (v) => v, higher: null },
    {
      label: 'Busiest month',
      get: (a) => busiestMonth(a),
      fmt: (v) => (v ? `${v.label} (${v.count})` : '—'),
      higher: null
    },
    { label: 'Your share of messages', get: (a) => a.mePct, fmt: (v) => `${v}%`, higher: null },
    {
      label: 'Your avg reply time',
      get: (a) => parseDurationToSec(a.avgResponseTimeMe),
      fmt: (_v, a) => a.avgResponseTimeMe,
      higher: 'low'
    },
    {
      label: 'Their avg reply time',
      get: (a) => parseDurationToSec(a.avgResponseTimePartner),
      fmt: (_v, a) => a.avgResponseTimePartner,
      higher: 'low'
    },
    { label: 'Late-night messages', get: (a) => a.lateNightTotal, fmt: (v) => v.toLocaleString(), higher: 'high' },
    {
      label: 'Laugh moments',
      get: (a) => (a.laughterMe || 0) + (a.laughterPartner || 0),
      fmt: (v) => v.toLocaleString(),
      higher: 'high'
    },
    {
      label: 'Photos shared',
      get: (a) => (a.photosMe || 0) + (a.photosPartner || 0),
      fmt: (v) => v.toLocaleString(),
      higher: 'high'
    },
    {
      label: 'Reels shared',
      get: (a) => (a.reelsMe || 0) + (a.reelsPartner || 0),
      fmt: (v) => v.toLocaleString(),
      higher: 'high'
    }
  ];

  const selectStyle = {
    width: '100%',
    height: '40px',
    backgroundColor: 'var(--surface-canvas)',
    color: 'var(--ink-primary)',
    padding: '0 12px',
    borderRadius: 'var(--radius-md)',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer'
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="720px"
      chatTheme={resolvedChatTheme}
      ariaLabel="Compare Chats"
    >
      <ModalHeader
        title="Compare Chats"
        subtitle={`Side-by-side stats for any two conversations${ownerName ? ` · you are "${ownerName}"` : ''}`}
        icon={<IconScale size={18} />}
        onClose={onClose}
        closeLabel="Close compare chats"
      />

      <ModalBody>
        {threads.length < 2 ? (
          <EmptyState
            icon={<IconMessage size={20} />}
            title="Need at least two conversations"
            description="Upload at least two DM conversations to compare their activity, response speeds, and media sharing side by side."
          />
        ) : (
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '10px',
                marginBottom: '16px'
              }}
            >
              <select
                aria-label="First conversation to compare"
                value={activeLeftKey}
                onChange={(e) => setLeftKey(e.target.value)}
                style={{
                  ...selectStyle,
                  border: '1.5px solid var(--bento-accent, var(--brand-primary))'
                }}
              >
                {threads.map((t) => (
                  <option key={t.threadKey} value={t.threadKey}>
                    {t.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Second conversation to compare"
                value={activeRightKey}
                onChange={(e) => setRightKey(e.target.value)}
                style={{
                  ...selectStyle,
                  border: '1.5px solid var(--status-info)'
                }}
              >
                {threads.map((t) => (
                  <option key={t.threadKey} value={t.threadKey}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            {left && right ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {rows.map((row) => {
                  const lv = row.get(left);
                  const rv = row.get(right);
                  let leftWins = false;
                  let rightWins = false;
                  if (row.higher && typeof lv === 'number' && typeof rv === 'number' && lv !== rv) {
                    if (row.higher === 'high') {
                      leftWins = lv > rv;
                      rightWins = rv > lv;
                    } else {
                      leftWins = lv < rv;
                      rightWins = rv < lv;
                    }
                  }

                  const renderCell = (val, a, wins, tone) => {
                    const color =
                      tone === 'left'
                        ? 'var(--bento-accent, var(--brand-primary))'
                        : 'var(--status-info)';
                    const bg =
                      tone === 'left'
                        ? 'var(--bento-accent-soft, var(--brand-soft))'
                        : 'var(--status-info-soft)';
                    const border =
                      tone === 'left'
                        ? 'var(--bento-accent-border, var(--brand-border))'
                        : 'var(--status-info-border)';

                    return (
                      <div
                        style={{
                          textAlign: 'center',
                          fontSize: '13px',
                          fontWeight: wins ? 700 : 500,
                          color: wins ? color : 'var(--ink-primary)',
                          backgroundColor: wins ? bg : 'transparent',
                          border: wins ? `1px solid ${border}` : '1px solid transparent',
                          borderRadius: 'var(--radius-sm)',
                          padding: '5px 8px',
                          wordBreak: 'break-word'
                        }}
                      >
                        {val === null || val === undefined ? 'N/A' : row.fmt(val, a)}
                        {wins ? ' (Lead)' : ''}
                      </div>
                    );
                  };

                  return (
                    <div
                      key={row.label}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr) minmax(110px, 1.1fr) minmax(0, 1fr)',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: 'var(--surface-canvas)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '8px 10px'
                      }}
                    >
                      {renderCell(lv, left, leftWins, 'left')}
                      <div
                        style={{
                          textAlign: 'center',
                          fontSize: '11px',
                          color: 'var(--ink-secondary)',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        {row.label}
                      </div>
                      {renderCell(rv, right, rightWins, 'right')}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  padding: '24px',
                  textAlign: 'center',
                  color: 'var(--ink-secondary)',
                  fontSize: '13px'
                }}
              >
                Not enough messages in one of these chats to compare.
              </div>
            )}
          </div>
        )}
      </ModalBody>
    </Modal>
  );
}
