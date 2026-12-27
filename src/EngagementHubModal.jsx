import {
  Modal,
  ModalHeader,
  ModalBody,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Button,
  Badge,
  EmptyState
} from './components/ui';
import { UserAvatar } from './components/UserAvatar';
import {
  IconMessage,
  IconHeart,
  IconVolumeX,
  IconArrowUpRight,
  IconStar
} from './icons';

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  padding: '10px 14px',
  backgroundColor: 'var(--surface-canvas)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-md)'
};

export default function EngagementHubModal({
  isOpen,
  onClose,
  dmThreads = [],
  likedAccounts = [],
  mutuals = [],
  whitelist = new Set(),
  toggleWhitelist,
  onOpenChat
}) {
  // Compute silent mutuals: Mutual friends who do not appear in any top DM conversations
  const dmParticipantsSet = new Set();
  dmThreads.forEach((t) => {
    (t.participants || []).forEach((p) => dmParticipantsSet.add(p.toLowerCase().trim()));
    if (t.title) dmParticipantsSet.add(t.title.toLowerCase().trim());
  });

  const silentMutuals = mutuals.filter((m) => {
    const handle = (typeof m === 'string' ? m : m.username || '').toLowerCase();
    const name = (typeof m === 'string' ? '' : m.name || '').toLowerCase();
    return !dmParticipantsSet.has(handle) && (!name || !dmParticipantsSet.has(name));
  });

  const handleOpenThread = (threadKey) => {
    if (onClose) onClose();
    if (onOpenChat) onOpenChat(threadKey);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="720px"
      ariaLabel="Engagement and DM Interaction Studio"
    >
      <ModalHeader
        title="Engagement & DM Interaction Studio"
        subtitle="Analyze chat conversations, top liked creators, and silent mutual friends"
        icon={<IconMessage size={18} />}
        onClose={onClose}
        closeLabel="Close engagement studio"
      />

      <ModalBody>
        <Tabs defaultValue="dms">
          <div style={{ marginBottom: '16px' }}>
            <TabsList aria-label="Engagement categories">
              <TabsTrigger value="dms">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <IconMessage size={13} />
                  Top DMs ({dmThreads.length})
                </span>
              </TabsTrigger>
              <TabsTrigger value="liked">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <IconHeart size={13} />
                  Most Liked ({likedAccounts.length})
                </span>
              </TabsTrigger>
              <TabsTrigger value="silent">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <IconVolumeX size={13} />
                  Silent Mutuals ({silentMutuals.length})
                </span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="dms">
            {dmThreads.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dmThreads.map((thread, idx) => (
                  <div key={`${thread.threadKey}-${idx}`} style={rowStyle}>
                    <button
                      type="button"
                      onClick={() => handleOpenThread(thread.threadKey)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        minWidth: 0,
                        flex: 1,
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--brand-soft)',
                          color: 'var(--brand-primary)',
                          border: '1px solid var(--brand-border)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        #{idx + 1}
                      </span>
                      <UserAvatar
                        username={thread.participants?.[0] || thread.title}
                        title={thread.title}
                        size={34}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: 'var(--ink-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {thread.title}
                        </div>
                        <div
                          style={{
                            fontSize: '11.5px',
                            color: 'var(--ink-secondary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {(thread.participants || []).join(', ') || 'Direct Conversation'}
                        </div>
                      </div>
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <Badge tone="success" size="sm">
                        {thread.messageCount.toLocaleString()} msgs
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenThread(thread.threadKey)}
                      >
                        View Chat
                        <IconArrowUpRight size={12} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<IconMessage size={20} />}
                title="No DM threads found in this upload"
                description="When exporting your Instagram data, include the Messages category to reveal your conversation leaderboards."
              />
            )}
          </TabsContent>

          <TabsContent value="liked">
            {likedAccounts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {likedAccounts.slice(0, 50).map((item, idx) => (
                  <div key={`${item.username}-${idx}`} style={rowStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--status-danger-soft)',
                          color: 'var(--status-danger)',
                          border: '1px solid var(--status-danger-border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <IconHeart size={14} filled={true} />
                      </div>
                      <UserAvatar username={item.username} size={34} />
                      <div style={{ minWidth: 0 }}>
                        <a
                          href={`https://www.instagram.com/${item.username}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'block',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '13px',
                            fontWeight: 700,
                            color: 'var(--ink-primary)',
                            textDecoration: 'none'
                          }}
                        >
                          @{item.username}
                        </a>
                        <div style={{ fontSize: '11.5px', color: 'var(--ink-secondary)' }}>
                          {item.count} posts liked by you
                        </div>
                      </div>
                    </div>

                    <a
                      href={`https://www.instagram.com/${item.username}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pk-btn pk-btn-outline pk-btn-sm"
                    >
                      Profile
                      <IconArrowUpRight size={12} />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<IconHeart size={20} />}
                title="No liked posts records found"
                description="Include liked_posts.json in your Instagram export to see your most appreciated accounts."
              />
            )}
          </TabsContent>

          <TabsContent value="silent">
            <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginBottom: '12px' }}>
              Mutual connections who follow each other but have zero recorded DM interactions.
            </div>

            {silentMutuals.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {silentMutuals.map((user, idx) => {
                  const username = typeof user === 'string' ? user : user.username;
                  const name = typeof user === 'string' ? '' : user.name;
                  const isVip = Boolean(username && whitelist?.has(username.toLowerCase()));
                  return (
                    <div key={`${username}-${idx}`} style={rowStyle}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <UserAvatar username={username} name={name} size={34} />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '13.5px',
                              fontWeight: 700,
                              color: 'var(--ink-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {name || username}
                          </div>
                          <a
                            href={`https://www.instagram.com/${username}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '12px',
                              color: 'var(--ink-secondary)',
                              textDecoration: 'none'
                            }}
                          >
                            @{username}
                          </a>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <Button
                          variant={isVip ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => toggleWhitelist && toggleWhitelist(username)}
                          title={isVip ? 'Remove VIP' : 'Star as VIP'}
                          aria-label={isVip ? `Remove @${username} from VIPs` : `Star @${username} as VIP`}
                        >
                          <IconStar size={14} filled={isVip} />
                        </Button>
                        <a
                          href={`https://www.instagram.com/${username}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pk-btn pk-btn-outline pk-btn-sm"
                        >
                          DM
                          <IconArrowUpRight size={12} />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={<IconVolumeX size={20} />}
                title="No silent mutuals"
                description="All your mutual connections appear to have active message interactions."
              />
            )}
          </TabsContent>
        </Tabs>
      </ModalBody>
    </Modal>
  );
}
