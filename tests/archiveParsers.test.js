import { describe, it, expect } from 'vitest';
import {
  IGNORED_ROUTES,
  isFollowersFile,
  isFollowingFile,
  isValidArchiveFile,
  isDmThreadPath,
  isLikelyDmThreadJson,
  cleanUsername,
  extractUsernameFromUrl,
  parseInstagramAccounts,
  parseHashtags,
  parseSyncedContacts,
  parseInfoRecords
} from '../src/utils/archiveParsers';

describe('archiveParsers', () => {
  describe('cleanUsername', () => {
    it.each([
      ['@Alice_99/', 'alice_99'],
      ['  Bob.Smith  ', 'bob.smith'],
      ['user-1', 'user-1'],
      ['@a', 'a'],
      ['a'.repeat(30), 'a'.repeat(30)]
    ])('normalizes valid username %j -> %j', (input, expected) => {
      expect(cleanUsername(input)).toBe(expected);
    });

    it.each([
      ['', null],
      [null, null],
      [undefined, null],
      [123, null],
      ['explore', null],
      ['reels', null],
      ['p', null],
      ['@tags/', null],
      ['a'.repeat(31), null],
      ['bad user', null],
      ['user/extra', null]
    ])('rejects invalid or reserved route %j -> %j', (input, expected) => {
      expect(cleanUsername(input)).toBe(expected);
    });

    it('contains standard reserved Instagram segments in IGNORED_ROUTES', () => {
      expect(IGNORED_ROUTES.has('explore')).toBe(true);
      expect(IGNORED_ROUTES.has('reel')).toBe(true);
      expect(IGNORED_ROUTES.has('accounts')).toBe(true);
    });
  });

  describe('extractUsernameFromUrl', () => {
    it.each([
      ['https://www.instagram.com/alice_dev/', 'alice_dev'],
      ['https://instagram.com/_u/bob.smith?igsh=123', 'bob.smith'],
      ['instagram.com/charlie/', 'charlie'],
      ['http://instagram.com/_u/diana_k/', 'diana_k']
    ])('extracts handle from %j -> %j', (url, expected) => {
      expect(extractUsernameFromUrl(url)).toBe(expected);
    });

    it.each([
      ['https://www.instagram.com/explore/tags/design/', null],
      ['https://www.instagram.com/p/CxYz123/', null],
      ['https://www.instagram.com/reel/AbCd123/', null],
      ['https://example.com/alice', null],
      ['https://www.instagram.com/', null],
      ['', null],
      [null, null]
    ])('returns null for non-profile or non-instagram URL %j', (url, expected) => {
      expect(extractUsernameFromUrl(url)).toBe(expected);
    });
  });

  describe('file matchers', () => {
    it.each([
      ['followers', true],
      ['follower', true],
      ['followers_1', true],
      ['followers_12', true],
      ['  followers_2  ', true],
      ['following', false],
      ['followers_hashtags', false]
    ])('isFollowersFile(%j) === %s', (name, expected) => {
      expect(isFollowersFile(name)).toBe(expected);
    });

    it.each([
      ['following', true],
      ['following_1', true],
      ['following_99', true],
      ['  following_2 ', true],
      ['followers_1', false],
      ['following_hashtags', false]
    ])('isFollowingFile(%j) === %s', (name, expected) => {
      expect(isFollowingFile(name)).toBe(expected);
    });

    it.each([
      ['followers_1', true],
      ['following', true],
      ['close_friends', true],
      ['blocked_profiles', true],
      ['following_hashtags', true],
      ['synced_contacts', true],
      ['personal_information', true],
      ['two_factor_authentication', true],
      ['autofill_information', true],
      ['ads_and_topics_viewed', false],
      ['random_media_manifest', false]
    ])('isValidArchiveFile(%j) === %s', (name, expected) => {
      expect(isValidArchiveFile(name)).toBe(expected);
    });
  });

  describe('parseInstagramAccounts', () => {
    it('parses Meta string_list_data, title, label_values, direct username keys, and BOM', () => {
      const payload =
        '\uFEFF' +
        JSON.stringify({
          relationships_following: [
            {
              title: 'Alice Johnson',
              string_list_data: [{ href: 'https://www.instagram.com/_u/alice_j', timestamp: 1700000000 }]
            },
            {
              title: '',
              string_list_data: [{ value: '@bob_builder' }]
            }
          ],
          extra_list: [
            { label_values: [{ value: 'https://instagram.com/carol_design' }] },
            { username: 'dave_k', title: 'Dave K' }
          ]
        });

      const accounts = parseInstagramAccounts(payload);
      expect(accounts).toEqual([
        { username: 'alice_j', name: 'Alice Johnson' },
        { username: 'bob_builder', name: 'bob_builder' },
        { username: 'carol_design', name: 'carol_design' },
        { username: 'dave_k', name: 'Dave K' }
      ]);
    });

    it('falls back to regex extraction for malformed JSON without matching reserved routes', () => {
      const malformed =
        'broken json https://instagram.com/_u/valid_user1 https://instagram.com/explore/tags/art https://instagram.com/valid_user2/';
      const accounts = parseInstagramAccounts(malformed);
      expect(accounts).toEqual([
        { username: 'valid_user1', name: 'valid_user1' },
        { username: 'valid_user2', name: 'valid_user2' }
      ]);
    });

    it('returns empty array for empty or non-string input', () => {
      expect(parseInstagramAccounts('')).toEqual([]);
      expect(parseInstagramAccounts(null)).toEqual([]);
    });
  });

  describe('parseHashtags', () => {
    it('extracts hashtags from string_list_data values, hrefs, and string arrays', () => {
      const json = JSON.stringify({
        relationships_following_hashtags: [
          { string_list_data: [{ value: '#Photography', href: 'https://instagram.com/explore/tags/photography/' }] },
          { string_list_data: [{ href: 'https://instagram.com/explore/tags/Minimalism?ref=1' }] },
          '#Architecture',
          'photography'
        ]
      });

      expect(parseHashtags(json)).toEqual(['photography', 'minimalism', 'architecture']);
    });

    it('returns empty array on invalid input', () => {
      expect(parseHashtags(null)).toEqual([]);
      expect(parseHashtags('{invalid')).toEqual([]);
    });
  });

  describe('parseSyncedContacts', () => {
    it('extracts contact names and phone/email details across Meta contact formats', () => {
      const json = JSON.stringify({
        contacts_contact_info: [
          { first_name: 'Alex', last_name: 'Perez', contact_point: '+1 555-0192' },
          { name: 'Sarah Adams', email: 'sarah@example.com' },
          { title: 'David Kim', string_list_data: [{ value: '+1 555-0843' }] },
          { phone_number: '+1 555-9999' }
        ]
      });

      expect(parseSyncedContacts(json)).toEqual([
        { name: 'Alex Perez', contactInfo: '+1 555-0192' },
        { name: 'Sarah Adams', contactInfo: 'sarah@example.com' },
        { name: 'David Kim', contactInfo: '+1 555-0843' },
        { name: 'Unnamed Contact', contactInfo: '+1 555-9999' }
      ]);
    });
  });

  describe('parseInfoRecords', () => {
    it('parses string_map_data, string_list_data, and flat fields while omitting hashes', () => {
      const json = JSON.stringify({
        profile_user: [
          {
            string_map_data: {
              Username: { value: 'alex_dev', timestamp: 1700000000 },
              Email: { value: 'alex@example.com' }
            }
          }
        ],
        profile_changes: [
          {
            title: 'Username Changed',
            string_list_data: [{ value: 'alex_old -> alex_dev', timestamp: 1700000000 }]
          }
        ],
        two_factor_enabled: true,
        password_hash: 'secret_hash_ignored',
        href: 'https://ignored.example.com'
      });

      const records = parseInfoRecords(json);
      expect(records.some((r) => r.label === 'Username' && r.value === 'alex_dev' && r.date)).toBe(true);
      expect(records.some((r) => r.label === 'Email' && r.value === 'alex@example.com')).toBe(true);
      expect(records.some((r) => r.label === 'Username Changed' && r.value === 'alex_old -> alex_dev')).toBe(true);
      expect(records.some((r) => r.label === 'Two Factor Enabled' && r.value === 'true')).toBe(true);
      expect(records.some((r) => r.label.toLowerCase().includes('hash'))).toBe(false);
      expect(records.some((r) => r.value === 'https://ignored.example.com')).toBe(false);
    });
  });

  describe('extended Instagram export matchers and DM detection', () => {
    it('accepts hyphenated followers-1 / following-1 and rejects unrelated names', () => {
      expect(isFollowersFile('followers-1')).toBe(true);
      expect(isFollowingFile('following-2')).toBe(true);
      expect(isValidArchiveFile('followers-1')).toBe(true);
      expect(isValidArchiveFile('following-1')).toBe(true);
    });

    it('detects DM thread paths across inbox, message_requests, filtered_threads, archived_threads, and e2ee_cutover', () => {
      expect(isDmThreadPath('your_instagram_activity/messages/inbox/alice_123/message_1.json')).toBe(true);
      expect(isDmThreadPath('your_instagram_activity/messages/message_requests/bob_456/message_1.json')).toBe(true);
      expect(isDmThreadPath('your_instagram_activity/messages/filtered_threads/carol_789/message_2.json')).toBe(true);
      expect(isDmThreadPath('your_instagram_activity/messages/archived_threads/dave_111/message_1.json')).toBe(true);
      expect(isDmThreadPath('messages/e2ee_cutover/eve_222/message_1.json')).toBe(true);
      expect(isDmThreadPath('__MACOSX/messages/inbox/alice/message_1.json')).toBe(false);
      expect(isDmThreadPath('connections/followers_and_following/followers_1.json')).toBe(false);
    });

    it('detects DM JSON payloads by content shape', () => {
      expect(isLikelyDmThreadJson('{"participants":[{"name":"A"}],"messages":[]}')).toBe(true);
      expect(isLikelyDmThreadJson('[{"string_list_data":[]}]')).toBe(false);
    });

    it('parses accounts where username lives in title with timestamp-only string_list_data', () => {
      const json = JSON.stringify({
        relationships_following: [
          { title: 'meta_user_2026', string_list_data: [{ timestamp: 1735000000 }] }
        ]
      });
      expect(parseInstagramAccounts(json)).toEqual([
        { username: 'meta_user_2026', name: 'meta_user_2026' }
      ]);
    });
  });
});
