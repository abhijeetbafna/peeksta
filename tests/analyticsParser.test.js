import { describe, it, expect } from 'vitest';
import {
  fixInstagramEncoding,
  parseMessageThread,
  mergeThreadsList,
  isReelMessage,
  computeThreadAnalytics,
  parseLikedPosts,
  computeSecurityHealth
} from '../src/analyticsParser';
import { ANALYTICS_BADGE_ICONS, SECURITY_GRADE_STYLES } from '../src/theme/theme';

describe('analyticsParser', () => {
  describe('fixInstagramEncoding', () => {
    it('decodes double-encoded UTF-8 mojibake strings from Meta exports', () => {
      const latin1Mojibake = 'Caf\u00c3\u00a9 \u00f0\u009f\u0098\u0082';
      expect(fixInstagramEncoding(latin1Mojibake)).toBe('Café 😂');
    });

    it('handles empty, null, and plain ASCII strings safely', () => {
      expect(fixInstagramEncoding('')).toBe('');
      expect(fixInstagramEncoding(null)).toBe('');
      expect(fixInstagramEncoding('Hello Peeksta')).toBe('Hello Peeksta');
    });
  });

  describe('isReelMessage', () => {
    it.each([
      [{ share: { link: 'https://www.instagram.com/reel/abc/' } }, true],
      [{ type: 'Share', content: '' }, true],
      [{ content: 'Check out https://instagram.com/reels/123/' }, true],
      [{ content: 'https://www.instagram.com/p/xyz/' }, true],
      [{ content: 'Alice shared a reel' }, true],
      [{ content: 'Just a regular text message' }, false],
      [null, false]
    ])('detects reel/share messages accurately (%#)', (msg, expected) => {
      expect(isReelMessage(msg)).toBe(expected);
    });
  });

  describe('parseMessageThread & mergeThreadsList', () => {
    it('parses participants, media, reactions, shares, and edit history', () => {
      const rawJson = JSON.stringify({
        participants: [{ name: 'Alex Perez' }, { name: 'You' }],
        title: 'Alex Perez',
        messages: [
          {
            sender_name: 'Alex Perez',
            timestamp_ms: 1700000000000,
            content: 'Hello there!',
            reactions: [{ reaction: '❤️', actor: 'You' }],
            photos: [{ uri: 'messages/inbox/alex_123/photos/1.jpg', creation_timestamp: 1700000000 }],
            is_edited: true,
            edits: [{ content: 'Helo there!' }]
          },
          {
            sender_name: 'You',
            timestamp_ms: 1700000060000,
            content: 'Check this reel',
            share: { link: 'https://www.instagram.com/reel/xyz/', share_text: 'Cool reel' },
            audio_files: [{ uri: 'messages/inbox/alex_123/audio/voice.mp4' }]
          }
        ]
      });

      const thread = parseMessageThread(rawJson, 'your_instagram_activity/messages/inbox/alex_123/message_1.json');
      expect(thread).not.toBeNull();
      expect(thread.threadKey).toBe('alex_123');
      expect(thread.title).toBe('Alex Perez');
      expect(thread.messageCount).toBe(2);
      expect(thread.photosCount).toBe(1);
      expect(thread.audioCount).toBe(1);
      expect(thread.reactionsCount).toBe(1);
      expect(thread.reelsCount).toBe(1);
      expect(thread.messages[0].isEdited).toBe(true);
      expect(thread.messages[0].edits).toEqual(['Helo there!']);
    });

    it('returns null for malformed JSON', () => {
      expect(parseMessageThread('{bad-json', 'inbox/x/message_1.json')).toBeNull();
    });

    it('merges split message_1 / message_2 thread files, deduplicates, and sorts chronologically', () => {
      const part1 = parseMessageThread(
        JSON.stringify({
          title: 'Sarah',
          participants: [{ name: 'Sarah' }, { name: 'You' }],
          messages: [
            { sender_name: 'You', timestamp_ms: 2000, content: 'Second' },
            { sender_name: 'Sarah', timestamp_ms: 1000, content: 'First' }
          ]
        }),
        'inbox/sarah_1/message_1.json'
      );

      const part2 = parseMessageThread(
        JSON.stringify({
          title: 'Sarah',
          participants: [{ name: 'Sarah' }, { name: 'You' }],
          messages: [
            { sender_name: 'Sarah', timestamp_ms: 1000, content: 'First' },
            { sender_name: 'Sarah', timestamp_ms: 3000, content: 'Third', photos: [{ uri: 'p.jpg' }] }
          ]
        }),
        'inbox/sarah_1/message_2.json'
      );

      const other = parseMessageThread(
        JSON.stringify({
          title: 'Small Chat',
          messages: [{ sender_name: 'Small', timestamp_ms: 5000, content: 'Hi' }]
        }),
        'inbox/small_2/message_1.json'
      );

      const merged = mergeThreadsList([other, part1, part2]);
      expect(merged).toHaveLength(2);
      expect(merged[0].threadKey).toBe('sarah_1');
      expect(merged[0].messageCount).toBe(3);
      expect(merged[0].photosCount).toBe(1);
      expect(merged[0].messages.map((m) => m.content)).toEqual(['First', 'Second', 'Third']);
    });
  });

  describe('computeThreadAnalytics', () => {
    it('returns null for empty or invalid threads', () => {
      expect(computeThreadAnalytics(null)).toBeNull();
      expect(computeThreadAnalytics({ messages: [] })).toBeNull();
    });

    it('computes ratios, response speeds, streaks, and only valid ANALYTICS_BADGE_ICONS keys', () => {
      const base = new Date('2025-05-01T01:30:00Z').getTime();
      const day = 86400000;
      const messages = [];

      // Create a 5-day streak with fast replies, reels, audio, and long messages
      for (let d = 0; d < 5; d++) {
        const t1 = base + d * day;
        const t2 = t1 + 60_000; // 1 minute reply
        messages.push({
          id: `m_${d}_a`,
          sender: 'Alex',
          timestamp: t1,
          content: 'Hey! This is a thoughtful long message about design architecture haha 😂?',
          share: { link: 'https://instagram.com/reel/1/' },
          audioFiles: d < 3 ? [{ uri: `a_${d}.mp4` }] : [],
          reactions: [{ reaction: '❤️', actor: 'You' }]
        });
        messages.push({
          id: `m_${d}_b`,
          sender: 'You',
          timestamp: t2,
          content: 'Totally agree with your thoughtful perspective on minimalist typography design!',
          reactions: []
        });
      }

      const analytics = computeThreadAnalytics({ title: 'Alex', messages }, 'You');
      expect(analytics).not.toBeNull();
      expect(analytics.totalMsgs).toBe(10);
      expect(analytics.meName).toBe('You');
      expect(analytics.partnerName).toBe('Alex');
      expect(analytics.meCount).toBe(5);
      expect(analytics.partnerCount).toBe(5);
      expect(analytics.mePct).toBe(50);
      expect(analytics.partnerPct).toBe(50);
      expect(analytics.avgResponseTimeMe).toBe('1m 0s');
      expect(analytics.maxStreakDays).toBe(5);
      expect(analytics.uniqueActiveDays).toBe(5);
      expect(analytics.reelsPartner).toBe(5);
      expect(analytics.audioPartner).toBe(3);
      expect(analytics.laughterPartner).toBe(5);
      expect(analytics.questionsPartner).toBe(5);
      expect(analytics.badges.length).toBeGreaterThan(0);

      const allowedIconKeys = new Set(Object.values(ANALYTICS_BADGE_ICONS));
      for (const badge of analytics.badges) {
        expect(allowedIconKeys.has(badge.icon), `Unexpected badge icon: ${badge.icon}`).toBe(true);
        expect(badge.icon).not.toContain('✨');
        expect(badge.title).not.toContain('✨');
      }
    });

    it('computes extended cadence, response buckets, time-of-day, length mix, content mix, and top domains', () => {
      const base = new Date('2026-07-01T10:00:00Z').getTime();
      const thread = {
        threadKey: 'ext_1',
        title: 'Jordan Lee',
        participants: ['Jordan Lee', 'Alex'],
        messages: [
          { id: '1', sender: 'Jordan Lee', timestamp: base, content: 'Hi there!', photos: [], videos: [], audioFiles: [], reactions: [{ actor: 'Alex', reaction: '❤️' }] },
          { id: '2', sender: 'Alex', timestamp: base + 30_000, content: 'Check out https://www.instagram.com/reel/abc/', share: { link: 'https://www.instagram.com/reel/abc/' }, photos: [], videos: [], audioFiles: [] },
          { id: '3', sender: 'Alex', timestamp: base + 90_000, content: 'And this one https://dribbble.com/shots/1234', photos: [], videos: [], audioFiles: [] },
          { id: '4', sender: 'Jordan Lee', timestamp: base + 3 * 86400_000, content: 'Longer reply explaining every single detail about the upcoming weekend hiking trip', photos: [{ uri: 'p1.jpg' }], videos: [], audioFiles: [] }
        ]
      };
      const analytics = computeThreadAnalytics(thread, 'Alex');
      expect(analytics.chatSpanDays).toBe(4);
      expect(analytics.avgMsgsPerActiveDay).toBe(2);
      expect(analytics.longestBurst).toEqual({ count: 2, sender: 'Alex' });
      expect(analytics.longestGap.days).toBeGreaterThanOrEqual(2.9);
      expect(analytics.responseBucketsMe).toEqual([1, 0, 0, 0]);
      expect(analytics.contentMix.photos).toBe(1);
      expect(analytics.contentMix.reactions).toBe(1);
      expect(analytics.topDomains.some(([d]) => d === 'instagram.com')).toBe(true);
      expect(analytics.topDomains.some(([d]) => d === 'dribbble.com')).toBe(true);
      expect(analytics.lengthBuckets.reduce((s, b) => s + b.count, 0)).toBe(4);
      expect(analytics.timeOfDayBuckets.reduce((s, b) => s + b.count, 0)).toBe(4);
    });
  });

  describe('parseLikedPosts', () => {
    it('aggregates liked accounts sorted by descending count', () => {
      const json = JSON.stringify({
        likes_media_likes: [
          { title: 'natgeo' },
          { title: 'NatGeo' },
          { string_list_data: [{ href: 'https://www.instagram.com/nasa/' }] },
          { title: 'natgeo' }
        ]
      });

      expect(parseLikedPosts(json)).toEqual([
        { username: 'natgeo', count: 3 },
        { username: 'nasa', count: 1 }
      ]);
    });

    it('returns empty array on invalid JSON', () => {
      expect(parseLikedPosts('not json')).toEqual([]);
    });
  });

  describe('computeSecurityHealth', () => {
    it('awards high score & valid CSS token styles when 2FA and audit trail are present', () => {
      const health = computeSecurityHealth({
        two_factor_authentication: { type: 'info', items: [{ label: '2FA', value: 'On' }] },
        profile_changes: { type: 'info', items: [{ label: 'Change', value: 'Bio' }] }
      });

      expect(health.score).toBe(85);
      expect(health.grade).toBe('A');
      expect(health.gradeStyle).toEqual(SECURITY_GRADE_STYLES.A);
      expect(health.gradeColor).toMatch(/^var\(--status-/);
      expect(health.gradeColor).not.toContain('--accent-emerald');
      expect(health.gradeColor).not.toContain('--accent-rose');
    });

    it('penalizes missing 2FA and synced contacts and provides recommendations', () => {
      const health = computeSecurityHealth({
        synced_contacts: { type: 'contacts', items: [{ name: 'A', contactInfo: '123' }] }
      });

      expect(health.score).toBe(50);
      expect(health.grade).toBe('C');
      expect(health.gradeColor).toBe('var(--status-danger)');
      expect(health.gradeColor).not.toContain('--accent-rose');
      expect(health.recommendations.length).toBeGreaterThanOrEqual(2);
    });
  });
});
