import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  getSnapshots,
  deleteSnapshot,
  compareSnapshots,
  saveSnapshot
} from './snapshotStorage';
import {
  Modal,
  ModalHeader,
  ModalBody,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Button,
  EmptyState,
  ConfirmDialog
} from './components/ui';
import { UserAvatar } from './components/UserAvatar';
import {
  IconClock,
  IconScale,
  IconCamera,
  IconUserMinus,
  IconUsers,
  IconStar,
  IconArrowUpRight,
  IconDownload,
  IconTrash,
  IconChevronRight
} from './icons';

const selectStyle = {
  width: '100%',
  height: '38px',
  padding: '0 10px',
  fontSize: '12.5px',
  fontWeight: 600,
  color: 'var(--ink-primary)',
  backgroundColor: 'var(--surface-elevated)',
  border: '1px solid var(--border-strong)',
  borderRadius: 'var(--radius-md)'
};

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

export default function TimeMachineModal({
  isOpen,
  onClose,
  currentInsights = { followers: [], following: [] },
  whitelist = new Set(),
  toggleWhitelist,
  onLoadSnapshotIntoStudio,
  showToast
}) {
  const [snapshots, setSnapshots] = useState([]);
  const [activeTab, setActiveTab] = useState('compare'); // 'compare' | 'history'
  const [snapshotAId, setSnapshotAId] = useState('');
  const [snapshotBId, setSnapshotBId] = useState('current');
  const [diffCategory, setDiffCategory] = useState('lost'); // 'lost' | 'gained' | 'unfollowed' | 'new'
  const [customLabel, setCustomLabel] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const applySnapshotList = useCallback((list) => {
    setSnapshots(list);
    if (list.length >= 2) {
      setSnapshotAId((prev) => prev || list[1].id);
      setSnapshotBId((prev) => (prev === 'current' || !prev ? list[0].id : prev));
    } else if (list.length === 1) {
      setSnapshotAId((prev) => prev || list[0].id);
      setSnapshotBId('current');
    }
  }, []);

  const refreshSnapshots = useCallback(async () => {
    try {
      const list = await getSnapshots();
      applySnapshotList(list);
    } catch {
      // Ignore storage read failure in restricted environments
    }
  }, [applySnapshotList]);

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    getSnapshots()
      .then((list) => {
        if (!cancelled) applySnapshotList(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, applySnapshotList]);

  const handleSaveCurrent = async () => {
    if (!currentInsights.followers?.length && !currentInsights.following?.length) {
      if (showToast) showToast('No followers or following loaded to snapshot.');
      return;
    }
    const defaultLabel =
      customLabel.trim() ||
      `Export - ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    try {
      await saveSnapshot({
        label: defaultLabel,
        followers: currentInsights.followers,
        following: currentInsights.following
      });
      setCustomLabel('');
      if (showToast) showToast('Snapshot saved to Time-Machine!');
      await refreshSnapshots();
    } catch {
      if (showToast) showToast('Error saving snapshot.');
    }
  };

  const confirmDeleteSnapshot = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    await deleteSnapshot(id);
    if (showToast) showToast('Snapshot deleted.');
    await refreshSnapshots();
    if (snapshotAId === id) setSnapshotAId('');
    if (snapshotBId === id) setSnapshotBId('current');
    setDeleteTarget(null);
  };

  const handleExportJsonBackup = () => {
    if (!snapshots.length) return;
    const blob = new Blob([JSON.stringify(snapshots, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peeksta_snapshots_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (showToast) showToast('Exported snapshots backup JSON!');
  };

  // Compute Diff between Selected Snapshots
  const diff = useMemo(() => {
    if (!snapshotAId) return null;

    const snapA = snapshots.find((s) => s.id === snapshotAId);
    if (!snapA) return null;

    let snapB = null;
    if (snapshotBId === 'current') {
      snapB = {
        id: 'current',
        label: 'Current Session (Active Upload)',
        followersCount: (currentInsights.followers || []).length,
        followingCount: (currentInsights.following || []).length,
        followers: currentInsights.followers || [],
        following: currentInsights.following || []
      };
    } else {
      snapB = snapshots.find((s) => s.id === snapshotBId);
    }

    if (!snapB) return null;

    return compareSnapshots(snapA, snapB);
  }, [snapshotAId, snapshotBId, snapshots, currentInsights]);

  const currentDiffItems = diff
    ? diffCategory === 'lost'
      ? diff.lostFollowers
      : diffCategory === 'gained'
      ? diff.gainedFollowers
      : diffCategory === 'unfollowed'
      ? diff.unfollowedByYou
      : diff.newFollowing
    : [];

  const statButtonBase = {
    cursor: 'pointer',
    padding: '12px 14px',
    borderRadius: 'var(--radius-md)',
    textAlign: 'left',
    transition: 'all var(--transition-fast)'
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        maxWidth="820px"
        ariaLabel="Time-Machine and Historical Diff"
      >
        <ModalHeader
          title="Time-Machine & Historical Diff"
          subtitle="Compare archive snapshots to trace exact unfollowers over time"
          icon={<IconClock size={18} />}
          onClose={onClose}
          closeLabel="Close time machine"
        />

        <ModalBody>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div style={{ marginBottom: '16px' }}>
              <TabsList aria-label="Time Machine sections">
                <TabsTrigger value="compare">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <IconScale size={13} />
                    Compare Snapshots
                  </span>
                </TabsTrigger>
                <TabsTrigger value="history">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <IconClock size={13} />
                    Snapshot Vault ({snapshots.length})
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="compare">
              {/* Controls */}
              <div
                style={{
                  backgroundColor: 'var(--surface-canvas)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px'
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '12px',
                    alignItems: 'end'
                  }}
                >
                  {/* Picker A */}
                  <div>
                    <label
                      htmlFor="tm-snap-a"
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--ink-secondary)',
                        marginBottom: '6px',
                        display: 'block'
                      }}
                    >
                      Base Snapshot (Earlier Date)
                    </label>
                    <select
                      id="tm-snap-a"
                      style={selectStyle}
                      value={snapshotAId}
                      onChange={(e) => setSnapshotAId(e.target.value)}
                    >
                      <option value="">-- Choose Base Snapshot --</option>
                      {snapshots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} ({new Date(s.createdAt).toLocaleDateString()} — {s.followersCount} followers)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Picker B */}
                  <div>
                    <label
                      htmlFor="tm-snap-b"
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--ink-secondary)',
                        marginBottom: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <IconChevronRight size={13} />
                      Target Snapshot (Later Date)
                    </label>
                    <select
                      id="tm-snap-b"
                      style={selectStyle}
                      value={snapshotBId}
                      onChange={(e) => setSnapshotBId(e.target.value)}
                    >
                      <option value="current">
                        Current Session ({(currentInsights.followers || []).length} followers,{' '}
                        {(currentInsights.following || []).length} following)
                      </option>
                      {snapshots
                        .filter((s) => s.id !== snapshotAId)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label} ({new Date(s.createdAt).toLocaleDateString()} — {s.followersCount} followers)
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Quick Save Bar */}
                {(currentInsights.followers || []).length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      gap: '8px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      marginTop: '14px',
                      paddingTop: '14px',
                      borderTop: '1px solid var(--border-subtle)'
                    }}
                  >
                    <input
                      type="text"
                      className="pk-input"
                      style={{ flex: '1 1 220px', height: '34px', fontSize: '12.5px' }}
                      placeholder="Name this snapshot (e.g. October 2026 Archive)..."
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                    />
                    <Button variant="primary" size="sm" onClick={handleSaveCurrent}>
                      <IconCamera size={14} />
                      Save Snapshot
                    </Button>
                  </div>
                )}
              </div>

              {/* Comparison Diff Breakdown */}
              {diff ? (
                <div style={{ marginTop: '16px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '10px',
                      marginBottom: '16px'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setDiffCategory('lost')}
                      style={{
                        ...statButtonBase,
                        backgroundColor:
                          diffCategory === 'lost' ? 'var(--status-danger-soft)' : 'var(--surface-elevated)',
                        border: `1px solid ${
                          diffCategory === 'lost' ? 'var(--status-danger)' : 'var(--border-subtle)'
                        }`
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: 'var(--status-danger)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <IconUserMinus size={13} />
                        Lost Followers
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '22px',
                          fontWeight: 800,
                          color: 'var(--status-danger)',
                          margin: '4px 0 2px'
                        }}
                      >
                        {diff.lostFollowers.length}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--ink-secondary)' }}>
                        Unfollowed your account
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDiffCategory('gained')}
                      style={{
                        ...statButtonBase,
                        backgroundColor:
                          diffCategory === 'gained' ? 'var(--status-success-soft)' : 'var(--surface-elevated)',
                        border: `1px solid ${
                          diffCategory === 'gained' ? 'var(--status-success)' : 'var(--border-subtle)'
                        }`
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: 'var(--status-success)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <IconUsers size={13} />
                        Gained Followers
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '22px',
                          fontWeight: 800,
                          color: 'var(--status-success)',
                          margin: '4px 0 2px'
                        }}
                      >
                        +{diff.gainedFollowers.length}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--ink-secondary)' }}>
                        New audience gained
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDiffCategory('unfollowed')}
                      style={{
                        ...statButtonBase,
                        backgroundColor:
                          diffCategory === 'unfollowed' ? 'var(--brand-soft)' : 'var(--surface-elevated)',
                        border: `1px solid ${
                          diffCategory === 'unfollowed' ? 'var(--brand-primary)' : 'var(--border-subtle)'
                        }`
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: 'var(--ink-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <IconUserMinus size={13} />
                        Unfollowed By You
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '22px',
                          fontWeight: 800,
                          color: 'var(--ink-primary)',
                          margin: '4px 0 2px'
                        }}
                      >
                        {diff.unfollowedByYou.length}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--ink-secondary)' }}>
                        Accounts you unfollowed
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDiffCategory('new')}
                      style={{
                        ...statButtonBase,
                        backgroundColor:
                          diffCategory === 'new' ? 'var(--brand-soft)' : 'var(--surface-elevated)',
                        border: `1px solid ${
                          diffCategory === 'new' ? 'var(--brand-primary)' : 'var(--border-subtle)'
                        }`
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: 'var(--brand-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <IconUsers size={13} />
                        New Following
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '22px',
                          fontWeight: 800,
                          color: 'var(--brand-primary)',
                          margin: '4px 0 2px'
                        }}
                      >
                        +{diff.newFollowing.length}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--ink-secondary)' }}>
                        Newly followed by you
                      </div>
                    </button>
                  </div>

                  {/* Active Diff Accounts Header */}
                  <div
                    style={{
                      marginBottom: '10px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: 'var(--ink-primary)'
                    }}
                  >
                    {diffCategory === 'lost' && `Accounts that unfollowed you (${diff.lostFollowers.length})`}
                    {diffCategory === 'gained' && `Accounts that followed you (${diff.gainedFollowers.length})`}
                    {diffCategory === 'unfollowed' && `Accounts you unfollowed (${diff.unfollowedByYou.length})`}
                    {diffCategory === 'new' && `Accounts you started following (${diff.newFollowing.length})`}
                  </div>

                  {currentDiffItems.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {currentDiffItems.map((u, idx) => {
                        const username = typeof u === 'string' ? u : u.username;
                        const name = typeof u === 'string' ? '' : u.name;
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
                                Profile
                                <IconArrowUpRight size={12} />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<IconClock size={20} />}
                      title="No accounts in this category"
                      description="No changes detected between the two snapshots for this metric."
                    />
                  )}
                </div>
              ) : (
                <EmptyState
                  icon={<IconClock size={20} />}
                  title="Select two snapshots to compare"
                  description="Choose an earlier snapshot from the Base dropdown, and a later snapshot (or Current Session) as Target to see who unfollowed you."
                />
              )}
            </TabsContent>

            <TabsContent value="history">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '14px'
                }}
              >
                <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                  All snapshots are stored locally and privately inside your browser.
                </div>
                {snapshots.length > 0 && (
                  <Button variant="outline" size="sm" onClick={handleExportJsonBackup}>
                    <IconDownload size={13} />
                    Export Backup JSON
                  </Button>
                )}
              </div>

              {snapshots.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {snapshots.map((snap) => (
                    <div key={snap.id} style={rowStyle}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--ink-primary)' }}>
                          {snap.label}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                          Saved {new Date(snap.createdAt).toLocaleDateString()} • {snap.followersCount} followers •{' '}
                          {snap.followingCount} following
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', flexShrink: 0, flexWrap: 'wrap' }}>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSnapshotAId(snap.id);
                            setSnapshotBId('current');
                            setActiveTab('compare');
                          }}
                        >
                          <IconScale size={13} />
                          Compare
                        </Button>
                        {onLoadSnapshotIntoStudio && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              onLoadSnapshotIntoStudio(snap);
                              if (onClose) onClose();
                            }}
                          >
                            Load
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          style={{ color: 'var(--status-danger)' }}
                          onClick={() => setDeleteTarget({ id: snap.id, label: snap.label })}
                          title="Delete Snapshot"
                          aria-label={`Delete snapshot ${snap.label}`}
                        >
                          <IconTrash size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<IconClock size={20} />}
                  title="No saved snapshots yet"
                  description="When you upload an Instagram export, save a snapshot to track your follower changes over time."
                  action={
                    (currentInsights.followers || []).length > 0 ? (
                      <Button variant="primary" size="sm" onClick={handleSaveCurrent}>
                        <IconCamera size={14} />
                        Save Current Session as Snapshot #1
                      </Button>
                    ) : null
                  }
                />
              )}
            </TabsContent>
          </Tabs>
        </ModalBody>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteSnapshot}
        title="Delete Snapshot"
        description={
          deleteTarget
            ? `Delete snapshot "${deleteTarget.label}" from your browser's Time-Machine vault? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Snapshot"
        variant="danger"
      />
    </>
  );
}
