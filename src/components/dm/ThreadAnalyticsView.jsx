import { useRef, useState } from 'react';
import { ANALYTICS_BADGE_ICONS } from '../../theme/theme';
import {
  IconArrowUpRight,
  IconAward,
  IconBarChart,
  IconBookOpen,
  IconCalendar,
  IconClock,
  IconDownload,
  IconFileText,
  IconFilm,
  IconGlobe,
  IconHelpCircle,
  IconImage,
  IconMessage,
  IconMic,
  IconMoon,
  IconScale,
  IconSearch,
  IconSmile,
  IconTrendingUp,
  IconUsers
} from '../../icons';

function getTodayMonthDayLabel() {
  return new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
}

function renderBadgeIcon(iconKey) {
  switch (iconKey) {
    case ANALYTICS_BADGE_ICONS.moon:
      return <IconMoon size={18} />;
    case ANALYTICS_BADGE_ICONS.film:
      return <IconFilm size={18} />;
    case ANALYTICS_BADGE_ICONS.speed:
      return <IconClock size={18} />;
    case ANALYTICS_BADGE_ICONS.streak:
      return <IconCalendar size={18} />;
    case ANALYTICS_BADGE_ICONS.mic:
      return <IconMic size={18} />;
    case ANALYTICS_BADGE_ICONS.book:
      return <IconBookOpen size={18} />;
    case ANALYTICS_BADGE_ICONS.users:
      return <IconUsers size={18} />;
    default:
      return <IconAward size={18} />;
  }
}

export function ThreadAnalyticsView({
  analytics,
  thread,
  onOpenRecap,
  onJumpToMessage,
  onNotify,
  isDark = true
}) {
  const exportRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [todayLabel] = useState(() => getTodayMonthDayLabel());

  const handleDownloadPng = async () => {
    if (!exportRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(exportRef.current, {
        pixelRatio: 2,
        backgroundColor: isDark ? '#111015' : '#F7F5F2',
        skipFonts: true,
        cacheBust: false,
        filter: (node) => !(node.dataset && node.dataset.exportIgnore === 'true')
      });
      const slug = String(thread?.title || 'chat')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'chat';
      const dateStamp = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `peeksta-insights-${slug}-${dateStamp}.png`;
      a.click();
      onNotify?.(`Saved peeksta-insights-${slug}-${dateStamp}.png`, 'info');
    } catch (err) {
      console.error('PNG export failed', err);
      onNotify?.('Could not generate the insights PNG. Try exporting PDF or Story Recap instead.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  if (!analytics) {
    return (
      <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--chat-muted)' }}>
        <IconBarChart size={32} style={{ color: 'var(--chat-accent)', marginBottom: '10px' }} />
        <h4 style={{ fontSize: '15px', color: 'var(--chat-ink)', margin: '0 0 6px' }}>
          No Analytics Available
        </h4>
        <p style={{ fontSize: '12.5px', margin: 0 }}>
          Not enough message history to calculate analytics for this conversation.
        </p>
      </div>
    );
  }

  const {
    totalMsgs,
    meName,
    partnerName,
    meCount,
    partnerCount,
    mePct,
    partnerPct,
    avgResponseTimeMe,
    avgResponseTimePartner,
    hourlyCounts,
    peakHourStr,
    dayCounts,
    dayNames,
    peakDayStr,
    topEmojisCombined,
    topKeywords,
    uniqueActiveDays,
    maxStreakDays,
    firstMsgDate,
    firstMsgTime,
    firstMsgId,
    firstMsgSender,
    lastMsgDate,
    lastMsgTime,
    lastMsgId,
    lastMsgSender,
    peakDateStr,
    peakDateCount,
    peakDateMsgId,
    avgCharsMe,
    avgWordsMe,
    avgCharsPartner,
    avgWordsPartner,
    lateNightCountMe,
    lateNightCountPartner,
    lateNightTotal,
    initiationsMe,
    initiationsPartner,
    reelsMe,
    reelsPartner,
    photosMe,
    photosPartner,
    laughterMe = 0,
    laughterPartner = 0,
    doubleTextingMe = 0,
    doubleTextingPartner = 0,
    medianResponseTimeMe = 'N/A',
    medianResponseTimePartner = 'N/A',
    responseBucketsMe = [0, 0, 0, 0],
    responseBucketsPartner = [0, 0, 0, 0],
    chatSpanDays = 0,
    avgMsgsPerActiveDay = 0,
    longestBurst = { count: 0, sender: '' },
    longestGap = { days: 0, date: '' },
    timeOfDayBuckets = [],
    lengthBuckets = [],
    contentMix = null,
    topDomains = [],
    activeDayRatioPct = 0,
    weekdayCount = 0,
    weekendCount = 0,
    weekdayPct = 0,
    weekendPct = 0,
    firstHalfCount = 0,
    secondHalfCount = 0,
    momentumDeltaPct = 0,
    maxResponseTimeMe = 'N/A',
    maxResponseTimePartner = 'N/A',
    topHashtags = [],
    exclamationMe = 0,
    exclamationPartner = 0,
    editedCount = 0,
    linksMe = 0,
    linksPartner = 0,
    uniqueWordsCount = 0,
    lexicalRichnessPct = 0,
    longestMsg = null,
    topReactionsMe = [],
    topReactionsPartner = [],
    emojiTotalMe = 0,
    emojiTotalPartner = 0,
    questionsMe = 0,
    questionsPartner = 0,
    badges = [],
    topStartersMe = [],
    topStartersPartner = [],
    monthlyCounts = [],
    onThisDay = []
  } = analytics;

  const maxHourVal = Math.max(...hourlyCounts, 1);
  const maxDayVal = Math.max(...dayCounts, 1);
  const maxMonthVal = Math.max(...monthlyCounts.map((m) => m.count), 1);
  const peakMonth = monthlyCounts.reduce((best, m) => (!best || m.count > best.count ? m : best), null);

  return (
    <div ref={exportRef} className="dm-subview-stack">
      {/* Header Banner */}
      <div className="dm-banner-card">
        <div>
          <h3
            style={{
              margin: '0 0 4px',
              fontFamily: 'var(--font-display)',
              fontSize: '18px',
              fontWeight: 700,
              color: 'var(--chat-ink)'
            }}
          >
            Conversation Insights
          </h3>
          <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--chat-muted)' }}>
            Analytics for <strong>{thread?.title || 'Conversation'}</strong> across {(totalMsgs || 0).toLocaleString()} messages
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            data-export-ignore="true"
            className="dm-pill-btn"
            onClick={handleDownloadPng}
            disabled={isExporting}
          >
            <IconDownload size={14} />
            <span>{isExporting ? 'Generating...' : 'Download PNG'}</span>
          </button>

          {onOpenRecap && (
            <button
              type="button"
              data-export-ignore="true"
              className="dm-pill-btn dm-pill-btn--primary"
              onClick={onOpenRecap}
            >
              <IconAward size={14} />
              <span>Story Recap Card</span>
            </button>
          )}

          <div className="dm-sub-panel" style={{ padding: '8px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--chat-accent)' }}>{maxStreakDays}</div>
            <div style={{ fontSize: '10px', color: 'var(--chat-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Day Streak
            </div>
          </div>

          <div className="dm-sub-panel" style={{ padding: '8px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--chat-ink)' }}>{uniqueActiveDays}</div>
            <div style={{ fontSize: '10px', color: 'var(--chat-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Active Days
            </div>
          </div>
        </div>
      </div>

      {/* Personality & Activity Badges */}
      {badges.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {badges.map((b, bIdx) => (
            <div
              key={bIdx}
              className="dm-card"
              style={{
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--chat-accent-soft)',
                  color: 'var(--chat-accent)',
                  border: '1px solid var(--chat-accent-border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {renderBadgeIcon(b.icon)}
              </span>
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--chat-ink)' }}>{b.title}</div>
                <div style={{ fontSize: '11px', color: 'var(--chat-muted)' }}>{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Row 1: Timeline Milestones */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <div className="dm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--chat-accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
              First Conversation Date
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-ink)' }}>{firstMsgDate}</div>
            <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)', marginTop: '2px' }}>
              {firstMsgTime} {firstMsgSender ? `· by ${firstMsgSender}` : ''}
            </div>
          </div>
          {onJumpToMessage && firstMsgId && (
            <button
              type="button"
              data-export-ignore="true"
              className="dm-pill-btn"
              style={{ marginTop: '12px', justifyContent: 'center' }}
              onClick={() => onJumpToMessage(firstMsgId)}
            >
              Jump to 1st Message
            </button>
          )}
        </div>

        <div className="dm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--status-warning)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
              Record Peak Day
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-ink)' }}>{peakDateStr}</div>
            <div style={{ fontSize: '11.5px', color: 'var(--status-warning)', marginTop: '2px', fontWeight: 600 }}>
              {peakDateCount} messages in 24 hours
            </div>
          </div>
          {onJumpToMessage && (peakDateMsgId || peakDateStr) && (
            <button
              type="button"
              data-export-ignore="true"
              className="dm-pill-btn"
              style={{ marginTop: '12px', justifyContent: 'center' }}
              onClick={() => onJumpToMessage(peakDateMsgId, peakDateStr)}
            >
              Jump to Peak Date
            </button>
          )}
        </div>

        <div className="dm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
              Latest Conversation Date
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-ink)' }}>{lastMsgDate}</div>
            <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)', marginTop: '2px' }}>
              {lastMsgTime} {lastMsgSender ? `· by ${lastMsgSender}` : ''}
            </div>
          </div>
          {onJumpToMessage && (lastMsgId || lastMsgDate) && (
            <button
              type="button"
              data-export-ignore="true"
              className="dm-pill-btn"
              style={{ marginTop: '12px', justifyContent: 'center' }}
              onClick={() => onJumpToMessage(lastMsgId, lastMsgDate)}
            >
              Jump to Latest Message
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Message Ratio & Reply Dynamics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconMessage size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Message Volume &amp; Length Analysis</span>
          </h4>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--chat-accent)', fontWeight: 700 }}>
              {meName}: {meCount.toLocaleString()} ({mePct}%)
            </span>
            <span style={{ color: 'var(--chat-muted)', fontWeight: 700 }}>
              {partnerName}: {partnerCount.toLocaleString()} ({partnerPct}%)
            </span>
          </div>

          <div
            style={{
              height: '10px',
              borderRadius: 'var(--radius-pill)',
              overflow: 'hidden',
              background: 'var(--chat-chart-track)',
              display: 'flex',
              marginBottom: '14px'
            }}
          >
            <div style={{ width: `${mePct}%`, background: 'var(--brand-primary)' }} />
            <div style={{ width: `${partnerPct}%`, background: 'var(--chat-muted)', opacity: 0.45 }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
            <div className="dm-sub-panel" style={{ borderLeft: '3px solid var(--brand-primary)' }}>
              <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 600 }}>{meName} Avg Length</div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--chat-ink)', marginTop: '2px' }}>
                {avgWordsMe}{' '}
                <span style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 400 }}>
                  words ({avgCharsMe} chars)
                </span>
              </div>
            </div>

            <div className="dm-sub-panel" style={{ borderLeft: '3px solid var(--border-strong)' }}>
              <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 600 }}>{partnerName} Avg Length</div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--chat-ink)', marginTop: '2px' }}>
                {avgWordsPartner}{' '}
                <span style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 400 }}>
                  words ({avgCharsPartner} chars)
                </span>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)', marginTop: '10px', textAlign: 'center' }}>
            {avgWordsMe > avgWordsPartner
              ? `${meName} writes ${Math.round(((avgWordsMe - avgWordsPartner) / (avgWordsPartner || 1)) * 100)}% longer messages on average.`
              : avgWordsPartner > avgWordsMe
                ? `${partnerName} writes ${Math.round(((avgWordsPartner - avgWordsMe) / (avgWordsMe || 1)) * 100)}% longer messages on average.`
                : 'Both participants send equally detailed messages.'}
          </div>
        </div>

        <div className="dm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h4 className="dm-card-title">
              <IconClock size={15} style={{ color: 'var(--chat-accent)' }} />
              <span>Reply Speed &amp; Dynamics</span>
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '12px' }}>
              <div className="dm-sub-panel" style={{ borderLeft: '3px solid var(--brand-primary)' }}>
                <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 600 }}>{meName} Reply Speed</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-ink)', marginTop: '2px' }}>
                  {avgResponseTimeMe}
                </div>
              </div>

              <div className="dm-sub-panel" style={{ borderLeft: '3px solid var(--border-strong)' }}>
                <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 600 }}>{partnerName} Reply Speed</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-ink)', marginTop: '2px' }}>
                  {avgResponseTimePartner}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
              <div className="dm-sub-panel">
                <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 600, marginBottom: '4px' }}>
                  Late Night (12-6 AM)
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--status-warning)' }}>
                  {lateNightTotal}{' '}
                  <span style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 400 }}>msgs</span>
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap', fontSize: '10.5px', color: 'var(--chat-muted)' }}>
                  <span>{meName}: {lateNightCountMe}</span>
                  <span>·</span>
                  <span>{partnerName}: {lateNightCountPartner}</span>
                </div>
              </div>

              <div className="dm-sub-panel">
                <div style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 600, marginBottom: '4px' }}>
                  Chat Starters (&gt;4h break)
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--status-success)' }}>
                  {initiationsMe + initiationsPartner}{' '}
                  <span style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 400 }}>starts</span>
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap', fontSize: '10.5px', color: 'var(--chat-muted)' }}>
                  <span>{meName}: {initiationsMe}</span>
                  <span>·</span>
                  <span>{partnerName}: {initiationsPartner}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Peak Hours & Peak Days */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 className="dm-card-title" style={{ margin: 0 }}>
              <IconClock size={15} style={{ color: 'var(--chat-accent)' }} />
              <span>Peak Hours Heatmap</span>
            </h4>
            <span className="dm-meta-chip dm-meta-chip--match">Peak: {peakHourStr}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '90px', paddingTop: '8px' }}>
            {hourlyCounts.map((count, hIdx) => {
              const hPct = Math.round((count / maxHourVal) * 100);
              const isPeak = count === maxHourVal && count > 0;
              return (
                <div
                  key={hIdx}
                  title={`${hIdx}:00 - ${count} messages`}
                  style={{
                    flex: 1,
                    height: `${Math.max(hPct, 6)}%`,
                    background: isPeak ? 'var(--chat-chart-bar)' : 'var(--chat-chart-track)',
                    borderRadius: '3px 3px 0 0'
                  }}
                />
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--chat-muted)', marginTop: '6px' }}>
            <span>12 AM</span>
            <span>6 AM</span>
            <span>12 PM</span>
            <span>6 PM</span>
            <span>11 PM</span>
          </div>
        </div>

        <div className="dm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 className="dm-card-title" style={{ margin: 0 }}>
              <IconCalendar size={15} style={{ color: 'var(--chat-accent)' }} />
              <span>Activity by Day of Week</span>
            </h4>
            <span className="dm-meta-chip dm-meta-chip--match">Peak: {peakDayStr}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '90px', paddingTop: '8px' }}>
            {dayCounts.map((count, dIdx) => {
              const dPct = Math.round((count / maxDayVal) * 100);
              const isPeak = count === maxDayVal && count > 0;
              return (
                <div
                  key={dIdx}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    height: '100%',
                    justifyContent: 'flex-end'
                  }}
                >
                  <div
                    title={`${dayNames[dIdx]}: ${count} messages`}
                    style={{
                      width: '100%',
                      height: `${Math.max(dPct, 8)}%`,
                      background: isPeak ? 'var(--chat-chart-bar)' : 'var(--chat-chart-track)',
                      borderRadius: '4px 4px 0 0'
                    }}
                  />
                  <span style={{ fontSize: '10px', color: isPeak ? 'var(--chat-ink)' : 'var(--chat-muted)', fontWeight: isPeak ? 700 : 500 }}>
                    {dayNames[dIdx]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 4: Top Emojis, Media, Top Keywords */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconSmile size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Top Emojis Exchanged</span>
          </h4>
          {topEmojisCombined.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {topEmojisCombined.map(([emoji, count], eIdx) => (
                <div
                  key={eIdx}
                  className="dm-sub-panel"
                  style={{ padding: '6px 11px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <span style={{ fontSize: '17px' }}>{emoji}</span>
                  <span style={{ fontSize: '11px', color: 'var(--chat-muted)', fontWeight: 700 }}>x{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: 'var(--chat-muted)' }}>No emojis detected.</div>
          )}
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconImage size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Shared Media &amp; Reels</span>
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '9px 12px' }}>
              <span style={{ color: 'var(--chat-muted)' }}>Reels Shared</span>
              <span style={{ color: 'var(--chat-ink)', fontWeight: 700 }}>
                {reelsMe} ({meName}) vs {reelsPartner} ({partnerName})
              </span>
            </div>
            <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '9px 12px' }}>
              <span style={{ color: 'var(--chat-muted)' }}>Photos Sent</span>
              <span style={{ color: 'var(--chat-ink)', fontWeight: 700 }}>
                {photosMe} vs {photosPartner}
              </span>
            </div>
          </div>
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconFileText size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Top Keywords</span>
          </h4>
          {topKeywords.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {topKeywords.slice(0, 8).map(([word, count], wIdx) => (
                <span
                  key={wIdx}
                  className={`dm-meta-chip ${wIdx === 0 ? 'dm-meta-chip--match' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '11.5px' }}
                >
                  {word} <span style={{ opacity: 0.7, fontSize: '10px' }}>({count})</span>
                </span>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: 'var(--chat-muted)' }}>No text keywords.</div>
          )}
        </div>
      </div>

      {/* Row 5: Interaction Dynamics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconMessage size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Double Texting Frequency</span>
          </h4>
          <div style={{ fontSize: '12px', color: 'var(--chat-muted)', marginBottom: '10px' }}>
            Consecutive messages sent without waiting for a reply:
          </div>
          <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '8px 12px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--chat-accent)', fontWeight: 700 }}>{meName}</span>
            <span style={{ color: 'var(--chat-ink)', fontWeight: 800 }}>{doubleTextingMe} times</span>
          </div>
          <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '8px 12px' }}>
            <span style={{ color: 'var(--chat-muted)', fontWeight: 700 }}>{partnerName}</span>
            <span style={{ color: 'var(--chat-ink)', fontWeight: 800 }}>{doubleTextingPartner} times</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontWeight: 600 }}>
            {doubleTextingMe > doubleTextingPartner ? (
              <>
                <IconAward size={13} style={{ color: 'var(--chat-accent)' }} />
                <span>{meName} double-texts more frequently</span>
              </>
            ) : doubleTextingPartner > doubleTextingMe ? (
              <>
                <IconAward size={13} style={{ color: 'var(--chat-accent)' }} />
                <span>{partnerName} double-texts more frequently</span>
              </>
            ) : (
              <>
                <IconScale size={13} style={{ color: 'var(--chat-accent)' }} />
                <span>Equal double-texting ratio</span>
              </>
            )}
          </div>
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconHelpCircle size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Curiosity &amp; Questions Score</span>
          </h4>
          <div style={{ fontSize: '12px', color: 'var(--chat-muted)', marginBottom: '10px' }}>
            Total question messages sent:
          </div>
          <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '8px 12px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--chat-accent)', fontWeight: 700 }}>{meName}</span>
            <span style={{ color: 'var(--chat-ink)', fontWeight: 800 }}>{questionsMe} questions</span>
          </div>
          <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '8px 12px' }}>
            <span style={{ color: 'var(--chat-muted)', fontWeight: 700 }}>{partnerName}</span>
            <span style={{ color: 'var(--chat-ink)', fontWeight: 800 }}>{questionsPartner} questions</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontWeight: 600 }}>
            {questionsMe > questionsPartner ? (
              <>
                <IconSearch size={13} style={{ color: 'var(--chat-accent)' }} />
                <span>{meName} asks more questions</span>
              </>
            ) : questionsPartner > questionsMe ? (
              <>
                <IconSearch size={13} style={{ color: 'var(--chat-accent)' }} />
                <span>{partnerName} asks more questions</span>
              </>
            ) : (
              <>
                <IconUsers size={13} style={{ color: 'var(--chat-accent)' }} />
                <span>Balanced curiosity from both sides</span>
              </>
            )}
          </div>
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconSmile size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Humor &amp; Laughter Meter</span>
          </h4>
          <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '8px 12px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--chat-muted)' }}>{meName} Laughter Triggers</span>
            <span style={{ color: 'var(--chat-accent)', fontWeight: 800 }}>{laughterMe}</span>
          </div>
          <div className="dm-sub-panel" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '8px 12px', marginBottom: '10px' }}>
            <span style={{ color: 'var(--chat-muted)' }}>{partnerName} Laughter Triggers</span>
            <span style={{ color: 'var(--chat-ink)', fontWeight: 800 }}>{laughterPartner}</span>
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)', textAlign: 'center', fontWeight: 600 }}>
            {laughterMe + laughterPartner} total laugh moments shared
          </div>
        </div>
      </div>

      {/* Row 6: Monthly Timeline */}
      {monthlyCounts.length > 0 && (
        <div className="dm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <h4 className="dm-card-title" style={{ margin: 0 }}>
              <IconTrendingUp size={15} style={{ color: 'var(--chat-accent)' }} />
              <span>Relationship Timeline</span>
              <span style={{ fontSize: '11.5px', color: 'var(--chat-muted)', fontWeight: 500 }}>
                · messages per month
              </span>
            </h4>
            {peakMonth && (
              <span className="dm-meta-chip dm-meta-chip--match">
                Busiest: {peakMonth.label} ({peakMonth.count.toLocaleString()})
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: monthlyCounts.length > 40 ? '1px' : '3px', height: '120px' }}>
            {monthlyCounts.map((m) => {
              const pct = Math.round((m.count / maxMonthVal) * 100);
              const isPeak = peakMonth && m.key === peakMonth.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  title={`${m.label}: ${m.count.toLocaleString()} messages — click to jump`}
                  aria-label={`Jump to ${m.label}, ${m.count} messages`}
                  onClick={() => onJumpToMessage && onJumpToMessage(m.firstMsgId)}
                  style={{
                    flex: 1,
                    minWidth: '3px',
                    padding: 0,
                    border: 'none',
                    height: `${Math.max(pct, 4)}%`,
                    background: isPeak ? 'var(--chat-chart-bar)' : 'var(--chat-chart-track)',
                    borderRadius: '3px 3px 0 0',
                    cursor: onJumpToMessage ? 'pointer' : 'default'
                  }}
                />
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--chat-muted)', marginTop: '6px' }}>
            <span>{monthlyCounts[0].label}</span>
            {monthlyCounts.length > 2 && <span>{monthlyCounts[Math.floor(monthlyCounts.length / 2)].label}</span>}
            {monthlyCounts.length > 1 && <span>{monthlyCounts[monthlyCounts.length - 1].label}</span>}
          </div>
        </div>
      )}

      {/* Row 8: Cadence Highlights, Response Speed Distribution, Time of Day */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconCalendar size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Conversation Cadence</span>
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="dm-sub-panel" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--chat-ink)' }}>
                {chatSpanDays.toLocaleString()}d
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>Total Chat Span</div>
            </div>
            <div className="dm-sub-panel" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--chat-accent)' }}>
                {avgMsgsPerActiveDay}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>Msgs / Active Day</div>
            </div>
            <div className="dm-sub-panel" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--chat-ink)' }}>
                {longestBurst.count}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>
                Max Burst{longestBurst.sender ? ` (${longestBurst.sender})` : ''}
              </div>
            </div>
            <div className="dm-sub-panel" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--chat-ink)' }}>
                {longestGap.days > 0 ? `${longestGap.days}d` : '—'}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>
                Longest Quiet Gap
              </div>
            </div>
          </div>
          {longestGap.date && (
            <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginTop: '8px' }}>
              Broken on <strong style={{ color: 'var(--chat-ink)' }}>{longestGap.date}</strong>
            </div>
          )}
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconClock size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Reply Speed Distribution</span>
          </h4>
          <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginBottom: '10px' }}>
            Median: <strong style={{ color: 'var(--chat-accent)' }}>{meName} {medianResponseTimeMe}</strong> ·{' '}
            <strong style={{ color: 'var(--chat-ink)' }}>{partnerName} {medianResponseTimePartner}</strong>
          </div>
          {['Under 1m', '1–5m', '5–60m', '1–12h'].map((label, idx) => {
            const cMe = responseBucketsMe[idx] || 0;
            const cPa = responseBucketsPartner[idx] || 0;
            const maxB = Math.max(1, ...responseBucketsMe, ...responseBucketsPartner);
            return (
              <div key={label} style={{ marginBottom: '7px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--chat-muted)', marginBottom: '3px' }}>
                  <span>{label}</span>
                  <span>
                    <strong style={{ color: 'var(--chat-accent)' }}>{cMe}</strong> / {cPa}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '3px', height: '6px' }}>
                  <div style={{ flex: 1, background: 'var(--chat-chart-track)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.round((cMe / maxB) * 100)}%`, height: '100%', background: 'var(--chat-chart-bar)' }} />
                  </div>
                  <div style={{ flex: 1, background: 'var(--chat-chart-track)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.round((cPa / maxB) * 100)}%`, height: '100%', background: 'var(--chat-muted)' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconMoon size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Time-of-Day Breakdown</span>
          </h4>
          {(() => {
            const totalTod = Math.max(1, timeOfDayBuckets.reduce((s, b) => s + b.count, 0));
            return timeOfDayBuckets.map((b) => {
              const pct = Math.round((b.count / totalTod) * 100);
              return (
                <div key={b.label} style={{ marginBottom: '9px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--chat-muted)' }}>{b.label}</span>
                    <span style={{ color: 'var(--chat-ink)', fontWeight: 700 }}>
                      {b.count.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: '7px', background: 'var(--chat-chart-track)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--chat-chart-bar)', borderRadius: '99px' }} />
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>

      {/* Row 9: Content Mix, Message Length Distribution, Top Shared Domains */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        {contentMix && (
          <div className="dm-card">
            <h4 className="dm-card-title">
              <IconBarChart size={15} style={{ color: 'var(--chat-accent)' }} />
              <span>Content Mix</span>
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { label: 'Text Messages', value: contentMix.textOnly },
                { label: 'Reels & Links', value: contentMix.reelsOrLinks },
                { label: 'Photos', value: contentMix.photos },
                { label: 'Videos', value: contentMix.videos },
                { label: 'Voice Notes', value: contentMix.audio },
                { label: 'Reactions', value: contentMix.reactions }
              ].map((item) => (
                <div key={item.label} className="dm-sub-panel" style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: 'var(--chat-muted)' }}>{item.label}</span>
                  <strong style={{ color: 'var(--chat-ink)' }}>{item.value.toLocaleString()}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconFileText size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Message Length Distribution</span>
          </h4>
          {(() => {
            const totalLen = Math.max(1, lengthBuckets.reduce((s, b) => s + b.count, 0));
            return lengthBuckets.map((b) => {
              const pct = Math.round((b.count / totalLen) * 100);
              return (
                <div key={b.label} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--chat-muted)' }}>{b.label}</span>
                    <span style={{ color: 'var(--chat-ink)', fontWeight: 700 }}>
                      {b.count.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: '7px', background: 'var(--chat-chart-track)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--chat-chart-bar)', borderRadius: '99px' }} />
                  </div>
                </div>
              );
            });
          })()}
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconGlobe size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Top Shared Domains</span>
          </h4>
          {topDomains.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {topDomains.map(([domain, count]) => (
                <div
                  key={domain}
                  className="dm-sub-panel"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 11px', fontSize: '12px' }}
                >
                  <span style={{ color: 'var(--chat-ink)', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {domain}
                  </span>
                  <span className="dm-meta-chip dm-meta-chip--match">{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: 'var(--chat-muted)' }}>
              No external links or domains shared in this chat.
            </div>
          )}
        </div>
      </div>

      {/* Row 10: Weekly Rhythm, Conversation Momentum & Longest Wait, Expression & Hashtags */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconCalendar size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Weekly Rhythm &amp; Consistency</span>
          </h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--chat-muted)' }}>
              Weekdays <strong style={{ color: 'var(--chat-ink)' }}>{weekdayPct}%</strong> ({weekdayCount.toLocaleString()})
            </span>
            <span style={{ color: 'var(--chat-muted)' }}>
              Weekends <strong style={{ color: 'var(--chat-accent)' }}>{weekendPct}%</strong> ({weekendCount.toLocaleString()})
            </span>
          </div>
          <div style={{ display: 'flex', height: '10px', borderRadius: '99px', overflow: 'hidden', background: 'var(--chat-chart-track)', marginBottom: '12px' }}>
            <div style={{ width: `${weekdayPct}%`, background: 'var(--chat-muted)' }} />
            <div style={{ width: `${weekendPct}%`, background: 'var(--chat-chart-bar)' }} />
          </div>
          <div className="dm-sub-panel" style={{ padding: '9px 12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
            <span style={{ color: 'var(--chat-muted)' }}>Active Days Ratio</span>
            <strong style={{ color: 'var(--chat-accent)' }}>{activeDayRatioPct}% of span</strong>
          </div>
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconTrendingUp size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Momentum &amp; Longest Wait</span>
          </h4>
          <div className="dm-sub-panel" style={{ padding: '9px 12px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--chat-muted)' }}>1st vs 2nd Half</span>
              <strong style={{ color: momentumDeltaPct >= 0 ? 'var(--chat-accent)' : 'var(--chat-ink)' }}>
                {momentumDeltaPct > 0 ? `+${momentumDeltaPct}%` : `${momentumDeltaPct}%`}
              </strong>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginTop: '3px' }}>
              {firstHalfCount.toLocaleString()} early msgs → {secondHalfCount.toLocaleString()} recent msgs
            </div>
          </div>
          <div className="dm-sub-panel" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--chat-muted)' }}>{meName} longest wait</span>
            <strong style={{ color: 'var(--chat-ink)' }}>{maxResponseTimeMe}</strong>
          </div>
          <div className="dm-sub-panel" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
            <span style={{ color: 'var(--chat-muted)' }}>{partnerName} longest wait</span>
            <strong style={{ color: 'var(--chat-ink)' }}>{maxResponseTimePartner}</strong>
          </div>
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconAward size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Energy &amp; Shared Hashtags</span>
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <div className="dm-sub-panel" style={{ padding: '8px 10px', fontSize: '11.5px' }}>
              <div style={{ color: 'var(--chat-muted)' }}>Exclamations (!)</div>
              <strong style={{ color: 'var(--chat-ink)' }}>
                {exclamationMe} / {exclamationPartner}
              </strong>
            </div>
            <div className="dm-sub-panel" style={{ padding: '8px 10px', fontSize: '11.5px' }}>
              <div style={{ color: 'var(--chat-muted)' }}>Links Shared</div>
              <strong style={{ color: 'var(--chat-ink)' }}>
                {linksMe} / {linksPartner}
              </strong>
            </div>
          </div>
          {editedCount > 0 && (
            <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginBottom: '8px' }}>
              Edited messages preserved: <strong style={{ color: 'var(--chat-ink)' }}>{editedCount}</strong>
            </div>
          )}
          {topHashtags.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {topHashtags.slice(0, 6).map(([tag, count]) => (
                <span key={tag} className="dm-meta-chip dm-meta-chip--match" style={{ padding: '3px 8px', fontSize: '11px' }}>
                  #{tag} <span style={{ opacity: 0.72 }}>({count})</span>
                </span>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)' }}>No hashtags detected in messages.</div>
          )}
        </div>
      </div>

      {/* Row 11: Writing Style & Longest Message, Reactions & Emoji Balance */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconBookOpen size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Vocabulary &amp; Longest Message</span>
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <div className="dm-sub-panel" style={{ padding: '9px 11px' }}>
              <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--chat-ink)' }}>
                {uniqueWordsCount.toLocaleString()}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>Unique Words</div>
            </div>
            <div className="dm-sub-panel" style={{ padding: '9px 11px' }}>
              <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--chat-accent)' }}>
                {lexicalRichnessPct}%
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>Vocabulary Variety</div>
            </div>
          </div>
          {longestMsg && longestMsg.content && (
            <div className="dm-sub-panel" style={{ padding: '9px 12px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '8px' }}>
                <span style={{ color: 'var(--chat-muted)', fontSize: '11px' }}>
                  Longest ({longestMsg.wordCount} words) · <strong style={{ color: 'var(--chat-ink)' }}>{longestMsg.sender}</strong>
                </span>
                {onJumpToMessage && longestMsg.id && (
                  <button
                    type="button"
                    data-export-ignore="true"
                    className="dm-jump-link"
                    onClick={() => onJumpToMessage(longestMsg.id, longestMsg.formattedDate)}
                  >
                    <span>Jump</span>
                    <IconArrowUpRight size={10} />
                  </button>
                )}
              </div>
              <div
                style={{
                  color: 'var(--chat-ink)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  fontSize: '12px'
                }}
              >
                {longestMsg.content}
              </div>
            </div>
          )}
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconSmile size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Reactions &amp; Emoji Balance</span>
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <div className="dm-sub-panel" style={{ padding: '9px 11px' }}>
              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-accent)' }}>
                {emojiTotalMe.toLocaleString()}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>{meName} emojis</div>
            </div>
            <div className="dm-sub-panel" style={{ padding: '9px 11px' }}>
              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--chat-ink)' }}>
                {emojiTotalPartner.toLocaleString()}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--chat-muted)' }}>{partnerName} emojis</div>
            </div>
          </div>
          {[
            { label: `${meName} reactions`, list: topReactionsMe },
            { label: `${partnerName} reactions`, list: topReactionsPartner }
          ].map((row) => (
            <div key={row.label} style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '11.5px' }}>
              <span style={{ color: 'var(--chat-muted)' }}>{row.label}</span>
              <span style={{ display: 'inline-flex', gap: '6px' }}>
                {row.list.length > 0
                  ? row.list.map(([emoji, count]) => (
                      <span key={emoji} className="dm-meta-chip">
                        {emoji} {count}
                      </span>
                    ))
                  : <span style={{ color: 'var(--chat-muted)' }}>—</span>}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Row 7: On This Day & Conversation Openers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconClock size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>On This Day · {todayLabel}</span>
          </h4>
          {onThisDay.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {onThisDay.map((m) => (
                <div key={m.id} className="dm-sub-panel" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <span className="dm-meta-chip dm-meta-chip--match" style={{ whiteSpace: 'nowrap' }}>
                    {m.yearsAgo}y ago
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '11px', color: 'var(--chat-muted)', marginBottom: '2px' }}>
                      <strong style={{ color: 'var(--chat-ink)' }}>{m.sender}</strong> · {m.formattedDate}
                      {m.formattedTime ? ` · ${m.formattedTime}` : ''}
                    </div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: 'var(--chat-ink)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical'
                      }}
                    >
                      {m.content}
                    </div>
                  </div>
                  {onJumpToMessage && (
                    <button
                      type="button"
                      data-export-ignore="true"
                      className="dm-pill-btn"
                      style={{ height: '26px', padding: '0 8px', fontSize: '10.5px' }}
                      onClick={() => onJumpToMessage(m.id, m.formattedDate)}
                    >
                      <span>Jump</span>
                      <IconArrowUpRight size={11} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: 'var(--chat-muted)' }}>
              No messages from {todayLabel} in previous years.
            </div>
          )}
        </div>

        <div className="dm-card">
          <h4 className="dm-card-title">
            <IconMessage size={15} style={{ color: 'var(--chat-accent)' }} />
            <span>Favourite Conversation Openers</span>
          </h4>
          <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)', marginBottom: '12px' }}>
            First word used when restarting the chat after a 4h+ break
          </div>
          {[
            { name: meName, list: topStartersMe, accent: true },
            { name: partnerName, list: topStartersPartner, accent: false }
          ].map((p) => (
            <div key={p.name} style={{ marginBottom: '10px' }}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: p.accent ? 'var(--chat-accent)' : 'var(--chat-muted)',
                  marginBottom: '6px'
                }}
              >
                {p.name}
              </div>
              {p.list.length > 0 ? (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {p.list.map(([word, count]) => (
                    <span
                      key={word}
                      className={`dm-meta-chip ${p.accent ? 'dm-meta-chip--match' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                    >
                      &ldquo;{word}&rdquo; <span style={{ opacity: 0.7, fontSize: '10px' }}>x{count}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '11.5px', color: 'var(--chat-muted)' }}>Not enough restarts yet</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ThreadAnalyticsView;
