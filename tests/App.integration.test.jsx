import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import JSZip from 'jszip';
import App from '../src/App.jsx';
import { TooltipProvider } from '../src/components/ui/Tooltip';

function renderApp(props = {}) {
  return render(
    <TooltipProvider delayDuration={200}>
      <App initialDemo={false} onBackToLanding={() => {}} {...props} />
    </TooltipProvider>
  );
}

describe('App Integration Flows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the upload workspace when initialDemo is false', () => {
    renderApp({ initialDemo: false });
    expect(screen.getAllByText(/Peeksta/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Import Instagram Archives/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /demo/i }).length).toBeGreaterThan(0);
  });

  it('loads demo dataset when initialDemo is true and shows overview KPIs, DonutAllocationChart, ReciprocityBars, and <= 2 topbar actions', async () => {
    renderApp({ initialDemo: true });

    expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getByText(/Audience Reciprocity & Allocation/i)).toBeInTheDocument();

    // Topbar has <= 2 action buttons (Fast Review, Snapshot) when data is loaded
    const topbarActions = document.querySelector('.topbar-actions-wrap');
    expect(topbarActions).not.toBeNull();
    const actionButtons = within(topbarActions).getAllByRole('button');
    expect(actionButtons.length).toBeLessThanOrEqual(2);
    expect(within(topbarActions).getByRole('button', { name: /Fast Review/i })).toBeInTheDocument();
    expect(within(topbarActions).getByRole('button', { name: /Snapshot/i })).toBeInTheDocument();

    // ReciprocityBar progressbars (Non-Followers, Mutual Friends, Protected VIPs)
    const bars = screen.getAllByRole('progressbar');
    expect(bars.length).toBe(3);

    // DonutAllocationChart legend
    const legend = document.querySelector('.pk-donut-legend');
    expect(legend).not.toBeNull();
    expect(within(legend).getByText(/Mutuals \(/i)).toBeInTheDocument();
    expect(within(legend).getByText(/Non-Followers \(/i)).toBeInTheDocument();
    expect(within(legend).getByText(/Fans \(/i)).toBeInTheDocument();
  });

  it('switches workspace tabs and renders DMs & Messages inline while preserving sidebar', async () => {
    renderApp({ initialDemo: true });
    await screen.findByText(/Workspace Overview/i);

    const sidebarNav = screen.getByRole('navigation', { name: /Workspace navigation/i });

    // Non-Followers tab
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /Non-Followers/i }));
    const explorerNonFollowers = document.querySelector('.bento-explorer-card');
    expect(within(explorerNonFollowers).getByRole('heading', { name: /Non-Followers/i })).toBeInTheDocument();
    expect(screen.getByText('@natgeo')).toBeInTheDocument();

    // Mutual Friends tab
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /Mutual Friends/i }));
    const explorerMutuals = document.querySelector('.bento-explorer-card');
    expect(within(explorerMutuals).getByRole('heading', { name: /Mutual Friends/i })).toBeInTheDocument();
    expect(screen.getByText('@alexperez')).toBeInTheDocument();

    // Fans & Admirers tab
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /Fans & Admirers/i }));
    const explorerFans = document.querySelector('.bento-explorer-card');
    expect(within(explorerFans).getByRole('heading', { name: /Fans & Admirers/i })).toBeInTheDocument();
    expect(screen.getByText('@alex_rivera_99')).toBeInTheDocument();

    // VIP Whitelist tab (empty initially)
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /VIP Whitelist/i }));
    const explorerVip = document.querySelector('.bento-explorer-card');
    expect(within(explorerVip).getByRole('heading', { name: /VIP Whitelist/i })).toBeInTheDocument();

    // DMs & Messages inline workspace preserves sidebar navigation and forwards relationship lists
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /DMs & Messages/i }));
    expect(screen.getByRole('navigation', { name: /Workspace navigation/i })).toBeInTheDocument();
    expect(within(sidebarNav).getByRole('button', { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getAllByText('Alex Perez').length).toBeGreaterThan(0);

    // Inspecting @alexperez from inline DM Studio cross-references App demo relationship lists
    fireEvent.click(screen.getByRole('button', { name: /Inspect Profile/i }));
    const inspectorDialog = await screen.findByRole('dialog');
    const handleInput = within(inspectorDialog).getByLabelText(/Instagram username to inspect/i);
    fireEvent.change(handleInput, { target: { value: '@alexperez' } });
    fireEvent.click(within(inspectorDialog).getByRole('button', { name: /^Inspect$/i }));
    expect(within(inspectorDialog).getByText('You Follow')).toBeInTheDocument();
    expect(within(inspectorDialog).getByText('Follows You')).toBeInTheDocument();
  });

  it('supports VIP starring and search filtering in AudienceExplorer', async () => {
    renderApp({ initialDemo: true });
    await screen.findByText(/Workspace Overview/i);

    const sidebarNav = screen.getByRole('navigation', { name: /Workspace navigation/i });
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /Non-Followers/i }));

    // Star @natgeo as VIP
    const starBtn = screen.getByRole('button', { name: /Add @natgeo to VIP whitelist/i });
    fireEvent.click(starBtn);
    expect(screen.getByRole('button', { name: /Remove @natgeo from VIP whitelist/i })).toBeInTheDocument();

    // Verify @natgeo appears in VIP Whitelist tab
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /VIP Whitelist/i }));
    expect(screen.getByText('@natgeo')).toBeInTheDocument();

    // Search filter in Non-Followers
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /Non-Followers/i }));
    const filterInput = screen.getByRole('textbox', { name: /Filter list/i });
    fireEvent.change(filterInput, { target: { value: 'nasa' } });
    expect(screen.getByText('@nasa')).toBeInTheDocument();
    expect(screen.queryByText('@natgeo')).not.toBeInTheDocument();
  });

  it('opens PromptDialog for Save Snapshot and handles submission', async () => {
    renderApp({ initialDemo: true });
    await screen.findByText(/Workspace Overview/i);

    fireEvent.click(screen.getByRole('button', { name: /^Snapshot$/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Save Time-Machine Snapshot/i)).toBeInTheDocument();

    const labelInput = within(dialog).getByLabelText(/Snapshot label/i);
    expect(labelInput.value).toMatch(/Export -/i);
    fireEvent.change(labelInput, { target: { value: 'October Baseline' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Save Snapshot/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens ConfirmDialog for Clear Local Data and clears workspace on confirm', async () => {
    renderApp({ initialDemo: true });
    await screen.findByText(/Workspace Overview/i);

    fireEvent.click(screen.getByRole('button', { name: /Clear all my data/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Clear All Local Data\?/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /Delete Everything/i }));
    expect(await screen.findByText(/Import Instagram Archives/i)).toBeInTheDocument();
  });

  it('opens in-app Privacy, Terms & Security modal from workspace sidebar', async () => {
    renderApp({ initialDemo: true });
    const policyBtn = screen.getByRole('button', { name: /Privacy, Terms & Security/i });
    fireEvent.click(policyBtn);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/100% Client-Side Architecture/i)).toBeInTheDocument();
  });

  it('imports combined Instagram ZIP including followers, title-only following, and message_requests DMs', async () => {
    const zip = new JSZip();
    zip.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([
        { string_list_data: [{ href: 'https://www.instagram.com/alice_dev', value: 'alice_dev', timestamp: 1700000000 }] }
      ])
    );
    zip.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({
        relationships_following: [
          { title: 'alice_dev', string_list_data: [{ timestamp: 1700000000 }] },
          { title: 'bob_design', string_list_data: [{ href: 'https://www.instagram.com/_u/bob_design', timestamp: 1700000001 }] }
        ]
      })
    );
    zip.file(
      'your_instagram_activity/messages/message_requests/charlie_123/message_1.json',
      JSON.stringify({
        title: 'Charlie',
        participants: [{ name: 'Charlie' }, { name: 'You' }],
        messages: [{ sender_name: 'Charlie', timestamp_ms: 1700000002000, content: 'Hello from requests!' }]
      })
    );
    const bytes = await zip.generateAsync({ type: 'uint8array' });
    const zipFile = new File([bytes], 'instagram-export.zip', { type: 'application/zip' });
    zipFile.arrayBuffer = async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

    renderApp({ initialDemo: false });
    const dropzone = screen.getByRole('button', { name: /Drop or select Instagram ZIP or JSON files/i });
    const fileInput = dropzone.querySelector('input[type="file"]');
    fireEvent.change(fileInput, { target: { files: [zipFile] } });

    expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();
    const sidebarNav = screen.getByRole('navigation', { name: /Workspace navigation/i });
    fireEvent.click(within(sidebarNav).getByRole('button', { name: /DMs & Messages/i }));
    const dmMatches = await screen.findAllByText(/Hello from requests!/i);
    expect(dmMatches.length).toBeGreaterThan(0);
  });

  it('imports nested ZIP archives and shows diagnostic alert on HTML-only exports', async () => {
    // 1. HTML-only export shows clear alert instead of jumping to empty DMs
    const htmlZip = new JSZip();
    htmlZip.file('connections/followers_and_following/followers_1.html', '<html></html>');
    const htmlBytes = await htmlZip.generateAsync({ type: 'uint8array' });
    const htmlFile = new File([htmlBytes], 'ig-html.zip', { type: 'application/zip' });
    htmlFile.arrayBuffer = async () => htmlBytes.buffer.slice(htmlBytes.byteOffset, htmlBytes.byteOffset + htmlBytes.byteLength);

    renderApp({ initialDemo: false });
    const dropzone = screen.getByRole('button', { name: /Drop or select Instagram ZIP or JSON files/i });
    const fileInput = dropzone.querySelector('input[type="file"]');
    fireEvent.change(fileInput, { target: { files: [htmlFile] } });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/HTML export detected/i);
    expect(alert).toHaveTextContent(/Format: JSON/i);

    // 2. Nested ZIP containing followers_1.json imports cleanly
    const innerZip = new JSZip();
    innerZip.file(
      'followers-1.json',
      JSON.stringify([
        { string_list_data: [{ href: 'https://www.instagram.com/nested_user', value: 'nested_user', timestamp: 1700000000 }] }
      ])
    );
    const innerBytes = await innerZip.generateAsync({ type: 'uint8array' });
    const outerZip = new JSZip();
    outerZip.file('part1/instagram_part1.zip', innerBytes);
    const outerBytes = await outerZip.generateAsync({ type: 'uint8array' });
    const outerFile = new File([outerBytes], 'outer.zip', { type: 'application/zip' });
    outerFile.arrayBuffer = async () => outerBytes.buffer.slice(outerBytes.byteOffset, outerBytes.byteOffset + outerBytes.byteLength);

    fireEvent.change(fileInput, { target: { files: [outerFile] } });
    expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();
  });

  it('toggles desktop left sidebar visibility and persists preference', async () => {
    const { container } = renderApp({ initialDemo: true });
    await screen.findByText(/Workspace Overview/i);

    const shell = container.querySelector('.bento-shell');
    expect(shell).not.toHaveClass('is-sidebar-collapsed');

    const hideBtn = screen.getByRole('button', { name: /Hide sidebar/i });
    fireEvent.click(hideBtn);
    expect(shell).toHaveClass('is-sidebar-collapsed');
    expect(localStorage.getItem('peeksta_sidebar_collapsed')).toBe('true');

    const showBtn = screen.getByRole('button', { name: /Show sidebar/i });
    fireEvent.click(showBtn);
    expect(shell).not.toHaveClass('is-sidebar-collapsed');
    expect(localStorage.getItem('peeksta_sidebar_collapsed')).toBe('false');
  });

  it('renders optional Instagram @handle input on ImportWorkspace and avoids guessing handles from display names', async () => {
    const zip = new JSZip();
    zip.file(
      'your_instagram_activity/messages/inbox/jordan_lee_1/message_1.json',
      JSON.stringify({
        title: 'Jordan Lee',
        participants: [{ name: 'Jordan Lee' }, { name: 'Alex' }],
        messages: [{ sender_name: 'Jordan Lee', timestamp_ms: 1700000000000, content: 'Hey there!' }]
      })
    );
    const bytes = await zip.generateAsync({ type: 'uint8array' });
    const zipFile = new File([bytes], 'dm.zip', { type: 'application/zip' });
    zipFile.arrayBuffer = async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

    const { container } = renderApp({ initialDemo: false });
    const handleInput = screen.getByLabelText(/Instagram @handles \(optional\)/i);
    fireEvent.change(handleInput, { target: { value: '@jordan.lee' } });

    const dropzone = screen.getByRole('button', { name: /Drop or select Instagram ZIP or JSON files/i });
    fireEvent.change(dropzone.querySelector('input[type="file"]'), { target: { files: [zipFile] } });

    expect(await screen.findByText('@jordan.lee')).toBeInTheDocument();
    const avatarImgs = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(avatarImgs.some((src) => src && src.includes('username=jordan.lee'))).toBe(true);
    expect(avatarImgs.some((src) => src && src.includes('username=jordan&'))).toBe(false);
    expect(JSON.parse(localStorage.getItem('peeksta_handle_overrides') || '{}')).toEqual({
      jordan_lee_1: 'jordan.lee'
    });
  });
});
