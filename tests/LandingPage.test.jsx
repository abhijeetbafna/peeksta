import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import LandingPage from '../src/LandingPage.jsx';

describe('LandingPage', () => {
  it('renders accessible landmarks, headline, and primary CTAs', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('triggers onDemo when clicking the demo CTA', () => {
    const onDemo = vi.fn();
    render(<LandingPage onEnter={() => {}} onDemo={onDemo} />);

    const demoButtons = screen.getAllByRole('button', { name: /demo/i });
    expect(demoButtons.length).toBeGreaterThan(0);
    fireEvent.click(demoButtons[0]);
    expect(onDemo).toHaveBeenCalledTimes(1);
  });

  it('triggers onEnter when clicking Open Workspace or Upload CTA', () => {
    const onEnter = vi.fn();
    render(<LandingPage onEnter={onEnter} onDemo={() => {}} />);

    const launchButtons = screen.getAllByRole('button', { name: /open workspace|upload/i });
    expect(launchButtons.length).toBeGreaterThan(0);
    fireEvent.click(launchButtons[0]);
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('toggles mobile navigation drawer and opens policy modal from drawer actions', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    const menuToggle = screen.getByRole('button', { name: /open navigation menu/i });
    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();

    fireEvent.click(menuToggle);
    expect(screen.getByRole('button', { name: /close navigation menu/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(drawer).toBeInTheDocument();

    fireEvent.click(within(drawer).getByRole('button', { name: /^Privacy$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();
  });

  it('switches Radix preview tabs between Audience, DMs, and Security', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    const tablist = screen.getByRole('tablist', { name: /preview modules/i });
    expect(tablist).toBeInTheDocument();

    const audienceTab = screen.getByRole('tab', { name: 'Audience' });
    const dmsTab = screen.getByRole('tab', { name: 'DMs' });
    const securityTab = screen.getByRole('tab', { name: 'Security' });

    expect(audienceTab).toHaveAttribute('data-state', 'active');
    expect(screen.getByText('Mutual Connections')).toBeInTheDocument();

    fireEvent.click(dmsTab);
    expect(dmsTab).toHaveAttribute('data-state', 'active');
    expect(screen.getByText('Top Thread Messages')).toBeInTheDocument();

    fireEvent.click(securityTab);
    expect(securityTab).toHaveAttribute('data-state', 'active');
    expect(screen.getByText('Privacy Health')).toBeInTheDocument();
  });

  it('opens in-app LegalPolicyModal dialog and navigates Privacy, Terms, and Security tabs', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: /^Privacy Policy$/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/100% Client-Side Architecture/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/@fontsource-variable/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('tab', { name: /Terms of Service/i }));
    expect(within(dialog).getByText(/No Credentials & No Automation/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('tab', { name: /Security Policy/i }));
    expect(within(dialog).getByText(/Vulnerability Disclosure/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /close policy dialog/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
