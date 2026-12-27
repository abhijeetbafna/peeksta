import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import InstagramChatModal from '../src/InstagramChatModal.jsx';
import { TooltipProvider } from '../src/components/ui/Tooltip';

const SAMPLE_THREADS = [
  {
    threadKey: 'alex_1',
    title: 'Alex Perez',
    participants: ['Alex Perez', 'You'],
    messageCount: 5,
    photosCount: 1,
    videosCount: 0,
    audioCount: 1,
    reelsCount: 1,
    reactionsCount: 1,
    latestDate: 'Oct 2, 2026',
    messages: [
      {
        id: 'm1',
        sender: 'Alex Perez',
        timestamp: new Date('2026-10-01T10:00:00Z').getTime(),
        formattedDate: 'Oct 1, 2026',
        formattedTime: '10:00 AM',
        content: 'Hey! Want to grab espresso later?',
        reactions: [{ reaction: '❤️', actor: 'You' }]
      },
      {
        id: 'm2',
        sender: 'You',
        timestamp: new Date('2026-10-01T10:02:00Z').getTime(),
        formattedDate: 'Oct 1, 2026',
        formattedTime: '10:02 AM',
        content: 'Yes! Check this architecture reel',
        share: {
          link: 'https://www.instagram.com/reel/abc123/',
          shareText: 'Minimalist architecture tour'
        }
      },
      {
        id: 'm3',
        sender: 'Alex Perez',
        timestamp: new Date('2026-10-01T12:00:00Z').getTime(),
        formattedDate: 'Oct 1, 2026',
        formattedTime: '12:00 PM',
        content: '',
        photos: [{ uri: 'messages/inbox/alex_1/photos/cafe.jpg' }]
      },
      {
        id: 'm4',
        sender: 'Alex Perez',
        timestamp: new Date('2026-10-02T09:00:00Z').getTime(),
        formattedDate: 'Oct 2, 2026',
        formattedTime: '09:00 AM',
        content: '',
        audioFiles: [{ uri: 'messages/inbox/alex_1/audio/voice_1.mp4' }]
      },
      {
        id: 'm5',
        sender: 'You',
        timestamp: new Date('2026-10-02T09:05:00Z').getTime(),
        formattedDate: 'Oct 2, 2026',
        formattedTime: '09:05 AM',
        content: 'Sounds great, see you at noon!'
      }
    ]
  },
  {
    threadKey: 'sarah_2',
    title: 'Sarah Adams',
    participants: ['Sarah Adams', 'You'],
    messageCount: 2,
    photosCount: 0,
    videosCount: 0,
    audioCount: 0,
    reelsCount: 0,
    reactionsCount: 0,
    latestDate: 'Sep 28, 2026',
    messages: [
      {
        id: 's1',
        sender: 'Sarah Adams',
        timestamp: new Date('2026-09-28T15:00:00Z').getTime(),
        formattedDate: 'Sep 28, 2026',
        formattedTime: '03:00 PM',
        content: 'Did you finish the design audit checklist?'
      },
      {
        id: 's2',
        sender: 'You',
        timestamp: new Date('2026-09-28T15:05:00Z').getTime(),
        formattedDate: 'Sep 28, 2026',
        formattedTime: '03:05 PM',
        content: 'Almost done — shipping the typography tokens now.'
      }
    ]
  }
];

function renderDMStudio(props = {}) {
  return render(
    <TooltipProvider delayDuration={200}>
      <div data-testid="workspace-shell">
        <nav aria-label="Workspace sidebar mock">Dashboard</nav>
        <InstagramChatModal
          isInline={true}
          isOpen={true}
          threads={SAMPLE_THREADS}
          onClose={vi.fn()}
          onUploadDMs={vi.fn()}
          {...props}
        />
      </div>
    </TooltipProvider>
  );
}

describe('DM Studio Integration (Inline Mode & Feature Views)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders inline mode inside workspace without hijacking viewport with modal backdrop', () => {
    const { container } = renderDMStudio();

    expect(screen.getByRole('navigation', { name: /Workspace sidebar mock/i })).toBeInTheDocument();
    expect(container.querySelector('.dm-modal-backdrop')).toBeNull();

    const shell = container.querySelector('.dm-studio-shell');
    expect(shell).toHaveClass('dm-studio-shell--inline');
    expect(shell).toHaveAttribute('data-chat-theme', 'dark');
    expect(screen.queryByRole('button', { name: /Close chat modal/i })).not.toBeInTheDocument();
  });

  it('renders empty state when threads is empty, parses uploaded JSON, and warns inline on empty JSON', async () => {
    const onUploadDMs = vi.fn();
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    const { container } = renderDMStudio({ threads: [], onUploadDMs });

    expect(screen.getByRole('heading', { name: /Import Instagram DM Export/i })).toBeInTheDocument();
    const dropzone = screen.getByRole('button', { name: /Drop or select Instagram messages archive/i });
    const fileInput = dropzone.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();

    // Upload valid Instagram message JSON
    const validPayload = JSON.stringify({
      title: 'Maya Lin',
      participants: [{ name: 'Maya Lin' }, { name: 'You' }],
      messages: [
        { sender_name: 'Maya Lin', timestamp_ms: 1700000000000, content: 'Hello from archive!' }
      ]
    });
    const validFile = new File([validPayload], 'message_1.json', { type: 'application/json' });
    validFile.text = async () => validPayload;

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    await waitFor(() => {
      expect(onUploadDMs).toHaveBeenCalledTimes(1);
    });
    const [parsedThreads] = onUploadDMs.mock.calls[0];
    expect(parsedThreads).toHaveLength(1);
    expect(parsedThreads[0].title).toBe('Maya Lin');

    // Upload JSON with no messages -> inline status banner (no window.alert)
    const emptyPayload = JSON.stringify({ title: 'Empty', messages: [] });
    const emptyFile = new File([emptyPayload], 'empty.json', { type: 'application/json' });
    emptyFile.text = async () => emptyPayload;

    fireEvent.change(fileInput, { target: { files: [emptyFile] } });

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(/No DM message threads found/i);
    expect(alertSpy).not.toHaveBeenCalled();
    expect(container.querySelector('.dm-empty-wrap')).toBeInTheDocument();
  });

  it('switches threads from sidebar and updates timeline and sender identity', () => {
    renderDMStudio();

    const sidebar = screen.getByRole('complementary', { name: /Direct message threads/i });
    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });
    expect(within(timeline).getByRole('heading', { name: 'Alex Perez' })).toBeInTheDocument();
    expect(within(timeline).getByText(/Hey! Want to grab espresso later\?/i)).toBeInTheDocument();

    // Switch to Sarah Adams
    fireEvent.click(within(sidebar).getByRole('button', { name: /Sarah Adams/i }));

    const sarahTimeline = screen.getByRole('region', { name: /Conversation with Sarah Adams/i });
    expect(within(sarahTimeline).getByRole('heading', { name: 'Sarah Adams' })).toBeInTheDocument();
    expect(within(sarahTimeline).getByText(/Did you finish the design audit checklist\?/i)).toBeInTheDocument();

    // Change sender identity selector
    const senderSelect = within(sarahTimeline).getByLabelText(/Select your sender identity/i);
    expect(senderSelect.value).toBe('You');
    fireEvent.change(senderSelect, { target: { value: 'Sarah Adams' } });
    expect(senderSelect.value).toBe('Sarah Adams');
  });

  it('supports sidebar global search, in-chat keyword search, and media/reels/audio filter tabs', () => {
    renderDMStudio();

    const sidebar = screen.getByRole('complementary', { name: /Direct message threads/i });
    const sidebarSearch = within(sidebar).getByLabelText(/Search chats and messages/i);

    // Global cross-thread search
    fireEvent.change(sidebarSearch, { target: { value: 'typography' } });
    expect(within(sidebar).getByText(/Messages · 1 found/i)).toBeInTheDocument();
    expect(within(sidebar).getByText(/1 match/i)).toBeInTheDocument();
    expect(within(sidebar).queryByRole('button', { name: /Alex Perez/i })).not.toBeInTheDocument();

    // Clicking global search result switches to Sarah Adams thread
    const globalResultBtn = within(sidebar)
      .getAllByRole('button')
      .find((b) => b.classList.contains('dm-global-result'));
    expect(globalResultBtn).toBeDefined();
    fireEvent.click(globalResultBtn);

    expect(screen.getByRole('region', { name: /Conversation with Sarah Adams/i })).toBeInTheDocument();

    // Clear sidebar search and switch back to Alex Perez
    fireEvent.click(within(sidebar).getByRole('button', { name: /Clear search/i }));
    fireEvent.click(within(sidebar).getByRole('button', { name: /Alex Perez/i }));

    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });

    // In-chat keyword search
    fireEvent.click(within(timeline).getByRole('button', { name: /Search inside conversation/i }));
    const inChatInput = within(timeline).getByLabelText(/Search within this conversation/i);
    fireEvent.change(inChatInput, { target: { value: 'espresso' } });
    expect(within(timeline).getByText('1 matches')).toBeInTheDocument();
    expect(within(timeline).queryByText(/Sounds great, see you at noon!/i)).not.toBeInTheDocument();

    fireEvent.click(within(timeline).getByRole('button', { name: /^Clear$/i }));
    expect(within(timeline).getByText(/Sounds great, see you at noon!/i)).toBeInTheDocument();

    const clickTab = (tab) => {
      fireEvent.mouseDown(tab);
      fireEvent.click(tab);
    };

    // Filter tabs: Media, Reels, Audio, All
    const filterTablist = within(timeline).getByRole('tablist', { name: /Conversation view filters/i });

    clickTab(within(filterTablist).getByRole('tab', { name: /^Media \(/i }));
    expect(within(timeline).getByText(/Media Attachments/i)).toBeInTheDocument();
    expect(within(timeline).queryByText(/espresso/i)).not.toBeInTheDocument();

    clickTab(within(filterTablist).getByRole('tab', { name: /^Reels \(/i }));
    expect(within(timeline).getByText(/Shared Reels Feed/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Minimalist architecture tour/i)).toBeInTheDocument();

    clickTab(within(filterTablist).getByRole('tab', { name: /^Audio \(/i }));
    expect(within(timeline).getByText(/Voice Notes Filter/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/^Voice Note$/i)).toBeInTheDocument();

    clickTab(within(filterTablist).getByRole('tab', { name: /^All \(/i }));
    expect(within(timeline).getByText(/Sounds great, see you at noon!/i)).toBeInTheDocument();
  });

  it('switches to Media Vault tab and displays photo gallery, reels, and voice notes playlist', () => {
    renderDMStudio();

    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });
    const filterTablist = within(timeline).getByRole('tablist', { name: /Conversation view filters/i });

    const vaultTab = within(filterTablist).getByRole('tab', { name: /Media Vault/i });
    fireEvent.mouseDown(vaultTab);
    fireEvent.click(vaultTab);

    expect(within(timeline).getByRole('heading', { name: /Media & Voice Notes Vault/i })).toBeInTheDocument();
    expect(within(timeline).getByText(/Photo Gallery \(1 messages\)/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Shared Instagram Reels & Posts \(1\)/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Voice Notes Playlist \(1 messages\)/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Voice Message from Alex Perez/i)).toBeInTheDocument();
    expect(within(timeline).getByRole('button', { name: /Jump to photo message/i })).toBeInTheDocument();
    expect(within(timeline).getByRole('button', { name: /Jump to reel message/i })).toBeInTheDocument();
    expect(within(timeline).getByRole('button', { name: /Jump to voice note/i })).toBeInTheDocument();
  });

  it('switches to Analytics tab and renders ThreadAnalyticsView metrics and charts', () => {
    renderDMStudio();

    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });
    const filterTablist = within(timeline).getByRole('tablist', { name: /Conversation view filters/i });

    const analyticsTab = within(filterTablist).getByRole('tab', { name: /^Analytics$/i });
    fireEvent.mouseDown(analyticsTab);
    fireEvent.click(analyticsTab);

    expect(within(timeline).getByRole('heading', { name: /Conversation Insights/i })).toBeInTheDocument();
    expect(within(timeline).getByText(/Day Streak/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/^Active Days$/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Message Volume & Length Analysis/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Peak Hours Heatmap/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Double Texting Frequency/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Relationship Timeline/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Conversation Cadence/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Reply Speed Distribution/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Time-of-Day Breakdown/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Content Mix/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Message Length Distribution/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Top Shared Domains/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Weekly Rhythm & Consistency/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Momentum & Longest Wait/i)).toBeInTheDocument();
    expect(within(timeline).getByText(/Energy & Shared Hashtags/i)).toBeInTheDocument();
  });

  it('toggles DM conversations left pane visibility and persists preference', () => {
    const { container } = renderDMStudio();
    const shell = container.querySelector('.dm-studio-shell');
    expect(shell).not.toHaveClass('is-dm-sidebar-collapsed');

    const hideBtn = screen.getByRole('button', { name: /Hide conversations list/i });
    fireEvent.click(hideBtn);
    expect(shell).toHaveClass('is-dm-sidebar-collapsed');
    expect(localStorage.getItem('peeksta_dm_sidebar_collapsed')).toBe('true');

    const showBtn = screen.getByRole('button', { name: /Show conversations list/i });
    fireEvent.click(showBtn);
    expect(shell).not.toHaveClass('is-dm-sidebar-collapsed');
    expect(localStorage.getItem('peeksta_dm_sidebar_collapsed')).toBe('false');
  });

  it('toggles dark/light chat theme and persists choice to localStorage', () => {
    const { container } = renderDMStudio();
    const shell = container.querySelector('.dm-studio-shell');

    expect(shell).toHaveAttribute('data-chat-theme', 'dark');

    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });
    const toLightBtn = within(timeline).getByRole('button', { name: /Switch to light chat theme/i });
    fireEvent.click(toLightBtn);

    expect(shell).toHaveAttribute('data-chat-theme', 'light');
    expect(localStorage.getItem('peeksta_theme')).toBe('light');

    const toDarkBtn = within(timeline).getByRole('button', { name: /Switch to dark chat theme/i });
    fireEvent.click(toDarkBtn);

    expect(shell).toHaveAttribute('data-chat-theme', 'dark');
    expect(localStorage.getItem('peeksta_theme')).toBe('dark');
  });

  it('renders ChatRecapModal, CompareChatsModal, and PublicProfileInspectorModal in inline mode with propagated chatTheme', () => {
    renderDMStudio();

    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });

    // Switch to light theme first so we verify non-default chatTheme propagation too
    fireEvent.click(within(timeline).getByRole('button', { name: /Switch to light chat theme/i }));

    // 1. ChatRecapModal
    fireEvent.click(within(timeline).getByRole('button', { name: /Story Recap/i }));
    let dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-chat-theme', 'light');
    expect(within(dialog).getByText(/Aubergine/i)).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // 2. CompareChatsModal
    fireEvent.click(within(timeline).getByRole('button', { name: /Compare conversations/i }));
    dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-chat-theme', 'light');
    expect(within(dialog).getByLabelText(/First conversation to compare/i)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Second conversation to compare/i)).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // 3. PublicProfileInspectorModal
    fireEvent.click(within(timeline).getByRole('button', { name: /Inspect Profile/i }));
    dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-chat-theme', 'light');
    expect(dialog.textContent).not.toMatch(/artivap_/i);
    expect(within(dialog).getByLabelText(/Instagram username to inspect/i)).toHaveValue('Alex Perez');
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens ManageHandlesModal to assign handles for multiple participants and strips trailing (edited) into a chip', () => {
    const onSaveUserHandles = vi.fn();
    render(
      <InstagramChatModal
        isOpen={true}
        isInline={true}
        threads={[
          {
            threadKey: 'edit_thread',
            title: 'Alex Perez',
            participants: ['Alex Perez', 'You'],
            messageCount: 1,
            messages: [
              {
                id: 'e1',
                sender: 'You',
                timestamp: 1700000000000,
                formattedDate: 'Oct 1, 2026',
                formattedTime: '11:52 AM',
                content: 'overall cute feeling (edited)'
              }
            ]
          }
        ]}
        onSaveUserHandles={onSaveUserHandles}
      />
    );

    const timeline = screen.getByRole('region', { name: /Conversation with Alex Perez/i });
    expect(within(timeline).getByText('overall cute feeling')).toBeInTheDocument();
    expect(within(timeline).queryByText(/\(edited\)/i)).not.toBeInTheDocument();
    expect(within(timeline).getByText('Edited')).toBeInTheDocument();

    fireEvent.click(within(timeline).getByRole('button', { name: /Set @handles/i }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Manage Instagram @handles/i)).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText(/Instagram handle for Alex Perez/i), {
      target: { value: '@alex.perez' }
    });
    fireEvent.change(within(dialog).getByLabelText(/Instagram handle for You/i), {
      target: { value: 'my.handle' }
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /Save Handles/i }));

    expect(onSaveUserHandles).toHaveBeenCalledWith({
      'alex perez': 'alex.perez',
      you: 'my.handle'
    });
  });
});
