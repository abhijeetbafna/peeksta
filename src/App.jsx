import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import JSZip from 'jszip';
import './App.css';
import TimeMachineModal from './TimeMachineModal';
import EngagementHubModal from './EngagementHubModal';
import SecurityScorecardModal from './SecurityScorecardModal';
import FastReviewQueueModal from './FastReviewQueueModal';
import InstagramChatModal from './InstagramChatModal';
import PublicProfileInspectorModal from './PublicProfileInspectorModal';
import LegalPolicyModal from './LegalPolicyModal';
import { getWhitelist, saveWhitelist, saveSnapshot, clearAllStoredData } from './snapshotStorage';
import { parseMessageThread, parseLikedPosts, computeSecurityHealth, mergeThreadsList } from './analyticsParser';
import {
  isFollowersFile,
  isFollowingFile,
  isValidArchiveFile,
  isDmThreadPath,
  isLikelyDmThreadJson,
  parseInstagramAccounts,
  parseHashtags,
  parseSyncedContacts,
  parseInfoRecords
} from './utils/archiveParsers';
import { PeekstaLogo } from './components/PeekstaLogo';
import { AudienceOverview } from './components/AudienceOverview';
import { AudienceExplorer } from './components/AudienceExplorer';
import { ImportWorkspace } from './components/ImportWorkspace';
import { Button, ConfirmDialog, PromptDialog } from './components/ui';
import {
  IconDashboard,
  IconUserMinus,
  IconUsers,
  IconUserCheck,
  IconStar,
  IconMessage,
  IconClock,
  IconShield,
  IconSearch,
  IconUpload,
  IconListChecks,
  IconPlay,
  IconRefreshCw,
  IconClose,
  IconMenu,
  IconArrowLeft,
  IconCheckCircle,
  IconPanelLeftClose,
  IconPanelLeftOpen
} from './icons';

const DEMO_FOLLOWING = [
  { username: 'natgeo', name: 'National Geographic' },
  { username: 'nasa', name: 'NASA' },
  { username: 'cristiano', name: 'Cristiano Ronaldo' },
  { username: 'techcrunch', name: 'TechCrunch' },
  { username: 'wired', name: 'WIRED' },
  { username: 'designmilk', name: 'Design Milk' },
  { username: 'alexperez', name: 'Alex Perez' },
  { username: 'sarah_adams', name: 'Sarah Adams' },
  { username: 'david_kim', name: 'David Kim' },
  { username: 'emilyrose', name: 'Emily Rose' },
  { username: 'marcus_chen', name: 'Marcus Chen' },
  { username: 'laura_b', name: 'Laura Bailey' }
];

const DEMO_FOLLOWERS = [
  { username: 'alexperez', name: 'Alex Perez' },
  { username: 'sarah_adams', name: 'Sarah Adams' },
  { username: 'david_kim', name: 'David Kim' },
  { username: 'emilyrose', name: 'Emily Rose' },
  { username: 'alex_rivera_99', name: 'Alex Rivera' },
  { username: 'sophia_w', name: 'Sophia Walker' },
  { username: 'mike_t', name: 'Mike Thompson' }
];

function buildDemoThreads() {
  const now = Date.now();
  const formatDemoDate = (ts) =>
    new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const formatDemoTime = (ts) =>
    new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  const tsAlex1 = now - 86400000 * 2;
  const tsAlex2 = tsAlex1 + 120000;
  const tsAlex3 = now - 86400000 + 3600000;
  const tsAlex4 = now - 3600000 * 4;

  const demoMessagesAlex = [
    {
      id: 'demo_1',
      sender: 'Alex Perez',
      timestamp: tsAlex1,
      formattedTime: formatDemoTime(tsAlex1),
      formattedDate: formatDemoDate(tsAlex1),
      content: 'Hey! Loved your latest post on the redesign launch',
      reactions: [{ reaction: 'Like', actor: 'You' }]
    },
    {
      id: 'demo_2',
      sender: 'You',
      timestamp: tsAlex2,
      formattedTime: formatDemoTime(tsAlex2),
      formattedDate: formatDemoDate(tsAlex2),
      content: 'Thank you so much Alex! Appreciate the support!',
      reactions: []
    },
    {
      id: 'demo_3',
      sender: 'Alex Perez',
      timestamp: tsAlex3,
      formattedTime: formatDemoTime(tsAlex3),
      formattedDate: formatDemoDate(tsAlex3),
      content: 'Sent you a voice note with feedback on the workspace layout',
      audioFiles: [{ uri: 'demo_voice_note.mp4' }],
      reactions: [{ reaction: 'Like', actor: 'You' }]
    },
    {
      id: 'demo_4',
      sender: 'You',
      timestamp: tsAlex4,
      formattedTime: formatDemoTime(tsAlex4),
      formattedDate: formatDemoDate(tsAlex4),
      content: 'Got it! Listening to it now, thanks for the detailed notes.',
      reactions: [{ reaction: '❤️', actor: 'Alex Perez' }]
    }
  ];

  const tsSarah1 = now - 86400000 * 3;
  const tsSarah2 = tsSarah1 + 300000;
  const demoMessagesSarah = [
    {
      id: 's_1',
      sender: 'Sarah Adams',
      timestamp: tsSarah1,
      formattedTime: formatDemoTime(tsSarah1),
      formattedDate: formatDemoDate(tsSarah1),
      content: 'Are we still meeting for coffee tomorrow?',
      reactions: []
    },
    {
      id: 's_2',
      sender: 'You',
      timestamp: tsSarah2,
      formattedTime: formatDemoTime(tsSarah2),
      formattedDate: formatDemoDate(tsSarah2),
      content: 'Yes! 10 AM at the usual spot',
      reactions: [{ reaction: 'Praise', actor: 'Sarah Adams' }]
    }
  ];

  const tsComm1 = now - 86400000 * 5;
  const tsComm2 = tsComm1 + 600000;
  const demoMessagesCommunity = [
    {
      id: 'c_1',
      sender: 'David Kim',
      timestamp: tsComm1,
      formattedTime: formatDemoTime(tsComm1),
      formattedDate: formatDemoDate(tsComm1),
      content: 'Welcome everyone to the Design Community group chat!',
      reactions: [{ reaction: 'Celebrate', actor: 'Emily Rose' }]
    },
    {
      id: 'c_2',
      sender: 'Emily Rose',
      timestamp: tsComm2,
      formattedTime: formatDemoTime(tsComm2),
      formattedDate: formatDemoDate(tsComm2),
      content: 'Excited to be here! Check out this link: https://dribbble.com',
      share: { link: 'https://dribbble.com', shareText: 'Design inspiration on Dribbble' },
      reactions: [{ reaction: '❤️', actor: 'David Kim' }]
    }
  ];

  const makeDemoThread = (threadKey, title, participants, messages) => {
    const photosCount = messages.reduce((sum, m) => sum + (m.photos?.length || 0), 0);
    const videosCount = messages.reduce((sum, m) => sum + (m.videos?.length || 0), 0);
    const audioCount = messages.reduce((sum, m) => sum + (m.audioFiles?.length || 0), 0);
    const reactionsCount = messages.reduce((sum, m) => sum + (m.reactions?.length || 0), 0);
    const latestMsg = messages[messages.length - 1];
    return {
      threadKey,
      title,
      participants,
      messages,
      messageCount: messages.length,
      photosCount,
      videosCount,
      audioCount,
      reactionsCount,
      latestDate: latestMsg ? latestMsg.formattedDate : 'Recently'
    };
  };

  return [
    makeDemoThread('1', 'Alex Perez', ['alexperez', 'You'], demoMessagesAlex),
    makeDemoThread('2', 'Sarah Adams', ['sarah_adams', 'You'], demoMessagesSarah),
    makeDemoThread('3', 'Design Community', ['david_kim', 'emilyrose', 'You'], demoMessagesCommunity)
  ];
}

function processFileContent(fileName, content) {
  const baseName = fileName.split(/[/\\]/).pop().replace(/\.json$/i, '');
  const lower = baseName.toLowerCase();

  if (!isValidArchiveFile(baseName)) {
    return null;
  }

  if (lower.includes('hashtag')) {
    return { name: baseName, type: 'hashtags', items: parseHashtags(content) };
  }

  if (lower.includes('contact')) {
    return { name: baseName, type: 'contacts', items: parseSyncedContacts(content) };
  }

  const isInfoFile = [
    'personal_information',
    'profile_changes',
    'instagram_profile_information',
    'profile_information',
    'two_factor',
    'two_factor_authentication',
    'autofill_information',
    'autofill'
  ].some((p) => lower.includes(p));

  if (isInfoFile) {
    return { name: baseName, type: 'info', items: parseInfoRecords(content, baseName) };
  }

  return { name: baseName, type: 'users', items: parseInstagramAccounts(content) };
}

async function scanZipArchive(loadedZip, accum, stats, depth = 0) {
  const allEntries = Object.keys(loadedZip.files).filter((p) => {
    if (loadedZip.files[p].dir) return false;
    const norm = p.replace(/\\/g, '/').toLowerCase();
    return !norm.startsWith('__macosx/') && !norm.includes('/__macosx/');
  });

  const jsonPaths = [];
  const nestedZipPaths = [];

  for (const p of allEntries) {
    const lower = p.toLowerCase();
    stats.totalEntries += 1;
    if (stats.samplePaths.length < 6) stats.samplePaths.push(p);
    if (lower.endsWith('.json')) {
      jsonPaths.push(p);
    } else if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      stats.htmlCount += 1;
    } else if (lower.endsWith('.zip') && depth < 2) {
      nestedZipPaths.push(p);
    }
  }

  stats.jsonCount += jsonPaths.length;

  jsonPaths.sort((a, b) => {
    const aConn = a.toLowerCase().includes('followers_and_following') ? 1 : 0;
    const bConn = b.toLowerCase().includes('followers_and_following') ? 1 : 0;
    return aConn - bConn;
  });

  for (const relativePath of jsonPaths) {
    const lower = relativePath.toLowerCase();
    let content = '';
    try {
      content = await loadedZip.files[relativePath].async('string');
    } catch (err) {
      console.warn('Skipping unreadable file in ZIP:', relativePath, err);
      continue;
    }

    if (isDmThreadPath(relativePath) || isLikelyDmThreadJson(content)) {
      try {
        const thread = parseMessageThread(content, relativePath);
        if (thread && thread.messageCount > 0) {
          accum.extractedDMs.push(thread);
          continue;
        }
      } catch (err) {
        console.warn('Skipping unreadable DM thread:', relativePath, err);
      }
      if (isDmThreadPath(relativePath)) {
        continue;
      }
    }

    if (lower.includes('liked_posts') || lower.includes('likes_media_likes') || lower.includes('likes_media')) {
      try {
        const likes = parseLikedPosts(content);
        if (likes.length) {
          accum.extractedLikes.push(...likes);
        }
      } catch (err) {
        console.warn('Skipping unreadable liked posts:', relativePath, err);
      }
    }

    try {
      const res = processFileContent(relativePath, content);
      if (res && res.items && res.items.length > 0) {
        accum.newSets[res.name] = res;
      }
    } catch (err) {
      console.warn('Skipping unreadable archive JSON:', relativePath, err);
    }
  }

  // Handle archives containing nested ZIP files (common with split/re-zipped exports)
  for (const zipPath of nestedZipPaths) {
    try {
      const bytes = await loadedZip.files[zipPath].async('uint8array');
      const innerZip = await new JSZip().loadAsync(bytes);
      if (!accum.lastZip) accum.lastZip = innerZip;
      await scanZipArchive(innerZip, accum, stats, depth + 1);
    } catch (err) {
      console.warn('Skipping unreadable nested ZIP:', zipPath, err);
    }
  }
}

function App({ initialDemo = false, preloadedFile = null, onBackToLanding }) {
  const [policyTab, setPolicyTab] = useState(null);
  const [dataSets, setDataSets] = useState({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(initialDemo ? 'overview' : 'upload');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('peeksta_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [handleOverrides, setHandleOverrides] = useState(() => {
    try {
      const raw = localStorage.getItem('peeksta_handle_overrides');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [userHandles, setUserHandles] = useState(() => {
    try {
      const raw = localStorage.getItem('peeksta_user_handles');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('az');
  const [toastMessage, setToastMessage] = useState('');
  const [showTimeMachine, setShowTimeMachine] = useState(false);
  const [showEngagementHub, setShowEngagementHub] = useState(false);
  const [showSecurityScorecard, setShowSecurityScorecard] = useState(false);
  const [showReviewQueue, setShowReviewQueue] = useState(false);
  const [showInspectorModal, setShowInspectorModal] = useState(false);
  const [inspectorInitialHandle, setInspectorInitialHandle] = useState('');
  const [dmThreads, setDmThreads] = useState([]);
  const [likedAccounts, setLikedAccounts] = useState([]);
  const [whitelist, setWhitelist] = useState(() => getWhitelist());
  const [filterOutWhitelisted, setFilterOutWhitelisted] = useState(false);
  const [zipFileRef, setZipFileRef] = useState(null);
  const [selectedChatThreadKey, setSelectedChatThreadKey] = useState(null);
  const [importError, setImportError] = useState(null); // { tone: 'warning'|'error', title, detail }

  // In-app dialog states (replacing window.confirm / window.prompt)
  const [showSnapshotPrompt, setShowSnapshotPrompt] = useState(false);
  const [snapshotDefaultLabel, setSnapshotDefaultLabel] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'clear' | null
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('peeksta_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const saveUserHandle = useCallback((displayName, handle) => {
    const key = String(displayName || '').trim().toLowerCase();
    if (!key) return;
    const clean = String(handle || '').trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
    setUserHandles((prev) => {
      const next = { ...prev };
      if (clean) next[key] = clean;
      else delete next[key];
      try {
        localStorage.setItem('peeksta_user_handles', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const saveUserHandlesBatch = useCallback((nextMap) => {
    const cleaned = {};
    for (const [k, v] of Object.entries(nextMap || {})) {
      const key = String(k || '').trim().toLowerCase();
      const val = String(v || '').trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
      if (key && val) cleaned[key] = val;
    }
    setUserHandles(cleaned);
    try {
      localStorage.setItem('peeksta_user_handles', JSON.stringify(cleaned));
    } catch {
      // Ignore storage errors
    }
    showToast('Saved Instagram @handles.');
  }, [showToast]);

  const saveHandleOverride = useCallback((threadKey, handle) => {
    if (!threadKey) return;
    const clean = String(handle || '').trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
    setHandleOverrides((prev) => {
      const next = { ...prev };
      if (clean) next[threadKey] = clean;
      else delete next[threadKey];
      try {
        localStorage.setItem('peeksta_handle_overrides', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const applyPartnerHandleToThreads = useCallback((threads, rawInput) => {
    const raw = String(rawInput || '').trim();
    if (!raw || !threads.length) return;

    const tokens = raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (!tokens.length) return;

    const cleanHandle = (v) => String(v || '').trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
    const mappedByName = {};
    const mappedByThread = {};

    const unassignedHandles = [];
    for (const token of tokens) {
      const pairMatch = token.match(/^([^:=]+)[:=]\s*(.+)$/);
      if (pairMatch) {
        const displayKey = pairMatch[1].trim().toLowerCase();
        const h = cleanHandle(pairMatch[2]);
        if (displayKey && h) {
          mappedByName[displayKey] = h;
        }
      } else {
        const h = cleanHandle(token);
        if (h) unassignedHandles.push(h);
      }
    }

    for (const h of unassignedHandles) {
      const handleNorm = h.replace(/[\s._-]+/g, '');
      const matched = threads.find((t) => {
        const titleNorm = String(t.title || '').toLowerCase().replace(/[\s._-]+/g, '');
        return titleNorm && handleNorm && (titleNorm.includes(handleNorm) || handleNorm.includes(titleNorm));
      });
      if (matched) {
        mappedByThread[matched.threadKey] = h;
      } else if (threads.length === 1 && Object.keys(mappedByThread).length === 0) {
        mappedByThread[threads[0].threadKey] = h;
      } else {
        // Assign sequentially to any thread without an override yet
        const nextUnmapped = threads.find((t) => !mappedByThread[t.threadKey]);
        if (nextUnmapped) mappedByThread[nextUnmapped.threadKey] = h;
      }
    }

    if (Object.keys(mappedByThread).length > 0) {
      setHandleOverrides((prev) => {
        const next = { ...prev, ...mappedByThread };
        try {
          localStorage.setItem('peeksta_handle_overrides', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }

    if (Object.keys(mappedByName).length > 0) {
      setUserHandles((prev) => {
        const next = { ...prev, ...mappedByName };
        try {
          localStorage.setItem('peeksta_user_handles', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }
  }, []);

  const loadDemoData = useCallback(() => {
    setDataSets({
      followers_1: { name: 'followers_1', type: 'users', items: DEMO_FOLLOWERS },
      following: { name: 'following', type: 'users', items: DEMO_FOLLOWING },
      following_hashtags: {
        name: 'following_hashtags',
        type: 'hashtags',
        items: ['webdesign', 'photography', 'travel', 'architecture', 'minimalism']
      },
      synced_contacts: {
        name: 'synced_contacts',
        type: 'contacts',
        items: [
          { name: 'Alex Perez', contactInfo: '+1 555-0192' },
          { name: 'David Kim', contactInfo: '+1 555-0843' }
        ]
      },
      two_factor_authentication: {
        name: 'two_factor_authentication',
        type: 'info',
        items: [{ label: 'Two-Factor Authentication', value: 'Configured with SMS Verification' }]
      }
    });
    setDmThreads(buildDemoThreads());
    setLikedAccounts([
      { username: 'natgeo', count: 184 },
      { username: 'nasa', count: 96 },
      { username: 'wired', count: 64 }
    ]);
    setActiveTab('overview');
    showToast('Loaded demo dataset successfully.');
  }, [showToast]);

  const buildArchiveDiagnostic = (stats, sourceLabel) => {
    const sample = stats.samplePaths.slice(0, 4).join(', ');
    if (stats.htmlCount > 0 && stats.jsonCount === 0) {
      return {
        tone: 'warning',
        title: `HTML export detected in ${sourceLabel}`,
        detail: `Found ${stats.htmlCount} HTML file${stats.htmlCount === 1 ? '' : 's'} and 0 JSON files. When downloading from Instagram Accounts Center, choose Format: JSON instead of HTML.`
      };
    }
    if (stats.jsonCount === 0) {
      return {
        tone: 'warning',
        title: `No JSON files found inside ${sourceLabel}`,
        detail: stats.totalEntries > 0
          ? `Scanned ${stats.totalEntries} file${stats.totalEntries === 1 ? '' : 's'}${sample ? ` (e.g. ${sample})` : ''}, none ending in .json.`
          : 'The archive appears to be empty.'
      };
    }
    return {
      tone: 'warning',
      title: `No Instagram connection or DM data matched in ${sourceLabel}`,
      detail: `Scanned ${stats.jsonCount} JSON file${stats.jsonCount === 1 ? '' : 's'}${sample ? ` (e.g. ${sample})` : ''}. Expected followers/following lists, liked_posts.json, or message thread JSONs.`
    };
  };

  const handleImportFiles = useCallback(
    async (filesInput, options = {}) => {
      const files = Array.from(filesInput || []);
      if (!files.length) return { loadedConnections: 0, loadedDMs: 0, loadedLikes: 0 };

      setLoading(true);
      setImportError(null);

      const accum = {
        newSets: {},
        extractedDMs: [],
        extractedLikes: [],
        lastZip: null
      };
      const stats = {
        totalEntries: 0,
        jsonCount: 0,
        htmlCount: 0,
        samplePaths: []
      };

      try {
        for (const file of files) {
          const lowerName = file.name.toLowerCase();
          if (lowerName.endsWith('.zip')) {
            const loadedZip = await new JSZip().loadAsync(file);
            if (!accum.lastZip) accum.lastZip = loadedZip;
            await scanZipArchive(loadedZip, accum, stats, 0);
          } else if (lowerName.endsWith('.json')) {
            stats.totalEntries += 1;
            stats.jsonCount += 1;
            if (stats.samplePaths.length < 6) stats.samplePaths.push(file.name);
            const text = await file.text();

            if (isDmThreadPath(file.name) || lowerName.includes('message') || isLikelyDmThreadJson(text)) {
              const thread = parseMessageThread(text, file.name);
              if (thread && thread.messageCount > 0) {
                accum.extractedDMs.push(thread);
              }
            }
            if (lowerName.includes('liked_posts') || lowerName.includes('likes_media')) {
              const likes = parseLikedPosts(text);
              if (likes.length) accum.extractedLikes.push(...likes);
            }

            const res = processFileContent(file.name, text);
            if (res && res.items && res.items.length > 0) {
              accum.newSets[res.name] = res;
            }
          } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
            stats.totalEntries += 1;
            stats.htmlCount += 1;
            if (stats.samplePaths.length < 6) stats.samplePaths.push(file.name);
          } else {
            stats.totalEntries += 1;
            if (stats.samplePaths.length < 6) stats.samplePaths.push(file.name);
          }
        }

        const loadedConnections = Object.keys(accum.newSets).length;
        const mergedDMs = accum.extractedDMs.length > 0 ? mergeThreadsList(accum.extractedDMs) : [];
        const loadedDMs = mergedDMs.length;
        const loadedLikes = accum.extractedLikes.length;

        if (loadedDMs > 0) {
          setDmThreads((prev) => mergeThreadsList([...prev, ...mergedDMs]));
          if (options.partnerHandle) {
            applyPartnerHandleToThreads(mergedDMs, options.partnerHandle);
          }
          if (accum.lastZip) setZipFileRef(accum.lastZip);
          showToast(`Loaded ${loadedDMs} DM conversation${loadedDMs === 1 ? '' : 's'}.`);
        }

        if (loadedLikes > 0) {
          setLikedAccounts(accum.extractedLikes);
        }

        if (loadedConnections > 0) {
          setDataSets((prev) => ({ ...prev, ...accum.newSets }));
          showToast(`Loaded ${loadedConnections} connection list${loadedConnections === 1 ? '' : 's'}.`);
        }

        if (loadedDMs > 0 && (options.redirectToDms || loadedConnections === 0)) {
          setActiveTab('dms');
        } else if (loadedConnections > 0) {
          setActiveTab('overview');
        }

        if (loadedConnections === 0 && loadedDMs === 0 && loadedLikes === 0) {
          const sourceLabel = files.length === 1 ? files[0].name : `${files.length} selected files`;
          const diag = buildArchiveDiagnostic(stats, sourceLabel);
          setImportError(diag);
          showToast(diag.title);
        }

        return { loadedConnections, loadedDMs, loadedLikes };
      } catch (err) {
        console.error(err);
        const errorState = {
          tone: 'error',
          title: 'Failed to read archive file',
          detail: err?.message
            ? `${err.message}. Please confirm the file is a valid, non-corrupted ZIP or JSON export.`
            : 'Please confirm the file is a valid, non-corrupted ZIP or JSON export.'
        };
        setImportError(errorState);
        showToast('Failed to read archive. Please ensure it is a valid export.');
        return { loadedConnections: 0, loadedDMs: 0, loadedLikes: 0 };
      } finally {
        setLoading(false);
      }
    },
    [applyPartnerHandleToThreads, showToast]
  );

  const handleZipUpload = useCallback(
    async (e) => handleImportFiles(e.target?.files || []),
    [handleImportFiles]
  );

  const handleMultiUpload = useCallback(
    async (e) => handleImportFiles(e.target?.files || []),
    [handleImportFiles]
  );

  // Auto-load demo when launched from landing page
  useEffect(() => {
    if (initialDemo) {
      const t = setTimeout(() => loadDemoData(), 60);
      return () => clearTimeout(t);
    }
  }, [initialDemo, loadDemoData]);

  // Auto-process a file passed from the landing page upload picker
  useEffect(() => {
    if (!preloadedFile) return;
    const f = preloadedFile;
    const t = setTimeout(() => {
      if (f.name.toLowerCase().endsWith('.zip')) {
        handleZipUpload({ target: { files: [f] } });
      } else {
        handleMultiUpload({ target: { files: [f] } });
      }
    }, 60);
    return () => clearTimeout(t);
  }, [preloadedFile, handleZipUpload, handleMultiUpload]);

  const toggleWhitelist = (handle) => {
    if (!handle) return;
    const clean = handle.toLowerCase().trim();
    setWhitelist((prev) => {
      const next = new Set(prev);
      if (next.has(clean)) {
        next.delete(clean);
        showToast(`Removed @${clean} from VIP Whitelist`);
      } else {
        next.add(clean);
        showToast(`Added @${clean} to VIP Whitelist`);
      }
      saveWhitelist(next);
      return next;
    });
  };

  // Computed Audience Insights
  const insights = useMemo(() => {
    const followersAccum = [];
    const followingAccum = [];
    const extraFiles = {};
    const globalNameMap = new Map();

    Object.keys(dataSets).forEach((key) => {
      const trimmed = key.trim();
      const fileData = dataSets[key];
      const items = Array.isArray(fileData) ? fileData : fileData.items || [];

      if (fileData.type === 'users') {
        items.forEach((it) => {
          const u = typeof it === 'string' ? it : it.username;
          const n = typeof it === 'string' ? '' : it.name;
          if (u && n && n !== u && !globalNameMap.has(u)) {
            globalNameMap.set(u, n);
          }
        });
      }

      const isFollowers = isFollowersFile(trimmed);
      const isFollowing = isFollowingFile(trimmed);

      if (isFollowers && (!fileData.type || fileData.type === 'users')) {
        followersAccum.push(...items);
      } else if (isFollowing && (!fileData.type || fileData.type === 'users')) {
        followingAccum.push(...items);
      } else {
        extraFiles[key] = fileData;
      }
    });

    const normalizeUser = (item) => {
      const username = typeof item === 'string' ? item : item.username;
      const name =
        globalNameMap.get(username) ||
        (typeof item === 'object' && item.name ? item.name : username);
      return { username, name };
    };

    const followersMap = new Map();
    followersAccum.forEach((it) => {
      const u = typeof it === 'string' ? it : it.username;
      if (u && !followersMap.has(u)) followersMap.set(u, normalizeUser(it));
    });

    const followingMap = new Map();
    followingAccum.forEach((it) => {
      const u = typeof it === 'string' ? it : it.username;
      if (u && !followingMap.has(u)) followingMap.set(u, normalizeUser(it));
    });

    const notFollowingMeBack = [];
    followingMap.forEach((userObj, u) => {
      if (!followersMap.has(u)) notFollowingMeBack.push(userObj);
    });

    const imNotFollowingBack = [];
    followersMap.forEach((userObj, u) => {
      if (!followingMap.has(u)) imNotFollowingBack.push(userObj);
    });

    const mutuals = [];
    followingMap.forEach((userObj, u) => {
      if (followersMap.has(u)) mutuals.push(userObj);
    });

    const ghostCandidates = [];
    const seenGhost = new Set();
    Object.keys(extraFiles).forEach((fileKey) => {
      const extra = extraFiles[fileKey];
      if (extra && extra.type === 'users' && Array.isArray(extra.items)) {
        extra.items.forEach((item) => {
          const u = typeof item === 'string' ? item : item.username;
          if (u && !followersMap.has(u) && !followingMap.has(u) && !seenGhost.has(u)) {
            seenGhost.add(u);
            ghostCandidates.push({
              username: u,
              name: typeof item === 'object' && item.name ? item.name : globalNameMap.get(u) || u,
              source: fileKey
            });
          }
        });
      }
    });

    const hashtagsCount = extraFiles.following_hashtags?.items?.length || 0;

    return {
      followers: Array.from(followersMap.values()),
      following: Array.from(followingMap.values()),
      notFollowingMeBack,
      imNotFollowingBack,
      mutuals,
      followersSet: new Set(followersMap.keys()),
      followingSet: new Set(followingMap.keys()),
      extraFiles,
      hasCoreData: followersMap.size > 0 || followingMap.size > 0,
      globalNameMap,
      ghostCandidates,
      hashtagsCount
    };
  }, [dataSets]);

  const handleOpenSnapshotPrompt = () => {
    if (!insights.followers.length && !insights.following.length) {
      showToast('No connection data loaded to snapshot.');
      return;
    }
    const label = `Export - ${new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })}`;
    setSnapshotDefaultLabel(label);
    setShowSnapshotPrompt(true);
  };

  const handleConfirmSnapshotSave = async (label) => {
    try {
      await saveSnapshot({
        label: label.trim() || snapshotDefaultLabel || 'Export Snapshot',
        followers: insights.followers,
        following: insights.following
      });
      showToast('Saved snapshot to Time-Machine.');
    } catch {
      showToast('Error saving snapshot.');
    }
  };

  const handleLoadSnapshotIntoStudio = (snapshot) => {
    if (!snapshot) return;
    setDataSets({
      followers_1: { name: 'followers_1', type: 'users', items: snapshot.followers || [] },
      following: { name: 'following', type: 'users', items: snapshot.following || [] }
    });
    showToast(`Loaded "${snapshot.label}" into Workspace.`);
  };

  const securityData = useMemo(() => computeSecurityHealth(dataSets), [dataSets]);

  const whitelistedAccounts = useMemo(() => {
    const list = [];
    const seen = new Set();
    const allUsers = [...insights.following, ...insights.followers];
    allUsers.forEach((u) => {
      const uname = typeof u === 'string' ? u : u.username;
      if (uname && whitelist.has(uname.toLowerCase()) && !seen.has(uname.toLowerCase())) {
        seen.add(uname.toLowerCase());
        list.push(u);
      }
    });
    whitelist.forEach((handle) => {
      if (!seen.has(handle)) {
        list.push({ username: handle, name: handle });
      }
    });
    return list;
  }, [insights, whitelist]);

  const activeItems = useMemo(() => {
    let items = [];
    if (activeTab === 'whitelist') {
      items = whitelistedAccounts;
    } else if (activeTab === 'not_following_back') {
      items = filterOutWhitelisted
        ? insights.notFollowingMeBack.filter(
            (u) => !whitelist.has((typeof u === 'string' ? u : u.username).toLowerCase())
          )
        : insights.notFollowingMeBack;
    } else if (activeTab === 'fans') {
      items = insights.imNotFollowingBack;
    } else if (activeTab === 'mutuals') {
      items = insights.mutuals;
    } else if (activeTab === 'followers_all') {
      items = insights.followers;
    } else if (activeTab === 'following_all') {
      items = insights.following;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      items = items.filter((u) => {
        const uname = (typeof u === 'string' ? u : u.username || '').toLowerCase();
        const pname = (typeof u === 'string' ? '' : u.name || '').toLowerCase();
        return uname.includes(q) || pname.includes(q);
      });
    }

    const sorted = [...items];
    sorted.sort((a, b) => {
      const nameA = typeof a === 'string' ? a : a.name || a.username || '';
      const nameB = typeof b === 'string' ? b : b.name || b.username || '';
      return sortOrder === 'az' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    });

    return sorted;
  }, [activeTab, insights, whitelistedAccounts, filterOutWhitelisted, whitelist, searchQuery, sortOrder]);

  const copyAllItems = () => {
    if (!activeItems.length) return;
    const text = activeItems
      .map((u) => {
        const username = typeof u === 'string' ? u : u.username;
        const name = typeof u === 'string' ? '' : u.name;
        return name && name !== username ? `${name} (@${username})` : `@${username}`;
      })
      .join('\n');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      showToast(`Copied ${activeItems.length} handles to clipboard.`);
    } else {
      showToast('Clipboard unavailable in this browser context.');
    }
  };

  const exportCsv = () => {
    if (!activeItems.length) return;
    const rows = [
      'Profile Name,Username,Instagram URL',
      ...activeItems.map((u) => {
        const username = typeof u === 'string' ? u : u.username;
        const name = typeof u === 'string' ? '' : u.name || '';
        return `"${name.replace(/"/g, '""')}","${username}","https://www.instagram.com/${username}/"`;
      })
    ];

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTab}_export.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded CSV export.');
  };

  const handleConfirmAction = async () => {
    if (confirmAction === 'reset') {
      setDataSets({});
      setDmThreads([]);
      setLikedAccounts([]);
      setZipFileRef(null);
      setActiveTab('upload');
      showToast('Session reset.');
    } else if (confirmAction === 'clear') {
      await clearAllStoredData();
      setDataSets({});
      setDmThreads([]);
      setLikedAccounts([]);
      setZipFileRef(null);
      setWhitelist(new Set());
      setActiveTab('upload');
      showToast('All local data deleted.');
    }
  };

  const hasData = Object.keys(dataSets).length > 0;
  const VIEW_TITLES = {
    overview: 'Workspace Overview',
    not_following_back: 'Non-Followers',
    mutuals: 'Mutual Friends',
    fans: 'Fans & Admirers',
    whitelist: 'VIP Whitelist',
    following_all: 'All Following',
    followers_all: 'All Followers',
    dms: 'DMs & Messages',
    upload: 'Import Archive'
  };
  const topbarTitle =
    activeTab === 'dms'
      ? VIEW_TITLES.dms
      : !hasData
        ? 'Peeksta Workspace'
        : VIEW_TITLES[activeTab] || VIEW_TITLES.overview;

  return (
    <div className={`bento-shell ${sidebarCollapsed ? 'is-sidebar-collapsed' : ''}`}>
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen ? (
        <div
          className="sidebar-overlay active"
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
              e.preventDefault();
              setSidebarOpen(false);
            }
          }}
        />
      ) : null}

      {/* --- Calm Editorial Sidebar Rail --- */}
      <aside className={`bento-sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="bento-brand">
          <button
            type="button"
            className="brand-identity"
            onClick={() => {
              setActiveTab('overview');
              setSidebarOpen(false);
            }}
          >
            <PeekstaLogo size={26} />
            <div className="brand-text-wrap">
              <span className="brand-app-name">Peeksta</span>
              <span className="brand-subtext">Audience &amp; DM Insights</span>
            </div>
          </button>
          <button
            type="button"
            className="desktop-sidebar-toggle"
            onClick={toggleSidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
            aria-pressed={sidebarCollapsed}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <IconPanelLeftOpen size={15} /> : <IconPanelLeftClose size={15} />}
          </button>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <IconClose size={15} />
          </button>
        </div>

        <nav className="bento-nav-section" aria-label="Workspace navigation">
          <div className="nav-section-label">Audience</div>
          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('overview');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconDashboard size={16} />
              </span>
              <span>Dashboard</span>
            </div>
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'not_following_back' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('not_following_back');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconUserMinus size={16} />
              </span>
              <span>Non-Followers</span>
            </div>
            {hasData ? (
              <span className="nav-counter-pill alert-rose">
                {insights.notFollowingMeBack.length}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'mutuals' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('mutuals');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconUsers size={16} />
              </span>
              <span>Mutual Friends</span>
            </div>
            {hasData ? (
              <span className="nav-counter-pill alert-green">{insights.mutuals.length}</span>
            ) : null}
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'fans' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('fans');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconUserCheck size={16} />
              </span>
              <span>Fans &amp; Admirers</span>
            </div>
            {hasData ? (
              <span className="nav-counter-pill">{insights.imNotFollowingBack.length}</span>
            ) : null}
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'whitelist' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('whitelist');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconStar size={16} />
              </span>
              <span>VIP Whitelist</span>
            </div>
            {whitelist.size > 0 ? (
              <span className="nav-counter-pill alert-amber">{whitelist.size}</span>
            ) : null}
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'following_all' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('following_all');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconUsers size={16} />
              </span>
              <span>All Following</span>
            </div>
            {hasData ? (
              <span className="nav-counter-pill">{insights.following.length}</span>
            ) : null}
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'followers_all' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('followers_all');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconUsers size={16} />
              </span>
              <span>All Followers</span>
            </div>
            {hasData ? (
              <span className="nav-counter-pill">{insights.followers.length}</span>
            ) : null}
          </button>

          <div className="nav-section-label" style={{ marginTop: '12px' }}>
            Workspace Tools
          </div>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'dms' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('dms');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconMessage size={16} />
              </span>
              <span>DMs &amp; Messages</span>
            </div>
            {dmThreads.length > 0 ? (
              <span className="nav-counter-pill">{dmThreads.length}</span>
            ) : null}
          </button>

          <button
            type="button"
            className="nav-item-btn"
            onClick={() => {
              setShowReviewQueue(true);
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconListChecks size={16} />
              </span>
              <span>Fast Review Queue</span>
            </div>
          </button>

          <button
            type="button"
            className="nav-item-btn"
            onClick={() => {
              setShowTimeMachine(true);
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconClock size={16} />
              </span>
              <span>Time-Machine</span>
            </div>
          </button>

          <button
            type="button"
            className="nav-item-btn"
            onClick={() => {
              setShowSecurityScorecard(true);
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconShield size={16} />
              </span>
              <span>Security Audit</span>
            </div>
          </button>

          <button
            type="button"
            className="nav-item-btn"
            onClick={() => {
              setInspectorInitialHandle('');
              setShowInspectorModal(true);
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconSearch size={16} />
              </span>
              <span>Profile Inspector</span>
            </div>
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('upload');
              setSidebarOpen(false);
            }}
          >
            <div className="nav-item-content">
              <span className="nav-item-icon">
                <IconUpload size={16} />
              </span>
              <span>Import Archive</span>
            </div>
          </button>
        </nav>

        {/* Sidebar Compact Footer */}
        <div className="sidebar-bottom-card">
          <div className="sidebar-local-pill">
            <IconShield size={13} />
            <span>100% Local Processing</span>
          </div>

          {hasData ? (
            <Button
              variant="outline"
              size="sm"
              className="sidebar-session-btn"
              onClick={() => setConfirmAction('reset')}
            >
              <IconRefreshCw size={13} />
              <span>Reset Session</span>
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              className="sidebar-session-btn"
              onClick={loadDemoData}
            >
              <IconPlay size={13} />
              <span>Load Demo Data</span>
            </Button>
          )}

          <div className="sidebar-footer-links">
            <button
              type="button"
              className="sidebar-footer-link"
              onClick={() => setConfirmAction('clear')}
            >
              Clear all my data
            </button>
            <button
              type="button"
              className="sidebar-footer-link"
              onClick={() => setPolicyTab('privacy')}
            >
              Privacy, Terms &amp; Security
            </button>
          </div>
        </div>
      </aside>

      {/* --- Main Workspace Canvas --- */}
      <main className="bento-canvas">
        <header className="bento-topbar">
          <div className="topbar-greeting-wrap">
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
            >
              <IconMenu size={17} />
            </button>

            {onBackToLanding ? (
              <button
                type="button"
                className="topbar-home-btn"
                onClick={onBackToLanding}
                title="Back to Home"
              >
                <IconArrowLeft size={14} />
                <span>Home</span>
              </button>
            ) : null}

            <div className="greeting-text">
              <h2>{topbarTitle}</h2>
              <p>
                {hasData
                  ? `${insights.following.length.toLocaleString()} following • ${insights.followers.length.toLocaleString()} followers • ${insights.notFollowingMeBack.length.toLocaleString()} non-followers`
                  : 'Local-first Instagram audience & DM analytics'}
              </p>
            </div>
          </div>

          <div className="topbar-search-capsule">
            <IconSearch size={14} className="topbar-search-icon" />
            <input
              type="text"
              aria-label="Search accounts by handle or name"
              placeholder="Search anything or @handle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="topbar-actions-wrap">
            {hasData ? (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setShowReviewQueue(true)}
                  title="Fast Unfollow Queue"
                >
                  <IconListChecks size={13} />
                  <span>Fast Review</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleOpenSnapshotPrompt}
                  title="Save Snapshot to Time-Machine"
                >
                  <IconClock size={13} />
                  <span>Snapshot</span>
                </Button>
              </>
            ) : (
              <>
                <Button variant="primary" size="sm" onClick={loadDemoData}>
                  <IconPlay size={13} />
                  <span>Load Sample Demo</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab('upload')}
                >
                  <IconUpload size={13} />
                  <span>Upload</span>
                </Button>
              </>
            )}
          </div>
        </header>

        {/* Workspace View Switcher */}
        {activeTab === 'dms' ? (
          <InstagramChatModal
            isOpen={true}
            isInline={true}
            onClose={() => setActiveTab('overview')}
            threads={dmThreads}
            initialThreadKey={selectedChatThreadKey}
            zipFileRef={zipFileRef}
            handleOverrides={handleOverrides}
            onSaveHandleOverride={saveHandleOverride}
            userHandles={userHandles}
            onSaveUserHandle={saveUserHandle}
            onSaveUserHandles={saveUserHandlesBatch}
            followingList={insights.following}
            followersList={insights.followers}
            closeFriendsList={insights.extraFiles?.close_friends?.items || []}
            blockedList={
              insights.extraFiles?.blocked_profiles?.items ||
              insights.extraFiles?.blocked_accounts?.items ||
              []
            }
            onUploadDMs={(newDMs, newZipRef, partnerHandle) => {
              const merged = mergeThreadsList([...newDMs]);
              setDmThreads((prev) => mergeThreadsList([...prev, ...merged]));
              if (partnerHandle) {
                applyPartnerHandleToThreads(merged, partnerHandle);
              }
              if (newZipRef) setZipFileRef(newZipRef);
              showToast(`Loaded ${merged.length} DM conversation${merged.length === 1 ? '' : 's'}.`);
            }}
          />
        ) : activeTab === 'upload' || (!hasData && dmThreads.length === 0) ? (
          <ImportWorkspace
            loading={loading}
            dmThreadsCount={dmThreads.length}
            importError={importError}
            onDismissError={() => setImportError(null)}
            onImportFiles={handleImportFiles}
            onZipUpload={handleZipUpload}
            onMultiUpload={handleMultiUpload}
            onLoadDemo={loadDemoData}
            onOpenDMs={() => setActiveTab('dms')}
          />
        ) : activeTab === 'overview' ? (
          <AudienceOverview
            hasData={hasData}
            insights={insights}
            whitelist={whitelist}
            whitelistedAccounts={whitelistedAccounts}
            securityData={securityData}
            dmThreads={dmThreads}
            toggleWhitelist={toggleWhitelist}
            onSelectTab={setActiveTab}
            onOpenReviewQueue={() => setShowReviewQueue(true)}
            onOpenTimeMachine={() => setShowTimeMachine(true)}
            onOpenSecurityScorecard={() => setShowSecurityScorecard(true)}
            onOpenEngagementHub={() => setShowEngagementHub(true)}
            onOpenChatThread={(threadKey) => {
              setSelectedChatThreadKey(threadKey);
              setActiveTab('dms');
            }}
            onLoadDemo={loadDemoData}
          />
        ) : (
          <AudienceExplorer
            activeTab={activeTab}
            activeItems={activeItems}
            whitelist={whitelist}
            filterOutWhitelisted={filterOutWhitelisted}
            setFilterOutWhitelisted={setFilterOutWhitelisted}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            toggleWhitelist={toggleWhitelist}
            onCopyAll={copyAllItems}
            onExportCsv={exportCsv}
          />
        )}
      </main>

      {/* --- Modals (Unified DM navigation routes into inline activeTab='dms') --- */}
      <TimeMachineModal
        isOpen={showTimeMachine}
        onClose={() => setShowTimeMachine(false)}
        currentInsights={insights}
        whitelist={whitelist}
        toggleWhitelist={toggleWhitelist}
        onLoadSnapshotIntoStudio={handleLoadSnapshotIntoStudio}
        showToast={showToast}
      />

      <EngagementHubModal
        isOpen={showEngagementHub}
        onClose={() => setShowEngagementHub(false)}
        dmThreads={dmThreads}
        likedAccounts={likedAccounts}
        mutuals={insights.mutuals}
        whitelist={whitelist}
        toggleWhitelist={toggleWhitelist}
        onOpenChat={(threadKey) => {
          setSelectedChatThreadKey(threadKey);
          setShowEngagementHub(false);
          setActiveTab('dms');
        }}
      />

      <SecurityScorecardModal
        isOpen={showSecurityScorecard}
        onClose={() => setShowSecurityScorecard(false)}
        securityData={securityData}
      />

      <FastReviewQueueModal
        isOpen={showReviewQueue}
        onClose={() => setShowReviewQueue(false)}
        accounts={insights.notFollowingMeBack}
        whitelist={whitelist}
        toggleWhitelist={toggleWhitelist}
        showToast={showToast}
      />

      <PublicProfileInspectorModal
        isOpen={showInspectorModal}
        onClose={() => setShowInspectorModal(false)}
        initialUsername={inspectorInitialHandle}
        threads={dmThreads}
        followingList={insights.following}
        followersList={insights.followers}
        closeFriendsList={insights.extraFiles?.close_friends?.items || []}
        blockedList={
          insights.extraFiles?.blocked_profiles?.items ||
          insights.extraFiles?.blocked_accounts?.items ||
          []
        }
        handleOverrides={handleOverrides}
        userHandles={userHandles}
        onSelectThread={(threadKey) => {
          setSelectedChatThreadKey(threadKey);
          setShowInspectorModal(false);
          setActiveTab('dms');
        }}
      />

      <PromptDialog
        isOpen={showSnapshotPrompt}
        onClose={() => setShowSnapshotPrompt(false)}
        onSubmit={handleConfirmSnapshotSave}
        title="Save Time-Machine Snapshot"
        description="Store your current followers and following lists locally in IndexedDB to compare future exports."
        label="Snapshot label"
        defaultValue={snapshotDefaultLabel}
        placeholder="e.g., October 2026 Export"
        confirmLabel="Save Snapshot"
      />

      <ConfirmDialog
        isOpen={confirmAction === 'reset'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title="Reset Current Session?"
        description="This clears the currently loaded Instagram archive from memory so you can import a different export. Your saved Time-Machine snapshots and VIP whitelist will be kept."
        confirmLabel="Reset Session"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={confirmAction === 'clear'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title="Clear All Local Data?"
        description="Delete all data Peeksta has stored in this browser? This clears the loaded archive, saved Time-Machine snapshots, and your VIP whitelist. This action cannot be undone."
        confirmLabel="Delete Everything"
        variant="danger"
      />

      {toastMessage ? (
        <div className="floating-toast" role="status" aria-live="polite">
          <IconCheckCircle size={15} />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      <LegalPolicyModal
        activeTab={policyTab}
        onClose={() => setPolicyTab(null)}
        onSelectTab={setPolicyTab}
      />
    </div>
  );
}

export default App;
