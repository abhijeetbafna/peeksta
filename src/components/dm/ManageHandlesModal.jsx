import { useMemo, useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Tabs, TabsList, TabsTrigger } from '../ui';
import { UserAvatar } from '../UserAvatar';
import { IconAtSign, IconClose } from '../../icons';

function normalizeHandle(raw) {
  return String(raw || '').trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
}

export function ManageHandlesModal({
  isOpen = false,
  onClose,
  threads = [],
  activeThread = null,
  userHandles = {},
  onSaveUserHandles,
  chatTheme
}) {
  const [scope, setScope] = useState('current'); // 'current' | 'all'
  const [drafts, setDrafts] = useState({});
  const [prevOpenKey, setPrevOpenKey] = useState('');

  const openKey = `${isOpen}:${activeThread?.threadKey || ''}`;
  if (openKey !== prevOpenKey) {
    setPrevOpenKey(openKey);
    if (isOpen) {
      setDrafts({ ...userHandles });
      setScope(activeThread ? 'current' : 'all');
    }
  }

  const participantsList = useMemo(() => {
    const targetThreads = scope === 'current' && activeThread ? [activeThread] : threads;
    const map = new Map(); // lowerName -> { key, name, msgCount, threadCount }

    for (const t of targetThreads) {
      const countsInThread = new Map();
      for (const m of t.messages || []) {
        const s = String(m.sender || '').trim();
        if (s) {
          const sk = s.toLowerCase();
          countsInThread.set(sk, (countsInThread.get(sk) || 0) + 1);
        }
      }

      const names = new Set([
        ...(t.participants || []),
        ...(t.messages || []).map((m) => m.sender)
      ]);
      for (const rawName of names) {
        const name = String(rawName || '').trim();
        if (!name) continue;
        const key = name.toLowerCase();
        if (!map.has(key)) {
          map.set(key, { key, name, msgCount: 0, threadCount: 0 });
        }
        const entry = map.get(key);
        entry.msgCount += countsInThread.get(key) || 0;
        entry.threadCount += 1;
      }
    }

    return Array.from(map.values()).sort((a, b) => b.msgCount - a.msgCount || a.name.localeCompare(b.name));
  }, [scope, activeThread, threads]);

  const handleSave = (e) => {
    if (e) e.preventDefault();
    const cleaned = {};
    for (const [k, v] of Object.entries(drafts)) {
      const c = normalizeHandle(v);
      if (c) cleaned[k] = c;
    }
    if (onSaveUserHandles) onSaveUserHandles(cleaned);
    if (onClose) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="560px"
      chatTheme={chatTheme}
      ariaLabel="Manage Instagram Handles"
    >
      <ModalHeader
        title="Manage Instagram @handles"
        subtitle="Instagram DM exports store display names instead of usernames. Map each person to their exact @handle for accurate avatars."
        icon={<IconAtSign size={18} />}
        onClose={onClose}
        closeLabel="Close handle manager"
      />

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
        <ModalBody style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {threads.length > 1 && activeThread && (
            <Tabs value={scope} onValueChange={setScope}>
              <TabsList aria-label="Participant scope">
                <TabsTrigger value="current">Current chat</TabsTrigger>
                <TabsTrigger value="all">All chats ({threads.length})</TabsTrigger>
              </TabsList>
            </Tabs>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px', overflowY: 'auto', paddingRight: '2px' }}>
            {participantsList.map((p) => {
              const currentVal = drafts[p.key] ?? '';
              const previewHandle = normalizeHandle(currentVal);
              const metaSubtext =
                scope === 'all' && p.threadCount > 1
                  ? `${p.msgCount.toLocaleString()} ${p.msgCount === 1 ? 'message' : 'messages'} · ${p.threadCount} chats`
                  : `${p.msgCount.toLocaleString()} ${p.msgCount === 1 ? 'message' : 'messages'}`;
              return (
                <div
                  key={p.key}
                  className="dm-sub-panel"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-canvas)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <UserAvatar
                    username={previewHandle}
                    title={p.name}
                    size={36}
                    isDark={chatTheme === 'dark'}
                  />
                  <div style={{ minWidth: 0, flex: '0 1 155px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--ink-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {metaSubtext}
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: '140px', position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '10px',
                        color: 'var(--ink-muted)',
                        fontSize: '12.5px',
                        fontFamily: 'var(--font-mono)',
                        pointerEvents: 'none'
                      }}
                    >
                      @
                    </span>
                    <input
                      type="text"
                      className="pk-input"
                      aria-label={`Instagram handle for ${p.name}`}
                      placeholder="username"
                      value={currentVal}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [p.key]: e.target.value.replace(/^@+/, '')
                        }))
                      }
                      autoComplete="off"
                      spellCheck={false}
                      style={{
                        paddingLeft: '24px',
                        paddingRight: currentVal ? '30px' : '10px',
                        height: '36px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12.5px'
                      }}
                    />
                    {currentVal && (
                      <button
                        type="button"
                        aria-label={`Clear handle for ${p.name}`}
                        onClick={() => setDrafts((prev) => ({ ...prev, [p.key]: '' }))}
                        style={{
                          position: 'absolute',
                          right: '6px',
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--ink-muted)',
                          cursor: 'pointer',
                          padding: '3px',
                          display: 'inline-flex'
                        }}
                      >
                        <IconClose size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ModalBody>

        <ModalFooter>
          <Button type="button" variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md">
            Save Handles
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default ManageHandlesModal;
