import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import FastReviewQueueModal from '../src/FastReviewQueueModal.jsx';
import EngagementHubModal from '../src/EngagementHubModal.jsx';
import TimeMachineModal from '../src/TimeMachineModal.jsx';
import SecurityScorecardModal from '../src/SecurityScorecardModal.jsx';
import PublicProfileInspectorModal from '../src/PublicProfileInspectorModal.jsx';
import CompareChatsModal from '../src/CompareChatsModal.jsx';
import ChatRecapModal from '../src/ChatRecapModal.jsx';
import * as snapshotStorage from '../src/snapshotStorage';
import { computeThreadAnalytics, computeSecurityHealth } from '../src/analyticsParser';
import { CHAT_RECAP_THEMES } from '../src/theme/theme';

vi.mock('../src/snapshotStorage', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getSnapshots: vi.fn(),
    deleteSnapshot: vi.fn(),
    saveSnapshot: vi.fn()
  };
});

const SAMPLE_THREADS = [
  {
    threadKey: 'alex_1',
    title: 'Alex Perez',
    participants: ['alexperez', 'You'],
    messageCount: 4,
    latestDate: 'Oct 1, 2026',
    messages: [
      { id: '1', sender: 'Alex Perez', timestamp: 1700000000000, content: 'Hey there haha!' },
      { id: '2', sender: 'You', timestamp: 1700000060000, content: 'Hello Alex!' },
      { id: '3', sender: 'Alex Perez', timestamp: 1700086400000, content: 'Check this out?' },
      { id: '4', sender: 'You', timestamp: 1700086460000, content: 'Looks awesome!' }
    ]
  },
  {
    threadKey: 'sarah_2',
    title: 'Sarah Adams',
    participants: ['sarah_adams', 'You'],
    messageCount: 2,
    latestDate: 'Sep 28, 2026',
    messages: [
      { id: 's1', sender: 'Sarah Adams', timestamp: 1700000000000, content: 'Coffee tomorrow?' },
      { id: 's2', sender: 'You', timestamp: 1700000300000, content: 'Yes, 10 AM!' }
    ]
  }
];

describe('Feature Modals Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('FastReviewQueueModal', () => {
    it('supports keyboard shortcuts J, K, S, U, and Escape dismissal', () => {
      const toggleWhitelist = vi.fn();
      const showToast = vi.fn();
      const onClose = vi.fn();
      const accounts = [
        { username: 'natgeo', name: 'National Geographic' },
        { username: 'nasa', name: 'NASA' }
      ];

      render(
        <FastReviewQueueModal
          isOpen={true}
          onClose={onClose}
          accounts={accounts}
          whitelist={new Set()}
          toggleWhitelist={toggleWhitelist}
          showToast={showToast}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByText('@natgeo')).toBeInTheDocument();
      expect(within(dialog).getByText('1 of 2')).toBeInTheDocument();

      // J advances to next account
      fireEvent.keyDown(window, { key: 'j' });
      expect(within(dialog).getByText('@nasa')).toBeInTheDocument();
      expect(within(dialog).getByText('2 of 2')).toBeInTheDocument();

      // K goes back to previous account
      fireEvent.keyDown(window, { key: 'k' });
      expect(within(dialog).getByText('@natgeo')).toBeInTheDocument();

      // S toggles VIP whitelist for current account
      fireEvent.keyDown(window, { key: 's' });
      expect(toggleWhitelist).toHaveBeenCalledWith('natgeo');

      // U marks reviewed and advances
      fireEvent.keyDown(window, { key: 'u' });
      expect(showToast).toHaveBeenCalledWith('Marked @natgeo as reviewed');
      expect(within(dialog).getByText('@nasa')).toBeInTheDocument();
      expect(within(dialog).getByText(/Progress: 1 of 2 reviewed/i)).toBeInTheDocument();

      // Escape closes Radix dialog
      fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' });
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe('EngagementHubModal', () => {
    it('switches Radix Tabs across Top DMs, Most Liked, and Silent Mutuals and opens chat', () => {
      const onOpenChat = vi.fn();
      const onClose = vi.fn();

      render(
        <EngagementHubModal
          isOpen={true}
          onClose={onClose}
          dmThreads={SAMPLE_THREADS}
          likedAccounts={[{ username: 'wired', count: 42 }]}
          mutuals={[
            { username: 'alexperez', name: 'Alex Perez' },
            { username: 'david_kim', name: 'David Kim' }
          ]}
          whitelist={new Set()}
          toggleWhitelist={() => {}}
          onOpenChat={onOpenChat}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('tablist')).toBeInTheDocument();
      expect(within(dialog).getByText('Alex Perez')).toBeInTheDocument();

      // Switch to Most Liked tab (Radix Tabs responds to pointer/mouse + keyboard)
      const likedTab = within(dialog).getByRole('tab', { name: /Most Liked/i });
      fireEvent.mouseDown(likedTab);
      fireEvent.click(likedTab);
      expect(within(dialog).getByText('@wired')).toBeInTheDocument();
      expect(within(dialog).getByText(/42 posts liked by you/i)).toBeInTheDocument();

      // Switch to Silent Mutuals tab (david_kim is not in SAMPLE_THREADS)
      const silentTab = within(dialog).getByRole('tab', { name: /Silent Mutuals/i });
      fireEvent.mouseDown(silentTab);
      fireEvent.click(silentTab);
      expect(within(dialog).getByText('@david_kim')).toBeInTheDocument();
      expect(within(dialog).queryByText('@alexperez')).not.toBeInTheDocument();

      // Back to Top DMs and click View Chat
      const dmsTab = within(dialog).getByRole('tab', { name: /Top DMs/i });
      fireEvent.mouseDown(dmsTab);
      fireEvent.click(dmsTab);
      const viewChatButtons = within(dialog).getAllByRole('button', { name: /View Chat/i });
      fireEvent.click(viewChatButtons[0]);
      expect(onClose).toHaveBeenCalled();
      expect(onOpenChat).toHaveBeenCalledWith('alex_1');
    });
  });

  describe('TimeMachineModal', () => {
    it('loads snapshots, computes diff across Radix Tabs, and confirms snapshot deletion via ConfirmDialog', async () => {
      const snapEarly = {
        id: 'snap_1',
        label: 'January Snapshot',
        createdAt: '2026-01-15T10:00:00.000Z',
        followersCount: 2,
        followingCount: 2,
        followers: [{ username: 'alice', name: 'Alice' }, { username: 'bob', name: 'Bob' }],
        following: [{ username: 'alice', name: 'Alice' }, { username: 'carol', name: 'Carol' }]
      };
      const snapLate = {
        id: 'snap_2',
        label: 'March Snapshot',
        createdAt: '2026-03-15T10:00:00.000Z',
        followersCount: 2,
        followingCount: 2,
        followers: [{ username: 'alice', name: 'Alice' }, { username: 'dave', name: 'Dave' }],
        following: [{ username: 'alice', name: 'Alice' }, { username: 'carol', name: 'Carol' }]
      };

      snapshotStorage.getSnapshots.mockResolvedValue([snapLate, snapEarly]);
      snapshotStorage.deleteSnapshot.mockResolvedValue(true);

      const showToast = vi.fn();

      render(
        <TimeMachineModal
          isOpen={true}
          onClose={() => {}}
          currentInsights={{ followers: snapLate.followers, following: snapLate.following }}
          whitelist={new Set()}
          toggleWhitelist={() => {}}
          showToast={showToast}
        />
      );

      // Diff shows lost follower @bob
      expect(await screen.findByText('@bob')).toBeInTheDocument();

      // Switch to Snapshot Vault tab
      const historyTab = screen.getByRole('tab', { name: /Snapshot Vault \(2\)/i });
      fireEvent.mouseDown(historyTab);
      fireEvent.click(historyTab);

      expect(screen.getByText('January Snapshot')).toBeInTheDocument();
      const deleteBtn = screen.getByRole('button', { name: /Delete snapshot January Snapshot/i });
      fireEvent.click(deleteBtn);

      // ConfirmDialog appears
      expect(screen.getByText(/Delete snapshot "January Snapshot"/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^Delete Snapshot$/i }));

      await waitFor(() => {
        expect(snapshotStorage.deleteSnapshot).toHaveBeenCalledWith('snap_1');
      });
      expect(showToast).toHaveBeenCalledWith('Snapshot deleted.');
    });
  });

  describe('SecurityScorecardModal', () => {
    it('renders score, grade badge, findings, and hardening recommendations', () => {
      const securityData = computeSecurityHealth({
        synced_contacts: { type: 'contacts', items: [{ name: 'Alex', contactInfo: '+1 555' }] }
      });

      render(<SecurityScorecardModal isOpen={true} onClose={() => {}} securityData={securityData} />);

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByText('50 / 100')).toBeInTheDocument();
      expect(within(dialog).getByText('C')).toBeInTheDocument();
      expect(within(dialog).getByText(/No 2FA Records Detected/i)).toBeInTheDocument();
      expect(within(dialog).getByText(/Recommended Hardening Steps/i)).toBeInTheDocument();
    });
  });

  describe('PublicProfileInspectorModal', () => {
    it('shows empty lookup prompt when opened blank without artivap_ or instagram fallback, then inspects handle & forwards chatTheme', () => {
      const onSelectThread = vi.fn();

      render(
        <PublicProfileInspectorModal
          isOpen={true}
          onClose={() => {}}
          initialUsername=""
          threads={SAMPLE_THREADS}
          followingList={[{ username: 'alexperez', name: 'Alex Perez' }]}
          followersList={[{ username: 'alexperez', name: 'Alex Perez' }]}
          closeFriendsList={[{ username: 'alexperez', name: 'Alex Perez' }]}
          blockedList={[]}
          onSelectThread={onSelectThread}
          chatTheme="dark"
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('data-chat-theme', 'dark');
      expect(within(dialog).getByText(/Look up any Instagram handle/i)).toBeInTheDocument();
      expect(dialog.textContent).not.toMatch(/artivap_/i);
      expect(within(dialog).queryByText('@instagram')).not.toBeInTheDocument();

      // Search @alexperez
      const input = within(dialog).getByLabelText(/Instagram username to inspect/i);
      fireEvent.change(input, { target: { value: '@alexperez' } });
      fireEvent.click(within(dialog).getByRole('button', { name: /^Inspect$/i }));

      expect(within(dialog).getByRole('heading', { name: '@alexperez' })).toBeInTheDocument();
      expect(within(dialog).getByText('You Follow')).toBeInTheDocument();
      expect(within(dialog).getByText('Follows You')).toBeInTheDocument();
      expect(within(dialog).getByText('Close Friend')).toBeInTheDocument();
    });
  });

  describe('CompareChatsModal', () => {
    it('syncs thread selections after mount when threads load asynchronously and forwards chatTheme', () => {
      const { rerender } = render(
        <CompareChatsModal isOpen={true} onClose={() => {}} threads={[]} chatTheme="dark" />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('data-chat-theme', 'dark');
      expect(within(dialog).getByText(/Need at least two conversations/i)).toBeInTheDocument();

      rerender(
        <CompareChatsModal isOpen={true} onClose={() => {}} threads={SAMPLE_THREADS} chatTheme="dark" />
      );

      const leftSelect = within(dialog).getByLabelText(/First conversation to compare/i);
      const rightSelect = within(dialog).getByLabelText(/Second conversation to compare/i);
      expect(leftSelect.value).toBe('alex_1');
      expect(rightSelect.value).toBe('sarah_2');
      const totalMessagesLabel = within(dialog).getByText(/Total messages/i);
      const totalMessagesRow = totalMessagesLabel.parentElement;
      expect(within(totalMessagesRow).getByText(/4 \(Lead\)/i)).toBeInTheDocument();
    });
  });

  describe('ChatRecapModal', () => {
    it('renders CHAT_RECAP_THEMES options, updates active theme, and propagates chatTheme to portal', () => {
      const thread = SAMPLE_THREADS[0];
      const analytics = computeThreadAnalytics(thread, 'You');

      render(
        <ChatRecapModal
          isOpen={true}
          onClose={() => {}}
          activeThread={thread}
          analytics={analytics}
          chatTheme="dark"
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('data-chat-theme', 'dark');

      const themeGroup = within(dialog).getByRole('group', { name: /Recap card color themes/i });
      for (const theme of Object.values(CHAT_RECAP_THEMES)) {
        expect(within(themeGroup).getByRole('button', { name: theme.name })).toBeInTheDocument();
      }

      const forestBtn = within(themeGroup).getByRole('button', {
        name: CHAT_RECAP_THEMES.forest.name
      });
      fireEvent.click(forestBtn);
      expect(forestBtn).toHaveAttribute('aria-pressed', 'true');
    });
  });
});
