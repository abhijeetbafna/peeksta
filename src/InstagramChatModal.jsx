import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { computeThreadAnalytics, parseMessageThread } from './analyticsParser';
import { isDmThreadPath, isLikelyDmThreadJson } from './utils/archiveParsers';
import { buildRichChatHtml } from './utils/chatExport';
import ChatRecapModal from './ChatRecapModal';
import CompareChatsModal from './CompareChatsModal';
import PublicProfileInspectorModal from './PublicProfileInspectorModal';
import { ManageHandlesModal } from './components/dm/ManageHandlesModal';
import { DMUploadEmptyState } from './components/dm/DMUploadEmptyState';
import { ThreadListSidebar } from './components/dm/ThreadListSidebar';
import { ChatTimeline } from './components/dm/ChatTimeline';
import { IconAlertTriangle, IconClose, IconInfo } from './icons';
import './InstagramChatModal.css';

function formatExportDate() {
  return new Date().toLocaleDateString();
}

export default function InstagramChatModal({
  isOpen = true,
  onClose,
  threads = [],
  initialThreadKey = null,
  zipFileRef = null,
  onUploadDMs,
  isInline = false,
  followingList = [],
  followersList = [],
  closeFriendsList = [],
  blockedList = [],
  handleOverrides = {},
  onSaveHandleOverride,
  userHandles = {},
  onSaveUserHandle,
  onSaveUserHandles
}) {
  const [selectedThreadKey, setSelectedThreadKey] = useState(() => {
    if (initialThreadKey && threads.some((t) => t.threadKey === initialThreadKey)) {
      return initialThreadKey;
    }
    return threads[0]?.threadKey || null;
  });
  const [prevInitialThreadKey, setPrevInitialThreadKey] = useState(initialThreadKey);
  const [threadSearchQuery, setThreadSearchQuery] = useState('');
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [showInChatSearch, setShowInChatSearch] = useState(false);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'media' | 'reels' | 'audio' | 'vault' | 'analytics'
  const [mediaUrls, setMediaUrls] = useState({});
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [senderOverrides, setSenderOverrides] = useState({});
  const [expandedEditsMap, setExpandedEditsMap] = useState({});
  const [showRecapModal, setShowRecapModal] = useState(false);
  const [showProfileInspector, setShowProfileInspector] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showHandlesModal, setShowHandlesModal] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(() => Boolean(initialThreadKey));
  const [inspectorHandle, setInspectorHandle] = useState('');
  const [highlightedMsgId, setHighlightedMsgId] = useState(null);
  const [statusBanner, setStatusBanner] = useState(null);

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('peeksta_theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [dmSidebarCollapsed, setDmSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('peeksta_dm_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const toggleDmSidebarCollapsed = useCallback(() => {
    setDmSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('peeksta_dm_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // Sync incoming initialThreadKey changes without calling setState in useEffect
  if (initialThreadKey !== prevInitialThreadKey) {
    setPrevInitialThreadKey(initialThreadKey);
    if (initialThreadKey && threads.some((t) => t.threadKey === initialThreadKey)) {
      setSelectedThreadKey(initialThreadKey);
      setMobileChatOpen(true);
    }
  }

  const audioRefs = useRef({});
  const chatMessagesEndRef = useRef(null);
  const requestedUrisRef = useRef(new Set());
  const mediaUrlCacheRef = useRef(new Map());
  const statusTimerRef = useRef(null);
  const lightboxRef = useRef(null);
  const modalBackdropRef = useRef(null);
  const [prevZipFileRef, setPrevZipFileRef] = useState(zipFileRef);

  const revokeMediaUrlCache = useCallback(() => {
    mediaUrlCacheRef.current.forEach((url) => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore revoke failures in non-browser environments
      }
    });
    mediaUrlCacheRef.current.clear();
    requestedUrisRef.current.clear();
  }, []);

  if (zipFileRef !== prevZipFileRef) {
    setPrevZipFileRef(zipFileRef);
    setMediaUrls({});
  }

  const showStatus = useCallback((message, tone = 'info') => {
    setStatusBanner({ message, tone });
    if (statusTimerRef.current) {
      clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = setTimeout(() => {
      setStatusBanner(null);
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('peeksta_theme', next);
      return next;
    });
  }, []);

  const isDark = theme === 'dark';

  const activeThread = useMemo(() => {
    if (!threads.length) return null;
    return threads.find((t) => t.threadKey === selectedThreadKey) || threads[0];
  }, [threads, selectedThreadKey]);

  const activeSenders = useMemo(() => {
    if (!activeThread || !activeThread.messages) return [];
    return Array.from(new Set(activeThread.messages.map((m) => m.sender).filter(Boolean)));
  }, [activeThread]);

  const defaultSenderName = useMemo(() => {
    if (!activeThread || !activeSenders.length) return '';
    const title = (activeThread.title || '').toLowerCase().trim();
    const nonTitleSender = activeSenders.find((s) => {
      const lower = s.toLowerCase().trim();
      return lower !== title && !title.includes(lower);
    });
    if (nonTitleSender) return nonTitleSender;
    if (activeSenders.length > 1) return activeSenders[1];
    return activeSenders[0];
  }, [activeThread, activeSenders]);

  const mySenderName = activeThread
    ? senderOverrides[activeThread.threadKey] || defaultSenderName
    : '';

  const handleChangeMySender = useCallback(
    (senderName) => {
      if (!activeThread) return;
      setSenderOverrides((prev) => ({
        ...prev,
        [activeThread.threadKey]: senderName
      }));
    },
    [activeThread]
  );

  const availableMonthYears = useMemo(() => {
    if (!activeThread || !activeThread.messages) return [];
    const set = new Set();
    activeThread.messages.forEach((m) => {
      if (m.timestamp > 0) {
        const d = new Date(m.timestamp);
        const monthYear = d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        set.add(monthYear);
      }
    });
    return Array.from(set);
  }, [activeThread]);

  const handleJumpToMessage = useCallback((msgId, dateStr = null) => {
    setFilterType('all');
    setChatSearchQuery('');
    setShowInChatSearch(false);
    if (msgId) setHighlightedMsgId(msgId);

    setTimeout(() => {
      let el = null;
      if (msgId) el = document.getElementById(`msg-item-${msgId}`);
      if (!el && dateStr) el = document.getElementById(`date-header-${dateStr}`);

      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (dateStr) {
        const allDateElements = document.querySelectorAll('[id^="date-header-"]');
        for (const dateEl of allDateElements) {
          if (dateEl.textContent.includes(dateStr) || dateStr.includes(dateEl.textContent)) {
            dateEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            break;
          }
        }
      }
    }, 150);

    setTimeout(() => {
      setHighlightedMsgId(null);
    }, 3500);
  }, []);

  const handleExportChat = useCallback(
    async (format = 'html') => {
      if (!activeThread) return;
      const title = activeThread.title || 'Instagram_Chat';
      const filename = `${title.replace(/[\s/\\?%*:|"<>]+/g, '_')}_chat_archive.${format}`;
      const exportDate = formatExportDate();

      if (format === 'json') {
        const jsonStr = JSON.stringify(activeThread, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      if (format === 'txt') {
        let txtContent = '==================================================\n';
        txtContent += 'PEEKSTA INSTAGRAM CHAT ARCHIVE\n';
        txtContent += `Thread: ${activeThread.title}\n`;
        txtContent += `Participants: ${(activeThread.participants || []).join(', ')}\n`;
        txtContent += `Total Messages: ${activeThread.messageCount}\n`;
        txtContent += `Export Date: ${exportDate}\n`;
        txtContent += '==================================================\n\n';

        (activeThread.messages || []).forEach((m) => {
          txtContent += `[${m.formattedDate} ${m.formattedTime}] ${m.sender}:\n`;
          if (m.content) txtContent += `${m.content}\n`;
          if (m.photos?.length) txtContent += `[Photo: ${m.photos.length} image(s)]\n`;
          if (m.videos?.length) txtContent += `[Video: ${m.videos.length} video(s)]\n`;
          if (m.audioFiles?.length) txtContent += `[Voice Note: ${m.audioFiles.length} file(s)]\n`;
          if (m.share?.link) txtContent += `[Shared Link: ${m.share.link}]\n`;
          if (m.reactions?.length) {
            txtContent += `Reactions: ${m.reactions.map((r) => `${r.actor} (${r.reaction})`).join(', ')}\n`;
          }
          txtContent += '\n';
        });

        const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      if (format === 'pdf') {
        const printWin = window.open('', '_blank', 'width=960,height=780');
        if (!printWin) {
          showStatus('Popup blocked. Allow popups to save this chat as PDF.', 'warning');
          return;
        }
        showStatus('Preparing PDF with images, avatars, emojis, and links...', 'info');
        const html = await buildRichChatHtml({
          activeThread,
          mySenderName,
          theme,
          mediaUrls,
          zipFileRef,
          handleOverrides,
          userHandles,
          isPdf: true
        });
        printWin.document.open();
        printWin.document.write(html);
        printWin.document.close();

        const triggerPrint = () => {
          printWin.focus();
          try {
            printWin.print();
          } catch {
            // User can print manually from the opened tab
          }
        };

        const imgs = Array.from(printWin.document.images || []);
        if (imgs.length === 0) {
          setTimeout(triggerPrint, 250);
        } else {
          let remaining = imgs.length;
          const done = () => {
            remaining -= 1;
            if (remaining <= 0) setTimeout(triggerPrint, 200);
          };
          imgs.forEach((img) => {
            if (img.complete) done();
            else {
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
            }
          });
          setTimeout(triggerPrint, 3000);
        }
        return;
      }

      const html = await buildRichChatHtml({
        activeThread,
        mySenderName,
        theme,
        mediaUrls,
        zipFileRef,
        handleOverrides,
        userHandles,
        isPdf: false
      });

      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    },
    [activeThread, handleOverrides, mediaUrls, mySenderName, showStatus, theme, userHandles, zipFileRef]
  );

  const processDMFile = useCallback(
    async (filesList, partnerHandle) => {
      const files = Array.from(filesList || []);
      if (!files.length) return;
      setIsUploading(true);

      try {
        const extractedDMs = [];
        let lastZip = null;
        let htmlCount = 0;
        let jsonCount = 0;

        const scanZipForDMs = async (loadedZip, depth = 0) => {
          const entries = Object.keys(loadedZip.files).filter((p) => {
            if (loadedZip.files[p].dir) return false;
            const norm = p.replace(/\\/g, '/').toLowerCase();
            return !norm.startsWith('__macosx/') && !norm.includes('/__macosx/');
          });

          for (const relativePath of entries) {
            const lower = relativePath.toLowerCase();
            if (lower.endsWith('.html') || lower.endsWith('.htm')) {
              htmlCount += 1;
              continue;
            }
            if (lower.endsWith('.zip') && depth < 2) {
              try {
                const bytes = await loadedZip.files[relativePath].async('uint8array');
                const innerZip = await new JSZip().loadAsync(bytes);
                await scanZipForDMs(innerZip, depth + 1);
              } catch (e) {
                console.warn('Skipping unreadable nested ZIP:', relativePath, e);
              }
              continue;
            }
            if (!lower.endsWith('.json')) continue;
            jsonCount += 1;

            try {
              const content = await loadedZip.files[relativePath].async('string');
              if (isDmThreadPath(relativePath) || lower.includes('message') || isLikelyDmThreadJson(content)) {
                const thread = parseMessageThread(content, relativePath);
                if (thread && thread.messageCount > 0) {
                  extractedDMs.push(thread);
                }
              }
            } catch (e) {
              console.warn('Skipping unreadable DM JSON:', relativePath, e);
            }
          }
        };

        for (const file of files) {
          const lowerName = file.name.toLowerCase();
          if (lowerName.endsWith('.zip')) {
            const zip = new JSZip();
            const loadedZip = await zip.loadAsync(file);
            lastZip = loadedZip;
            await scanZipForDMs(loadedZip, 0);
          } else if (lowerName.endsWith('.json')) {
            jsonCount += 1;
            const text = await file.text();
            const thread = parseMessageThread(text, file.name);
            if (thread && thread.messageCount > 0) {
              extractedDMs.push(thread);
            }
          } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
            htmlCount += 1;
          }
        }

        if (extractedDMs.length > 0 && onUploadDMs) {
          onUploadDMs(extractedDMs, lastZip, partnerHandle);
        } else if (htmlCount > 0 && jsonCount === 0) {
          showStatus(
            `Found ${htmlCount} HTML file(s) and 0 JSON files. Re-download your Instagram export with Format set to JSON.`,
            'warning'
          );
        } else {
          showStatus(
            'No DM message threads found in the selected file(s). Upload an Instagram Messages ZIP or message_1.json file.',
            'warning'
          );
        }
      } catch (err) {
        console.error(err);
        showStatus('Error reading DM file archive. Please verify the file is a valid ZIP or JSON export.', 'error');
      } finally {
        setIsUploading(false);
      }
    },
    [onUploadDMs, showStatus]
  );

  // Scroll timeline into view when thread or filter changes
  useEffect(() => {
    if (activeThread && filterType !== 'vault' && filterType !== 'analytics' && chatMessagesEndRef.current) {
      chatMessagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread, filterType]);

  useEffect(() => {
    if (previewImage && lightboxRef.current) {
      lightboxRef.current.focus();
    }
  }, [previewImage]);

  useEffect(() => {
    if (!isInline && isOpen && modalBackdropRef.current) {
      modalBackdropRef.current.focus();
    }
  }, [isInline, isOpen]);

  // Revoke any previously allocated media blob URLs when zipFileRef changes or on unmount
  useEffect(() => {
    return () => {
      revokeMediaUrlCache();
    };
  }, [zipFileRef, revokeMediaUrlCache]);

  // Pre-load media blobs from zipFileRef for active thread
  useEffect(() => {
    if (!activeThread || !zipFileRef || !zipFileRef.files) return;
    let cancelled = false;

    const uris = new Set();
    (activeThread.messages || []).forEach((msg) => {
      (msg.photos || []).forEach((p) => p.uri && uris.add(p.uri));
      (msg.videos || []).forEach((v) => v.uri && uris.add(v.uri));
      (msg.audioFiles || []).forEach((a) => a.uri && uris.add(a.uri));
    });

    uris.forEach(async (uri) => {
      const cachedUrl = mediaUrlCacheRef.current.get(uri);
      if (cachedUrl) {
        setMediaUrls((prev) => (prev[uri] === cachedUrl ? prev : { ...prev, [uri]: cachedUrl }));
        return;
      }

      if (requestedUrisRef.current.has(uri)) return;
      requestedUrisRef.current.add(uri);

      const normUri = uri.replace(/\\/g, '/');
      let matchingKey = Object.keys(zipFileRef.files).find(
        (k) => k.replace(/\\/g, '/').endsWith(normUri) || normUri.endsWith(k.replace(/\\/g, '/'))
      );

      if (!matchingKey) {
        const basename = normUri.split('/').pop();
        matchingKey = Object.keys(zipFileRef.files).find((k) => k.endsWith(basename));
      }

      if (matchingKey) {
        try {
          const blob = await zipFileRef.files[matchingKey].async('blob');
          if (cancelled) {
            requestedUrisRef.current.delete(uri);
            return;
          }
          const url = URL.createObjectURL(blob);
          const previousUrl = mediaUrlCacheRef.current.get(uri);
          if (previousUrl && previousUrl !== url) {
            try {
              URL.revokeObjectURL(previousUrl);
            } catch {
              // Ignore revoke failures in non-browser environments
            }
          }
          mediaUrlCacheRef.current.set(uri, url);
          setMediaUrls((prev) => ({ ...prev, [uri]: url }));
        } catch (err) {
          requestedUrisRef.current.delete(uri);
          console.error('Failed to load media blob:', err);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeThread, zipFileRef]);

  const handleToggleAudio = useCallback(
    (msgId) => {
      if (!msgId) {
        setPlayingAudioId(null);
        return;
      }
      const currentAudio = audioRefs.current[msgId];
      if (!currentAudio) return;

      if (playingAudioId === msgId) {
        currentAudio.pause();
        setPlayingAudioId(null);
      } else {
        if (playingAudioId && audioRefs.current[playingAudioId]) {
          audioRefs.current[playingAudioId].pause();
        }
        currentAudio.play();
        setPlayingAudioId(msgId);
      }
    },
    [playingAudioId]
  );

  const handleSelectThread = useCallback((threadKey) => {
    setSelectedThreadKey(threadKey);
    setMobileChatOpen(true);
  }, []);

  const handleSelectGlobalResult = useCallback(
    (thread, msg) => {
      setSelectedThreadKey(thread.threadKey);
      setMobileChatOpen(true);
      handleJumpToMessage(msg.id, msg.formattedDate);
    },
    [handleJumpToMessage]
  );

  const handleToggleEditHistory = useCallback((msgId) => {
    setExpandedEditsMap((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  }, []);

  const handleOpenProfileInspector = useCallback((handle) => {
    setInspectorHandle(handle);
    setShowProfileInspector(true);
  }, []);

  const recapAnalytics = useMemo(() => {
    if (!showRecapModal || !activeThread) return null;
    return computeThreadAnalytics(activeThread, mySenderName);
  }, [showRecapModal, activeThread, mySenderName]);

  if (!isOpen && !isInline) return null;

  const shellClassName = [
    'dm-studio-shell',
    isInline ? 'dm-studio-shell--inline' : 'dm-studio-shell--modal',
    mobileChatOpen ? 'is-mobile-chat-open' : '',
    dmSidebarCollapsed ? 'is-dm-sidebar-collapsed' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const workspaceBody = (
    <div
      className={shellClassName}
      data-chat-theme={theme}
      onClick={!isInline ? (e) => e.stopPropagation() : undefined}
    >
      {threads.length === 0 ? (
        <DMUploadEmptyState
          isInline={isInline}
          isUploading={isUploading}
          theme={theme}
          onToggleTheme={toggleTheme}
          onUploadFiles={processDMFile}
          onClose={!isInline ? onClose : undefined}
        />
      ) : (
        <div className="dm-workspace-grid">
          <ThreadListSidebar
            threads={threads}
            selectedThreadKey={activeThread?.threadKey || null}
            onSelectThread={handleSelectThread}
            threadSearchQuery={threadSearchQuery}
            onSearchChange={setThreadSearchQuery}
            onOpenCompare={() => setShowCompareModal(true)}
            onUploadFiles={processDMFile}
            onSelectGlobalResult={handleSelectGlobalResult}
            theme={theme}
            onToggleTheme={toggleTheme}
            isUploading={isUploading}
            handleOverrides={handleOverrides}
            userHandles={userHandles}
          />

          <ChatTimeline
            activeThread={activeThread}
            threadsCount={threads.length}
            activeSenders={activeSenders}
            mySenderName={mySenderName}
            onChangeMySender={handleChangeMySender}
            availableMonthYears={availableMonthYears}
            onJumpToMessage={handleJumpToMessage}
            onExportChat={handleExportChat}
            showInChatSearch={showInChatSearch}
            onToggleInChatSearch={() => setShowInChatSearch((prev) => !prev)}
            chatSearchQuery={chatSearchQuery}
            onChatSearchChange={setChatSearchQuery}
            filterType={filterType}
            onFilterChange={setFilterType}
            onOpenProfileInspector={handleOpenProfileInspector}
            onOpenRecap={() => setShowRecapModal(true)}
            onOpenCompare={() => setShowCompareModal(true)}
            onToggleTheme={toggleTheme}
            onMobileBack={() => setMobileChatOpen(false)}
            dmSidebarCollapsed={dmSidebarCollapsed}
            onToggleDmSidebar={toggleDmSidebarCollapsed}
            handleOverrides={handleOverrides}
            onSaveHandleOverride={onSaveHandleOverride}
            userHandles={userHandles}
            onSaveUserHandle={onSaveUserHandle}
            onOpenHandlesModal={() => setShowHandlesModal(true)}
            onClose={onClose}
            onNotify={showStatus}
            isInline={isInline}
            theme={theme}
            mediaUrls={mediaUrls}
            setPreviewImage={setPreviewImage}
            handleToggleAudio={handleToggleAudio}
            playingAudioId={playingAudioId}
            audioRefs={audioRefs}
            expandedEditsMap={expandedEditsMap}
            onToggleEditHistory={handleToggleEditHistory}
            highlightedMsgId={highlightedMsgId}
            chatMessagesEndRef={chatMessagesEndRef}
          />
        </div>
      )}

      {statusBanner && (
        <div
          role="status"
          aria-live="polite"
          className={`dm-status-banner dm-status-banner--${statusBanner.tone}`}
        >
          {statusBanner.tone === 'warning' || statusBanner.tone === 'error' ? (
            <IconAlertTriangle size={16} />
          ) : (
            <IconInfo size={16} style={{ color: 'var(--chat-accent)' }} />
          )}
          <span style={{ flex: 1 }}>{statusBanner.message}</span>
          <button
            type="button"
            className="dm-clear-btn"
            aria-label="Dismiss notification"
            onClick={() => setStatusBanner(null)}
          >
            <IconClose size={14} />
          </button>
        </div>
      )}
    </div>
  );

  const sharedOverlays = (
    <>
      {previewImage && (
        <div
          ref={lightboxRef}
          className="dm-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged photo preview"
          tabIndex={-1}
          onClick={() => setPreviewImage(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPreviewImage(null);
          }}
        >
          <img
            src={previewImage}
            alt="Enlarged photo preview"
            className="dm-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="dm-lightbox-close"
            aria-label="Close photo preview"
            onClick={() => setPreviewImage(null)}
          >
            <IconClose size={18} />
          </button>
        </div>
      )}

      <ChatRecapModal
        isOpen={showRecapModal}
        onClose={() => setShowRecapModal(false)}
        activeThread={activeThread}
        analytics={recapAnalytics}
        chatTheme={theme}
        handleOverrides={handleOverrides}
        userHandles={userHandles}
      />

      <CompareChatsModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        threads={threads}
        isDark={isDark}
        chatTheme={theme}
      />

      <ManageHandlesModal
        isOpen={showHandlesModal}
        onClose={() => setShowHandlesModal(false)}
        threads={threads}
        activeThread={activeThread}
        userHandles={userHandles}
        onSaveUserHandles={onSaveUserHandles}
        chatTheme={theme}
      />

      <PublicProfileInspectorModal
        isOpen={showProfileInspector}
        onClose={() => setShowProfileInspector(false)}
        initialUsername={inspectorHandle || activeThread?.title || ''}
        threads={threads}
        followingList={followingList}
        followersList={followersList}
        closeFriendsList={closeFriendsList}
        blockedList={blockedList}
        handleOverrides={handleOverrides}
        userHandles={userHandles}
        isDark={isDark}
        chatTheme={theme}
        onSelectThread={(threadKey) => {
          setSelectedThreadKey(threadKey);
          setMobileChatOpen(true);
          setShowProfileInspector(false);
        }}
      />
    </>
  );

  if (isInline) {
    return (
      <>
        {workspaceBody}
        {sharedOverlays}
      </>
    );
  }

  return (
    <div
      ref={modalBackdropRef}
      className="dm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Instagram DM Viewer"
      tabIndex={-1}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && onClose) onClose();
      }}
    >
      {workspaceBody}
      {sharedOverlays}
    </div>
  );
}
