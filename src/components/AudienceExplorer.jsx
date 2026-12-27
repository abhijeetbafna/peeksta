import { UserAvatar } from './UserAvatar';
import { Badge, Button, EmptyState } from './ui';
import {
  IconCopy,
  IconDownload,
  IconStar,
  IconSearch,
  IconArrowUpRight
} from '../icons';

const TAB_META = {
  not_following_back: {
    title: 'Non-Followers',
    description: 'Accounts you follow who do not follow your profile back.'
  },
  mutuals: {
    title: 'Mutual Friends',
    description: 'Reciprocal friends where both profiles follow each other.'
  },
  fans: {
    title: 'Fans & Admirers',
    description: 'Accounts following you whom you do not follow back.'
  },
  whitelist: {
    title: 'VIP Whitelist',
    description: 'Starred accounts protected from bulk unfollow review actions.'
  },
  following_all: {
    title: 'All Following',
    description: 'Every account present in your Instagram following export.'
  },
  followers_all: {
    title: 'All Followers',
    description: 'Every account present in your Instagram followers export.'
  }
};

export function AudienceExplorer({
  activeTab,
  activeItems,
  currentExtraData,
  selectedRawFile,
  whitelist,
  filterOutWhitelisted,
  setFilterOutWhitelisted,
  sortOrder,
  setSortOrder,
  searchQuery,
  setSearchQuery,
  toggleWhitelist,
  onCopyAll,
  onExportCsv
}) {
  const meta = TAB_META[activeTab] || {
    title: selectedRawFile ? selectedRawFile.replace(/_/g, ' ') : 'Explorer',
    description: 'Filtered archive records from your local Instagram export.'
  };

  const extraType = currentExtraData?.type;

  return (
    <div className="bento-card bento-explorer-card">
      <div className="explorer-card-header">
        <div className="explorer-header-left">
          <h2>
            <span>{meta.title}</span>
            <Badge tone="neutral" size="sm">
              {activeItems.length.toLocaleString()} {activeItems.length === 1 ? 'record' : 'records'}
            </Badge>
          </h2>
          <p>{meta.description}</p>
        </div>

        <div className="pk-explorer-header-actions">
          <Button variant="outline" size="sm" onClick={onCopyAll} disabled={!activeItems.length}>
            <IconCopy size={13} />
            <span>Copy Handles</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onExportCsv} disabled={!activeItems.length}>
            <IconDownload size={13} />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      <div className="explorer-search-toolbar">
        <div className="explorer-filter-group">
          {activeTab === 'not_following_back' ? (
            <button
              type="button"
              className={`bento-filter-chip ${filterOutWhitelisted ? 'active' : ''}`}
              onClick={() => setFilterOutWhitelisted(!filterOutWhitelisted)}
              aria-pressed={filterOutWhitelisted}
            >
              <IconStar size={13} filled={filterOutWhitelisted} />
              <span>{filterOutWhitelisted ? 'Hiding VIPs' : 'Hide VIPs'}</span>
            </button>
          ) : null}

          <select
            className="bento-select-pill"
            aria-label="Sort accounts"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="az">Sort: Name (A-Z)</option>
            <option value="za">Sort: Name (Z-A)</option>
          </select>
        </div>

        <div className="table-search-pill">
          <IconSearch size={13} />
          <input
            type="text"
            aria-label="Filter list"
            placeholder="Filter list..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bento-user-list">
        {activeItems.length > 0 ? (
          activeItems.map((item, idx) => {
            if (extraType === 'contacts') {
              return (
                <div key={`${item.name}-${idx}`} className="bento-user-row">
                  <div className="bento-user-meta" style={{ marginLeft: 0 }}>
                    <span className="bento-user-name">{item.name}</span>
                    <span className="bento-user-handle">{item.contactInfo}</span>
                  </div>
                </div>
              );
            }

            if (extraType === 'info') {
              return (
                <div key={`${item.label}-${idx}`} className="bento-user-row">
                  <div className="bento-user-meta" style={{ marginLeft: 0 }}>
                    <span className="bento-user-name">{item.label}</span>
                    <span className="bento-user-handle">
                      {item.value}
                      {item.date ? ` • ${item.date}` : ''}
                    </span>
                  </div>
                </div>
              );
            }

            if (extraType === 'hashtags') {
              return (
                <div key={`${item}-${idx}`} className="bento-user-row">
                  <span className="bento-user-name">#{item}</span>
                  <a
                    href={`https://www.instagram.com/explore/tags/${item}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pk-btn pk-btn-outline pk-btn-sm"
                  >
                    <span>Explore</span>
                    <IconArrowUpRight size={12} />
                  </a>
                </div>
              );
            }

            const username = typeof item === 'string' ? item : item.username;
            const name = typeof item === 'string' ? '' : item.name;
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
          <EmptyState
            icon={<IconSearch size={20} />}
            title="No accounts found"
            description="Try modifying your search or clearing active filters."
          />
        )}
      </div>
    </div>
  );
}

export default AudienceExplorer;
