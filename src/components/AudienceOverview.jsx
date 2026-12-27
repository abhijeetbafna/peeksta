import { useState } from 'react';
import { DonutAllocationChart, ReciprocityBar } from '../BentoCharts';
import { UserAvatar } from './UserAvatar';
import { Badge, Button, Tabs, TabsList, TabsTrigger } from './ui';
import { SECURITY_GRADE_STYLES } from '../theme/theme';
import {
  IconListChecks,
  IconPlay,
  IconClock,
  IconUpload,
  IconUserMinus,
  IconUsers,
  IconStar,
  IconArrowUpRight,
  IconShield,
  IconCheckCircle,
  IconAlertTriangle,
  IconMessage,
  IconTrendingDown,
  IconTrendingUp
} from '../icons';

const PREVIEW_TABS = [
  { id: 'not_following_back', label: 'Non-Followers' },
  { id: 'mutuals', label: 'Mutuals' },
  { id: 'fans', label: 'Fans' },
  { id: 'whitelist', label: 'VIPs' }
];

export function AudienceOverview({
  hasData,
  insights,
  whitelist,
  whitelistedAccounts,
  securityData,
  dmThreads,
  toggleWhitelist,
  onSelectTab,
  onOpenReviewQueue,
  onOpenTimeMachine,
  onOpenSecurityScorecard,
  onOpenEngagementHub,
  onOpenChatThread,
  onLoadDemo
}) {
  const [previewTab, setPreviewTab] = useState('not_following_back');

  const followingCount = insights.following.length;
  const nonFollowersCount = insights.notFollowingMeBack.length;
  const mutualsCount = insights.mutuals.length;
  const fansCount = insights.imNotFollowingBack.length;
  const vipCount = whitelist.size;

  const nonFollowerPct = followingCount > 0 ? Math.round((nonFollowersCount / followingCount) * 100) : 0;
  const mutualPct = followingCount > 0 ? Math.round((mutualsCount / followingCount) * 100) : 0;
  const vipBaseTotal = Math.max(followingCount, vipCount, 1);

  const previewMap = {
    not_following_back: {
      title: 'Top Non-Followers Preview',
      items: insights.notFollowingMeBack,
      count: nonFollowersCount
    },
    mutuals: {
      title: 'Mutual Connections Preview',
      items: insights.mutuals,
      count: mutualsCount
    },
    fans: {
      title: 'Fans & Admirers Preview',
      items: insights.imNotFollowingBack,
      count: fansCount
    },
    whitelist: {
      title: 'Protected VIP Whitelist Preview',
      items: whitelistedAccounts,
      count: whitelistedAccounts.length
    }
  };

  const activePreview = previewMap[previewTab] || previewMap.not_following_back;
  const gradeStyle = SECURITY_GRADE_STYLES[securityData.grade] || SECURITY_GRADE_STYLES.B;

  return (
    <div className="bento-grid-dashboard">
      {/* Row 1: Summary Card with Donut Chart + 3 KPI Cards */}
      <div className="bento-metrics-row">
        <div className="bento-card bento-hero-card">
          <div className="pk-overview-summary-inner">
            <div className="pk-overview-summary-copy">
              <Badge tone="brand" size="sm">Local Audience Snapshot</Badge>
              <h3 className="hero-headline">Audience Reciprocity &amp; Allocation</h3>
              <p className="hero-subheadline">
                {hasData
                  ? `${nonFollowersCount.toLocaleString()} of ${followingCount.toLocaleString()} accounts you follow do not follow back.`
                  : 'Load your Instagram archive or explore the interactive demo workspace.'}
              </p>
              <div className="hero-actions-group">
                {hasData ? (
                  <>
                    <Button variant="primary" size="sm" onClick={onOpenReviewQueue}>
                      <IconListChecks size={13} />
                      <span>Start Fast Review ({nonFollowersCount})</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={onOpenTimeMachine}>
                      <IconClock size={13} />
                      <span>Time-Machine</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="primary" size="sm" onClick={onLoadDemo}>
                      <IconPlay size={13} />
                      <span>Load Sample Demo</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onSelectTab('upload')}>
                      <IconUpload size={13} />
                      <span>Upload Archive</span>
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="pk-overview-donut-box">
              <DonutAllocationChart
                mutuals={mutualsCount}
                nonFollowers={nonFollowersCount}
                fans={fansCount}
                size={102}
              />
            </div>
          </div>
        </div>

        {/* KPI Card: Non-Followers */}
        <button
          type="button"
          className="bento-card metric-bento-card"
          onClick={() => onSelectTab('not_following_back')}
        >
          <div className="metric-bento-header">
            <div className="metric-bento-title-group">
              <div className="metric-bento-icon tone-danger">
                <IconUserMinus size={14} />
              </div>
              <span className="metric-bento-title">Non-Followers</span>
            </div>
            <span className="metric-bento-arrow">
              <IconArrowUpRight size={13} />
            </span>
          </div>

          <div className="metric-bento-value tone-danger">{nonFollowersCount.toLocaleString()}</div>

          <div className="metric-chart-wrap">
            <ReciprocityBar
              value={nonFollowersCount}
              total={followingCount}
              tone="danger"
              label={`Non-followers: ${nonFollowerPct}% of following`}
            />
          </div>

          <div className="metric-trend-pill pill-rose">
            <IconTrendingDown size={12} />
            <span>{nonFollowerPct}% non-reciprocal</span>
          </div>
        </button>

        {/* KPI Card: Mutual Friends */}
        <button
          type="button"
          className="bento-card metric-bento-card"
          onClick={() => onSelectTab('mutuals')}
        >
          <div className="metric-bento-header">
            <div className="metric-bento-title-group">
              <div className="metric-bento-icon tone-brand">
                <IconUsers size={14} />
              </div>
              <span className="metric-bento-title">Mutual Friends</span>
            </div>
            <span className="metric-bento-arrow">
              <IconArrowUpRight size={13} />
            </span>
          </div>

          <div className="metric-bento-value tone-brand">{mutualsCount.toLocaleString()}</div>

          <div className="metric-chart-wrap">
            <ReciprocityBar
              value={mutualsCount}
              total={followingCount}
              tone="brand"
              label={`Mutual friends: ${mutualPct}% of following`}
            />
          </div>

          <div className="metric-trend-pill pill-green">
            <IconTrendingUp size={12} />
            <span>{mutualPct}% mutual reciprocity</span>
          </div>
        </button>

        {/* KPI Card: Protected VIPs */}
        <button
          type="button"
          className="bento-card metric-bento-card"
          onClick={() => onSelectTab('whitelist')}
        >
          <div className="metric-bento-header">
            <div className="metric-bento-title-group">
              <div className="metric-bento-icon tone-warning">
                <IconStar size={14} filled={true} />
              </div>
              <span className="metric-bento-title">Protected VIPs</span>
            </div>
            <span className="metric-bento-arrow">
              <IconArrowUpRight size={13} />
            </span>
          </div>

          <div className="metric-bento-value tone-warning">{vipCount.toLocaleString()}</div>

          <div className="metric-chart-wrap">
            <ReciprocityBar
              value={vipCount}
              total={vipBaseTotal}
              tone="warning"
              label={`Protected VIPs: ${vipCount} accounts`}
            />
          </div>

          <div className="metric-trend-pill pill-amber">
            <IconStar size={11} filled={true} />
            <span>{vipCount} Protected</span>
          </div>
        </button>
      </div>

      {/* Row 2: Two-Column Workspace Overview */}
      <div className="bento-two-columns">
        {/* Left Column: Inline Preview Switcher */}
        <div className="bento-card bento-explorer-card">
          <div className="explorer-top-tabs">
            <Tabs value={previewTab} onValueChange={setPreviewTab}>
              <TabsList aria-label="Audience preview segments">
                {PREVIEW_TABS.map((tab) => {
                  const count = previewMap[tab.id].count;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      onClick={() => setPreviewTab(tab.id)}
                    >
                      {tab.label} ({count})
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </div>

          <div className="pk-preview-subheader">
            <span className="pk-preview-heading">{activePreview.title}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSelectTab(previewTab)}
            >
              <span>Explore Full List</span>
              <IconArrowUpRight size={12} />
            </Button>
          </div>

          <div className="bento-user-list">
            {activePreview.items.length > 0 ? (
              activePreview.items.slice(0, 6).map((user, idx) => {
                const username = typeof user === 'string' ? user : user.username;
                const name = typeof user === 'string' ? '' : user.name;
                const isVip = whitelist.has(username.toLowerCase());
                return (
                  <div key={`${username}-${idx}`} className="bento-user-row">
                    <div className="pk-user-row-left">
                      <UserAvatar username={username} name={name} size={36} />
                      <div className="bento-user-meta">
                        <span className="bento-user-name">{name || username}</span>
                        <a
                          href={`https://www.instagram.com/${username}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bento-user-handle"
                        >
                          @{username}
                        </a>
                      </div>
                    </div>

                    <div className="pk-user-row-actions">
                      <button
                        type="button"
                        className={`bento-star-btn ${isVip ? 'active' : ''}`}
                        onClick={() => toggleWhitelist(username)}
                        aria-label={isVip ? `Remove @${username} from VIP whitelist` : `Add @${username} to VIP whitelist`}
                        title={isVip ? 'Remove VIP' : 'Star as VIP'}
                      >
                        <IconStar size={14} filled={isVip} />
                      </button>
                      <a
                        href={`https://www.instagram.com/${username}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pk-btn pk-btn-outline pk-btn-sm"
                      >
                        <span>Profile</span>
                        <IconArrowUpRight size={12} />
                      </a>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-data-state">
                <p>No accounts in this category yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Security Scorecard & Top Conversations */}
        <div className="right-bento-column">
          <div className="bento-card scorecard-bento-card">
            <div className="pk-card-title-bar">
              <div className="pk-card-title-with-icon">
                <IconShield size={16} />
                <span>Security &amp; Privacy Scorecard</span>
              </div>
              <Button variant="outline" size="sm" onClick={onOpenSecurityScorecard}>
                <span>Audit</span>
                <IconArrowUpRight size={12} />
              </Button>
            </div>

            <div className="scorecard-hero-row">
              <div>
                <div className="pk-kicker">Account Rating</div>
                <div className="pk-score-status">
                  {securityData.score >= 80 ? 'Strong Protection' : 'Review Recommended'}
                </div>
                <div className="pk-score-caption">
                  Evaluated against 2FA and data sync exposure.
                </div>
              </div>

              <div
                className="score-circular-badge"
                style={{
                  borderColor: gradeStyle.color,
                  backgroundColor: gradeStyle.bg,
                  color: gradeStyle.color
                }}
              >
                <span className="score-grade-text" style={{ color: gradeStyle.color }}>
                  {securityData.grade}
                </span>
                <span className="score-num-text" style={{ color: gradeStyle.color }}>
                  {securityData.score}/100
                </span>
              </div>
            </div>

            <div className="pk-findings-stack">
              {securityData.findings.slice(0, 2).map((f, i) => (
                <div key={i} className="pk-finding-chip">
                  {f.type === 'good' ? (
                    <IconCheckCircle size={14} className="tone-success" />
                  ) : (
                    <IconAlertTriangle size={14} />
                  )}
                  <span>{f.title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bento-card dms-bento-card">
            <div className="pk-card-title-bar">
              <div className="pk-card-title-with-icon">
                <IconMessage size={16} />
                <span>Top Direct Conversations</span>
              </div>
              <div className="pk-card-actions-inline">
                {dmThreads.length > 0 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onOpenChatThread(dmThreads[0]?.threadKey)}
                  >
                    View Chats
                  </Button>
                ) : null}
                <Button variant="outline" size="sm" onClick={onOpenEngagementHub}>
                  <span>Studio</span>
                  <IconArrowUpRight size={12} />
                </Button>
              </div>
            </div>

            {dmThreads.length > 0 ? (
              <div className="pk-dm-summary-list">
                {dmThreads.slice(0, 3).map((t) => (
                  <button
                    key={t.threadKey}
                    type="button"
                    className="dm-thread-item"
                    onClick={() => onOpenChatThread(t.threadKey)}
                  >
                    <span className="dm-thread-name">{t.title}</span>
                    <Badge tone="brand" size="sm">
                      {t.messageCount.toLocaleString()} msgs
                    </Badge>
                  </button>
                ))}
              </div>
            ) : (
              <div className="pk-muted-note">
                Include your Messages inbox export to rank top chat conversations.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AudienceOverview;
