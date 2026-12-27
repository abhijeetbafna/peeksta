import { describe, it, expect } from 'vitest';
import { buildRichChatHtml } from '../src/utils/chatExport';

describe('buildRichChatHtml', () => {
  it('renders WYSIWYG bubbles, date dividers, avatars, embedded photos, video pills, clickable reel/inline links, and emoji reactions', async () => {
    const sampleThread = {
      threadKey: 'thread_1',
      title: 'Jordan Lee',
      participants: ['Jordan Lee', 'Alex'],
      messageCount: 3,
      messages: [
        {
          id: 'm1',
          sender: 'Jordan Lee',
          formattedDate: 'Dec 26, 2026',
          formattedTime: '09:05 PM',
          content: 'Check this link https://example.com/guide 😄',
          photos: [{ uri: 'photos/pic.jpg' }],
          videos: [{ uri: 'videos/clip.mp4' }],
          share: { link: 'https://www.instagram.com/reel/abc123/', shareText: 'Fun reel' },
          reactions: [{ reaction: '❤️', actor: 'Alex' }]
        },
        {
          id: 'm2',
          sender: 'Alex',
          formattedDate: 'Dec 26, 2026',
          formattedTime: '09:06 PM',
          content: 'Loved it <script>alert(1)</script>',
          audioFiles: [{ uri: 'audio/note.mp4' }]
        }
      ]
    };

    const html = await buildRichChatHtml({
      activeThread: sampleThread,
      mySenderName: 'Alex',
      theme: 'dark',
      mediaUrls: { 'photos/pic.jpg': 'data:image/png;base64,iVBORw0KGgo=' },
      userHandles: { 'jordan lee': 'jordan.lee' },
      isPdf: true
    });

    expect(html).toContain('print-color-adjust: exact');
    expect(html).toContain('@jordan.lee');
    expect(html).toContain('dm-date-divider');
    expect(html).toContain('Dec 26, 2026');
    expect(html).toContain('dm-bubble is-other');
    expect(html).toContain('dm-bubble is-owner');
    expect(html).toContain('dm-avatar');
    expect(html).toContain('data:image/png;base64,iVBORw0KGgo=');
    expect(html).toContain('clip.mp4');
    expect(html).toContain('https://www.instagram.com/reel/abc123/');
    expect(html).toContain('View on Instagram');
    expect(html).toContain('href="https://example.com/guide"');
    expect(html).toContain('😄');
    expect(html).toContain('❤️');
    expect(html).toContain('dm-audio-card');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
