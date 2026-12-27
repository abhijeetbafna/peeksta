// Pure client-side archive and account record parsers for Instagram exports

// Reserved Instagram URL segments that are not usernames
export const IGNORED_ROUTES = new Set([
  'p', 'reel', 'reels', 'explore', 'stories', 'tv', 'direct',
  'accounts', 'developer', 'about', 'legal', 'help', 'privacy',
  'directory', 'terms', 'emails', 'graphql', 'api', 'static', 'tags'
]);

// Exact matchers for Core Lists
export const isFollowersFile = (name) => /^followers?([_-]\d+)?$/i.test(String(name || '').trim());
export const isFollowingFile = (name) => /^following([_-]\d+)?$/i.test(String(name || '').trim());

// Detect Instagram DM thread JSON paths across current & legacy Meta export layouts
export const isDmThreadPath = (filePath) => {
  const norm = String(filePath || '').replace(/\\/g, '/').toLowerCase();
  if (norm.startsWith('__macosx/') || norm.includes('/__macosx/')) return false;
  if (!norm.endsWith('.json')) return false;
  return (
    /(?:^|\/)(inbox|message_requests|filtered_threads|archived_threads|e2ee_cutover|secret_conversations)\//.test(norm) ||
    /(?:^|\/)messages?_\d+\.json$/.test(norm)
  );
};

// Lightweight content check to detect DM thread JSON files regardless of folder/filename
export const isLikelyDmThreadJson = (contentStr) => {
  if (!contentStr || typeof contentStr !== 'string') return false;
  return contentStr.includes('"messages"') && contentStr.includes('"participants"');
};

// Allowed files (filters out unrelated telemetry or media files)
export const isValidArchiveFile = (baseName) => {
  const lower = String(baseName || '').toLowerCase().trim();
  if (isFollowersFile(lower) || isFollowingFile(lower)) return true;

  const allowedPatterns = [
    'close_friends',
    'blocked_profiles',
    'blocked_accounts',
    'hide_story_from',
    'pending_follow_requests',
    'recent_follow_requests',
    'recently_unfollowed_profiles',
    'restricted_profiles',
    'removed_suggestions',
    'following_hashtags',
    'synced_contacts',
    'personal_information',
    'profile_changes',
    'instagram_profile_information',
    'profile_information',
    'two_factor',
    'two_factor_authentication',
    'autofill_information',
    'autofill'
  ];

  return allowedPatterns.some((pattern) => lower.includes(pattern));
};

// Clean and validate username
export const cleanUsername = (str) => {
  if (!str || typeof str !== 'string') return null;
  let val = str.trim().toLowerCase();
  if (val.startsWith('@')) val = val.substring(1);
  val = val.replace(/\/+$/, '');

  if (IGNORED_ROUTES.has(val)) return null;

  // Instagram username pattern
  if (/^[a-z0-9_.-]{1,30}$/.test(val)) {
    return val;
  }
  return null;
};

// Extract username handle from profile link (e.g. instagram.com/example/ or instagram.com/_u/example)
export const extractUsernameFromUrl = (urlStr) => {
  if (!urlStr || typeof urlStr !== 'string') return null;
  try {
    let normalized = urlStr.trim();
    if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
      normalized = 'https://' + normalized;
    }
    const url = new URL(normalized);
    if (!url.hostname.includes('instagram.com')) return null;
    const pathParts = url.pathname.split('/').filter(Boolean);
    if (!pathParts.length) return null;

    if (pathParts[0] === 'explore' || pathParts[0] === 'tags') return null;

    const candidate = pathParts[0] === '_u' ? pathParts[1] : pathParts[0];
    return candidate ? cleanUsername(candidate) : null;
  } catch {
    const m = urlStr.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9_.-]+)/i);
    return m ? cleanUsername(m[1]) : null;
  }
};

// High-precision Instagram accounts parser (extracts actual handles AND profile display names)
export const parseInstagramAccounts = (dataStr) => {
  const accountsMap = new Map(); // username -> displayName
  if (!dataStr || typeof dataStr !== 'string') return [];

  const sanitizedStr = dataStr.replace(/^\uFEFF/, '').trim();

  try {
    const parsed = JSON.parse(sanitizedStr);

    const traverse = (node, inheritedTitle = '') => {
      if (!node) return;

      if (Array.isArray(node)) {
        for (const item of node) {
          if (typeof item === 'string') {
            const u = extractUsernameFromUrl(item) || cleanUsername(item);
            if (u && !accountsMap.has(u)) {
              accountsMap.set(u, inheritedTitle || u);
            }
          } else {
            traverse(item, inheritedTitle);
          }
        }
      } else if (typeof node === 'object') {
        const currentTitle = typeof node.title === 'string' && node.title.trim() ? node.title.trim() : (inheritedTitle || '');
        let handle = null;

        // 1. Core Priority: string_list_data (where the real handle is in href or value)
        if (Array.isArray(node.string_list_data) && node.string_list_data.length > 0) {
          for (const s of node.string_list_data) {
            if (s) {
              if (s.href) {
                const u = extractUsernameFromUrl(s.href);
                if (u) { handle = u; break; }
              }
              if (!handle && typeof s.value === 'string' && s.value.trim()) {
                const u = cleanUsername(s.value);
                if (u) { handle = u; break; }
              }
            }
          }
        }

        // 2. label_values (Meta interactions format)
        if (!handle && Array.isArray(node.label_values)) {
          for (const lv of node.label_values) {
            if (lv && typeof lv.value === 'string' && lv.value.trim()) {
              const u = extractUsernameFromUrl(lv.value) || cleanUsername(lv.value);
              if (u) { handle = u; break; }
            }
          }
        }

        // 3. Explicit direct username keys
        if (!handle) {
          const directKeys = ['username', 'userName', 'user_name'];
          for (const k of directKeys) {
            if (typeof node[k] === 'string' && node[k].trim()) {
              const u = cleanUsername(node[k]);
              if (u) { handle = u; break; }
            }
          }
        }

        // 4. Fallback when Meta places the handle in node.title with timestamp-only string_list_data
        if (!handle && currentTitle && Array.isArray(node.string_list_data) && node.string_list_data.length > 0) {
          const u = cleanUsername(currentTitle);
          if (u) handle = u;
        }

        if (handle) {
          const displayName = currentTitle || handle;
          if (!accountsMap.has(handle) || accountsMap.get(handle) === handle) {
            accountsMap.set(handle, displayName);
          }
          return;
        }

        // Recurse into children
        for (const key of Object.keys(node)) {
          if (key !== 'string_list_data' && key !== 'label_values' && key !== 'media_list_data') {
            traverse(node[key], currentTitle);
          }
        }
      }
    };

    traverse(parsed);
  } catch {
    // JSON parse fallback to regex below
  }

  // Regex fallback: only match valid instagram profile paths
  if (accountsMap.size === 0) {
    const linkRegex = /instagram\.com\/(?:_u\/)?([a-zA-Z0-9_.-]+)/gi;
    let match;
    while ((match = linkRegex.exec(sanitizedStr)) !== null) {
      const u = cleanUsername(match[1]);
      if (u && !accountsMap.has(u)) accountsMap.set(u, u);
    }
  }

  return Array.from(accountsMap.entries()).map(([username, name]) => ({ username, name }));
};

// Parser for following_hashtags.json
export const parseHashtags = (dataStr) => {
  const tags = new Set();
  if (!dataStr || typeof dataStr !== 'string') return [];
  try {
    const parsed = JSON.parse(dataStr.replace(/^\uFEFF/, '').trim());
    const traverse = (node) => {
      if (!node) return;
      if (Array.isArray(node)) {
        for (const item of node) {
          if (typeof item === 'string') {
            tags.add(item.replace(/^#/, '').toLowerCase().trim());
          } else {
            traverse(item);
          }
        }
      } else if (typeof node === 'object') {
        if (Array.isArray(node.string_list_data)) {
          for (const s of node.string_list_data) {
            if (s?.value && typeof s.value === 'string' && s.value.trim()) {
              tags.add(s.value.replace(/^#/, '').toLowerCase().trim());
            } else if (s?.href && typeof s.href === 'string') {
              const m = s.href.match(/explore\/tags\/([^/?#]+)/i);
              if (m) tags.add(m[1].toLowerCase().trim());
            }
          }
        }
        if (typeof node.value === 'string' && node.value.trim() && !node.value.includes('/')) {
          tags.add(node.value.replace(/^#/, '').toLowerCase().trim());
        }
        for (const key of Object.keys(node)) {
          if (key !== 'string_list_data') traverse(node[key]);
        }
      }
    };
    traverse(parsed);
  } catch (err) {
    console.warn('Failed to parse hashtags JSON:', err);
  }
  return Array.from(tags);
};

// Parser for synced_contacts.json (contact cards with Name and Phone/Email)
export const parseSyncedContacts = (dataStr) => {
  const contacts = [];
  try {
    const parsed = typeof dataStr === 'string' ? JSON.parse(dataStr.replace(/^\uFEFF/, '').trim()) : dataStr;
    const traverse = (node) => {
      if (!node) return;
      if (Array.isArray(node)) {
        for (const item of node) {
          if (item && typeof item === 'object') {
            const firstName = (item.first_name || '').trim();
            const lastName = (item.last_name || '').trim();
            let fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
            if (!fullName) {
              fullName = (item.name || item.contact_name || item.display_name || item.title || '').trim();
            }

            let contactInfo = (
              item.contact_point ||
              item.contact_value ||
              item.phone_number ||
              item.phone ||
              item.email ||
              item.contact ||
              ''
            );

            if (typeof contactInfo === 'object') {
              contactInfo = contactInfo.value || contactInfo.phone_number || contactInfo.email || '';
            }

            if (!contactInfo && Array.isArray(item.string_list_data) && item.string_list_data[0]) {
              contactInfo = item.string_list_data[0].value || item.string_list_data[0].href || '';
            }

            if (!contactInfo && typeof item.value === 'string' && item.value !== fullName) {
              contactInfo = item.value;
            }

            if (fullName || contactInfo) {
              contacts.push({
                name: fullName || 'Unnamed Contact',
                contactInfo: String(contactInfo).trim() || 'No phone/email'
              });
            } else {
              traverse(item);
            }
          }
        }
      } else if (typeof node === 'object') {
        for (const k of Object.keys(node)) {
          traverse(node[k]);
        }
      }
    };
    traverse(parsed);
  } catch (err) {
    console.error('Failed to parse synced contacts:', err);
  }
  return contacts;
};

// Parser for structured account/system info (personal_information, profile_changes, two_factor, autofill)
export const parseInfoRecords = (dataStr) => {
  const records = [];
  try {
    const parsed = typeof dataStr === 'string' ? JSON.parse(dataStr.replace(/^\uFEFF/, '').trim()) : dataStr;

    const extractItems = (node, parentLabel = '') => {
      if (!node) return;

      // 1. Meta's string_map_data format (used in personal_information, autofill, etc.)
      if (node.string_map_data && typeof node.string_map_data === 'object') {
        Object.entries(node.string_map_data).forEach(([key, valObj]) => {
          const val = valObj?.value || valObj?.href || (typeof valObj === 'string' ? valObj : '');
          if (val) {
            records.push({
              label: key,
              value: String(val),
              date: valObj?.timestamp ? new Date(valObj.timestamp * 1000).toLocaleDateString() : null
            });
          }
        });
        return;
      }

      // 2. Meta's string_list_data with title (used in profile_changes, two_factor, etc.)
      if (Array.isArray(node.string_list_data) && node.string_list_data.length > 0) {
        const title = (node.title || parentLabel || 'Entry').trim();
        for (const item of node.string_list_data) {
          const val = (item?.value || item?.href || '').trim();
          if (val) {
            records.push({
              label: title,
              value: val,
              date: item.timestamp ? new Date(item.timestamp * 1000).toLocaleDateString() : null
            });
          }
        }
        return;
      }

      if (Array.isArray(node)) {
        node.forEach((item) => extractItems(item, parentLabel));
      } else if (typeof node === 'object') {
        Object.entries(node).forEach(([k, v]) => {
          if (k === 'string_map_data' || k === 'string_list_data' || k === 'media_list_data') return;
          if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
            if (v !== '' && !k.toLowerCase().includes('hash') && k !== 'href') {
              const cleanKey = k.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
              records.push({
                label: cleanKey,
                value: String(v),
                date: null
              });
            }
          } else {
            extractItems(v, k);
          }
        });
      }
    };

    extractItems(parsed);
  } catch (err) {
    console.error('Error parsing info records:', err);
  }
  return records;
};
